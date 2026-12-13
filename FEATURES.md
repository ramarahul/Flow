# Flow features

Flow is a Chrome extension for timing focused work, tracking time by task, and
blocking distracting websites during a focus countdown. Click the Flow logo in
the top-left of the popup to return to the timer from any page.

This is the current feature baseline. Each numbered ID is permanent. Add new
features using the next unused number. The behavior under each ID is protected
by the [feature change policy](CONTRIBUTING.md#feature-preservation). See the
[verification map](#verification-map) for the implementation and checks.

## Focus timer and breaks

### F-001 One-click start

Click the timer circle to begin. The default focus duration
is 10 minutes. Choose a preset of 10, 20, 30, 60, 90, or 180 minutes, or enter a
custom duration. Set default focus and break durations in **Settings → Timing**.

### F-002 Persistent sessions

Close the popup while the timer runs. Flow recovers
elapsed time and deadlines when Chrome resumes after sleep or closure.

### F-003 Completion choices

With **Auto cycle** and **Keep counting after target**
off, choose **Repeat session** or **Take a break** within 30 seconds of reaching
the target. Otherwise, Flow saves the session and returns to the timer home.

### F-004 Start with a break

Begin with your default break and let focus start
automatically, or choose **Start focus now** to begin early.

### F-005 Auto cycle

Alternate focus sessions and breaks using your default durations.
Enabling it while idle starts a timer immediately. Disabling it lets the current
timer continue.

### F-006 Keep counting after target

Track additional focus time until you choose
**End focus** or **Take a break**. The target still triggers your enabled alerts.
When **Auto cycle** is on, Flow starts a break at the target.

## Tasks and daily goals

### F-007 Track time by task

Use the permanent **General** task or create your own.
Click the current task name on the timer to switch tasks without leaving home.
You can switch during a session. Time already recorded stays with the original
task, and subsequent time goes to the new selection.

### F-008 Set recurring goals

Choose a daily focus target and the days it applies.
When a goal is scheduled for today, the timer circle fills as you record time
toward it. Time beyond the goal still counts in your totals.

### F-009 Manage tasks

Rename tasks while keeping their history, archive tasks and
restore them later, or delete them with confirmation. Past time for deleted
tasks remains in statistics under **Deleted task**.

### F-010 Customize General

Edit the default task’s name, icon, and goal while
keeping its existing focus history. General is always available.

## Website blocking

### F-011 Choose which sites to block

Enable **Website blocking** in Settings, grant
optional Chrome site access, and add domains to your list. Entries cover their
subdomains.

### F-012 Keep open pages intact

Flow uses an in-page warning on matching open tabs
and temporarily locks scrolling and interaction. It pauses audio and video in
the page while the warning is open. When the warning closes, playback stays
paused and can be started manually. The original page and its scroll position
are preserved. If the warning cannot
load, Flow leaves the page open and reports the error.

### F-013 Block new visits during focus

New visits to listed sites show the same opaque in-page overlay, preserving the
website URL. Blocking ends at the focus target, including when overtime is
enabled, and websites are available during breaks.

Owner approval (2026-12-12) removed the redirect and dedicated blocking page.

### F-014 Save partial focus time

Choose **End session and save partial time** on
the blocking page or overlay to stop early and keep the time you recorded.

## Focus statistics

### F-015 Review your time

See today’s focus and all-time totals. Browse charts by
day, week, month, or year. Day charts use local hours, weeks start on Monday,
and year charts show monthly totals.

### F-016 Compare time by task

**Focus by task** uses the same date range as the chart.
Recorded overtime counts toward focus totals, and breaks are excluded.

### F-017 Browse session history

Expand **All sessions** to view saved sessions, five
at a time, using **Newer** and **Older** to navigate.

## Appearance and alerts

### F-018 Choose a theme

Select light, dark, or system appearance.

### F-019 Simplify the timer home

Hide the duration selector or task display. Hiding
the task display still tracks time for the selected task.

### F-020 Control completion alerts

Configure the completion sound and desktop
notifications independently. Use **Test completion sound** to preview the bell.
Notification availability depends on Chrome and operating-system settings.

### F-021 See status from the toolbar

Pin Flow to see the running-focus icon, even
with the popup closed. Its tooltip also indicates when focus completes.

## Local data and backups

### F-022 Keep data on your device

Tasks, goals, settings, and session history live
in Chrome’s local extension storage. Flow uses no accounts, analytics, ads, or
cloud sync.

### F-023 Back up or restore your data

Export a local backup from Settings and import
it when needed. Save a backup before clearing extension data or uninstalling.

### F-024 Control website access

Flow checks tab URLs locally against your blocklist
and keeps no browsing history. You can revoke optional website access in Chrome.
See the [privacy policy](PRIVACY_POLICY.md).

### F-025 Reset local data

Reset data from Settings after confirming the action. Import and reset are
unavailable during an active session.

### F-026 Popup navigation and accessibility

Open Timer, Tasks, Statistics, or Settings from the menu. Activate the Flow logo
to return to the timer, including during a running session. The popup supports
keyboard navigation, visible focus, and reduced motion. The timer home stays
300 by 340 pixels across session states.

## Session controls

### F-027 Set another focus target

During overtime, choose **More options → Focus a little longer** to start a new
countdown in the same session. This preserves recorded time and reactivates
website blocking for the new countdown when blocking is enabled.

### F-028 Change the break duration

During overtime, use **More options → Change break duration** to select a break
length for the current session. **Take a break** uses the saved default.

### F-029 End a break early

Use **End break** to finish a running break. Flow records the elapsed break time.
When Auto cycle is enabled, the next focus countdown starts automatically.

## Verification map

| IDs         | Implementation                                                            | Verification                                                                                                                                                 |
| ----------- | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| F-001–F-006 | `src/domain.ts`, `src/background.ts`, timer UI in `src/main.tsx`          | `tests/domain.test.ts`, `tests/background.test.ts`, timer scenarios in `tests/e2e/extension.spec.mjs`                                                        |
| F-007–F-010 | `src/tasks.ts`, `src/goals.ts`, `src/TaskViews.tsx`                       | `tests/goals.test.ts`, `tests/actions.test.ts`, task scenarios in `tests/e2e/extension.spec.mjs`                                                             |
| F-011–F-014 | `src/blocking.ts`, `src/overlay.ts`, `src/background.ts`, `src/policy.ts` | `tests/background.test.ts`, `tests/overlay.test.ts`, `tests/e2e/overlay.spec.mjs`, `tests/e2e/extension.spec.mjs`, manual Chrome checks in `docs/TESTING.md` |
| F-015–F-017 | `src/statistics.ts`, `src/StatsView.tsx`, `src/TaskHistory.tsx`           | `tests/statistics.test.ts`, statistics scenarios in `tests/e2e/extension.spec.mjs`                                                                           |
| F-018–F-021 | `src/main.tsx`, `src/style.css`, `src/background.ts`, `src/audio.ts`      | `tests/background.test.ts`, `tests/offscreen.test.ts`, popup scenarios in `tests/e2e/extension.spec.mjs`                                                     |
| F-022–F-025 | `public/manifest.json`, `src/domain.ts`, `src/policy.ts`, `src/main.tsx`  | `tests/domain.test.ts`, `tests/background.test.ts`, extension validation and manual Chrome checks in `docs/TESTING.md`                                       |
| F-026       | `src/AppHeader.tsx`, `src/main.tsx`, `src/style.css`                      | Navigation, keyboard, sizing, and theme scenarios in `tests/e2e/extension.spec.mjs`                                                                          |
| F-027–F-029 | `src/SessionActions.tsx`, `src/domain.ts`, `src/background.ts`            | `tests/domain.test.ts`, `tests/background.test.ts`, timer scenarios in `tests/e2e/extension.spec.mjs`                                                        |

## Retired features

Keep each retired ID here with its original title and the project owner’s
explicit approval record. See the
[retirement procedure](CONTRIBUTING.md#record-an-approved-retirement).
