import { playCompletionSound } from "./audio.js";
import {
  defaults,
  migrate,
  reduce,
  remaining,
  focusActionWindow,
  type Action,
  type Data,
} from "./domain.js";
import { authorize } from "./policy.js";
import { blockOpenTab, blockOpenTabs, shouldBlock } from "./blocking.js";
let queue: Promise<unknown> = Promise.resolve();
const notificationAlarmPrefix = "flow-notice:";
const notificationLifetime = focusActionWindow;
async function dismissNotification(id: string) {
  await chrome.notifications.clear(id);
  await chrome.alarms.clear(notificationAlarmPrefix + id);
}
function notificationId(
  d: Data,
  kind: "focus" | "break" | "break-start" = "focus",
): string {
  const target = kind === "focus" ? d.timer.session?.targetMs : d.timer.breakTargetMs;
  return `flow-${d.timer.session?.id}-${kind}-${target}`;
}
async function read(): Promise<Data> {
  const stored = await chrome.storage.local.get("flow");
  return stored.flow ? migrate(stored.flow, Date.now()) : defaults();
}
async function sync(d: Data) {
  await chrome.alarms.clear("flow-target");
  const t = d.timer;
  if (t.mode === "focus" && t.completedAt !== undefined)
    await chrome.alarms.create("flow-target", {
      when: Math.max(Date.now() + 1, t.completedAt + focusActionWindow),
    });
  if ((t.mode === "focus" || t.mode === "break") && !t.paused && !t.notified)
    await chrome.alarms.create("flow-target", {
      when: Date.now() + Math.max(1, remaining(t, Date.now())),
    });
  const permitted = await chrome.permissions.contains({
    origins: ["http://*/*", "https://*/*"],
  });
  const rules: chrome.declarativeNetRequest.Rule[] =
    permitted &&
    d.settings.blocking &&
    t.mode === "focus" &&
    !t.paused &&
    remaining(t, Date.now()) > 0
      ? d.settings.sites.map((host, i) => ({
          id: i + 1,
          priority: 1,
          action: {
            type: chrome.declarativeNetRequest.RuleActionType.REDIRECT,
            redirect: { extensionPath: "/blocked.html" },
          },
          condition: {
            requestDomains: [host],
            resourceTypes: [chrome.declarativeNetRequest.ResourceType.MAIN_FRAME],
          },
        }))
      : [];
  const current = await chrome.declarativeNetRequest.getDynamicRules();
  await chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: current.map((r) => r.id),
    addRules: rules,
  });
  try {
    await syncToolbar(d);
  } catch (error) {
    console.warn("Toolbar status unavailable", error);
  }
  return permitted;
}
async function syncToolbar(d: Data) {
  const t = d.timer;
  const { flowCompletion } = await chrome.storage.local.get("flowCompletion");
  const completed = flowCompletion === true;
  const running =
    t.mode === "focus" && !!t.session && !t.paused && t.completedAt === undefined;
  await chrome.action.setBadgeText({
    text: running || completed ? "" : t.mode === "break" || t.paused ? "II" : "",
  });
  await chrome.action.setIcon({
    path: running
      ? { 16: "icons/running-16.png", 32: "icons/running-32.png" }
      : { 16: "icons/16.png", 32: "icons/32.png" },
  });
  await chrome.action.setBadgeBackgroundColor({ color: "#8060b9" });
  await chrome.action.setBadgeTextColor({ color: "#ffffff" });
  await chrome.action.setTitle({
    title: running ? "Flow: Focus running" : completed ? "Flow: Focus complete" : "Flow",
  });
}
async function run(
  action: Action,
  fromBlockedPage: boolean,
  expectedNotification?: string,
  sourceUrl?: string,
  popupOpened = false,
) {
  const original = await read();
  if (action.type === "testSound") {
    await playCompletionSound();
    return original;
  }
  const now = Date.now();
  const targetJustReached =
    (original.timer.mode === "focus" || original.timer.mode === "break") &&
    !original.timer.paused &&
    !original.timer.notified &&
    remaining(original.timer, now) <= 0;
  const beforeTick =
    original.settings.autoCycle &&
    action.type === "settings" &&
    action.settings.autoCycle === false
      ? reduce(original, { type: "settings", settings: { autoCycle: false } }, now)
      : original;
  const caught = reduce(
    reduce(beforeTick, { type: "completeTarget" }, now),
    { type: "tick" },
    now,
  );
  let completed =
    (await chrome.storage.local.get("flowCompletion")).flowCompletion === true;
  if (
    original.timer.mode === "focus" &&
    !original.timer.notified &&
    !original.timer.paused &&
    original.timer.completedAt === undefined &&
    remaining(original.timer, now) <= 0
  )
    completed = true;
  const breakFinished =
    original.timer.mode === "break" &&
    !original.timer.paused &&
    remaining(original.timer, now) <= 0;
  // Validate notification actions against the current phase inside the queue.
  if (expectedNotification) {
    const activeBreak = action.type === "skip";
    const matchesPhase = activeBreak
      ? caught.timer.mode === "break" && remaining(caught.timer, now) > 0
      : caught.timer.mode === "focus" && remaining(caught.timer, now) <= 0;
    if (
      !matchesPhase ||
      caught.timer.paused ||
      notificationId(caught, activeBreak ? "break-start" : "focus") !==
        expectedNotification
    )
      action = { type: "tick" };
  }
  authorize(
    caught,
    action,
    now,
    fromBlockedPage || (!!sourceUrl && shouldBlock(caught, sourceUrl)),
  );
  const id = crypto.randomUUID();
  let next = reduce(caught, action, now, id);
  if (action.type === "pause" && caught.timer.mode === "focus" && next.settings.autoCycle)
    next = reduce(next, { type: "settings", settings: { autoCycle: false } }, now);
  if (next.settings.autoCycle && next.timer.mode === "idle")
    next = reduce(
      next,
      {
        type: "start",
        minutes: next.settings.focus,
        withBreak: original.timer.mode === "idle" && next.settings.startWithBreak,
      },
      now,
      id,
    );
  else if (action.type === "settings" && action.settings.autoCycle === true)
    next = reduce(next, { type: "completeTarget" }, now);
  const automaticBreak =
    original.timer.mode === "focus" &&
    next.timer.mode === "break" &&
    next.settings.autoCycle;
  const automaticFocus = breakFinished && next.timer.mode === "focus";
  if (
    popupOpened ||
    automaticBreak ||
    automaticFocus ||
    next.timer.openingBreak ||
    [
      "start",
      "repeat",
      "takeBreak",
      "break",
      "extend",
      "finish",
      "reset",
      "import",
    ].includes(action.type)
  )
    completed = false;
  // Persist the notification marker before invoking external effects: no duplicate alerts after wake/restart.
  await chrome.storage.local.set({ flow: next, flowCompletion: completed });
  const canBlockSites = await sync(next);
  if (original.timer.mode === "focus" && (next.timer.mode === "idle" || automaticBreak))
    await dismissNotification(notificationId(original));
  if (original.timer.mode === "break" && next.timer.mode !== "break")
    await dismissNotification(notificationId(original, "break-start"));
  if (targetJustReached && next.settings.sound) {
    try {
      await playCompletionSound();
    } catch (error) {
      console.warn("Completion sound unavailable", error);
    }
  }
  if (
    (breakFinished ||
      (automaticBreak && targetJustReached) ||
      (!original.timer.notified && caught.timer.notified && next.timer.notified)) &&
    next.settings.notifications
  ) {
    const isBreak = breakFinished;
    try {
      const id = isBreak
        ? notificationId(original, "break")
        : automaticBreak
          ? notificationId(next, "break-start")
          : notificationId(caught);
      await chrome.alarms.create(notificationAlarmPrefix + id, {
        when: automaticBreak
          ? now + remaining(next.timer, now)
          : Date.now() + notificationLifetime,
      });
      await chrome.notifications.create(id, {
        type: "basic",
        iconUrl: "icons/128.png",
        title: isBreak ? "Break complete" : "Focus complete",
        message: isBreak
          ? automaticFocus
            ? "Your next focus timer has started."
            : "Your focus time is saved. Open Flow when you are ready to start again."
          : automaticBreak
            ? "Your break has started."
            : caught.timer.keepCounting
              ? "Target reached. Your focus keeps counting until you take a break or end the session."
              : "Time well spent. Take a break or repeat within 30 seconds. Otherwise, Flow saves your session and returns home.",
        silent: true,
        requireInteraction: false,
        ...(automaticBreak
          ? { buttons: [{ title: "End break" }] }
          : isBreak
            ? {}
            : { buttons: [{ title: "Take a break" }, { title: "Repeat session" }] }),
      });
    } catch (error) {
      console.warn("Notification unavailable", error);
    }
  }
  if (canBlockSites) await blockOpenTabs(next);
  return next;
}
function enqueue(
  action: Action,
  fromBlockedPage = false,
  expectedNotification?: string,
  sourceUrl?: string,
  popupOpened = false,
) {
  const result = queue.then(() =>
    run(action, fromBlockedPage, expectedNotification, sourceUrl, popupOpened),
  );
  queue = result.catch((error) => console.error("Flow operation failed", error));
  return result;
}
chrome.notifications.onButtonClicked.addListener((id, index) => {
  const breakStarted = /-break-start-\d+$/.test(id);
  if (index !== 0 && (breakStarted || index !== 1)) return;
  void enqueue(
    { type: breakStarted ? "skip" : index === 0 ? "takeBreak" : "repeat" },
    false,
    id,
  )
    .then(() => dismissNotification(id))
    .catch(() => {
      /* Keep the notification available when persistence fails. */
    });
});
chrome.runtime.onMessage.addListener((message, sender, respond) => {
  if (sender.id !== chrome.runtime.id || !message?.action) return;
  const fromBlockedPage = sender.url === chrome.runtime.getURL("blocked.html");
  enqueue(
    message.action,
    fromBlockedPage,
    undefined,
    sender.tab ? sender.url : undefined,
    message.popupOpened === true && sender.url === chrome.runtime.getURL("index.html"),
  ).then(
    (data) => respond({ data }),
    (error) =>
      respond({
        error: error instanceof Error ? error.message : "Unable to save changes.",
      }),
  );
  return true;
});
chrome.alarms.onAlarm.addListener((a) => {
  if (a.name === "flow-target") void enqueue({ type: "tick" });
  else if (a.name.startsWith(notificationAlarmPrefix)) {
    const result = queue.then(() =>
      dismissNotification(a.name.slice(notificationAlarmPrefix.length)),
    );
    queue = result.catch((error) => console.warn("Notification cleanup failed", error));
  }
});
chrome.runtime.onStartup.addListener(() => void enqueue({ type: "tick" }));
chrome.runtime.onInstalled.addListener(() => {
  // Remove persistent notifications created by earlier versions on upgrade.
  chrome.notifications.getAll((notices) => {
    void Promise.all(
      Object.keys(notices)
        .filter((id) => id.startsWith("flow-"))
        .map(dismissNotification),
    )
      .then(() => enqueue({ type: "tick" }))
      .catch((error) => console.warn("Notification startup cleanup failed", error));
  });
});
chrome.permissions.onRemoved.addListener(() => void enqueue({ type: "tick" }));
chrome.tabs.onUpdated.addListener((id, change) => {
  if (change.status !== "complete" && (!change.url || !/^https?:\/\//.test(change.url)))
    return;
  // Restored tabs can finish loading after the startup event. Share the command
  // queue so this check cannot install an overlay after a break/finish has begun.
  const result = queue.then(async () => {
    const data = await read();
    if (
      await chrome.permissions.contains({
        origins: ["http://*/*", "https://*/*"],
      })
    )
      await blockOpenTab(data, id);
  });
  queue = result.catch((error) => console.warn("Open-tab blocking failed", error));
});
