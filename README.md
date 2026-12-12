# Flow

A compact Chrome extension for focused work, optional website blocking, and private
focus statistics.

## A look inside Flow

[Watch the narrated promo](assets/video/flow-promo-narrated-1920x1080.mp4)
or the [silent version](assets/video/flow-promo-1280x720.mp4).

The current interface, captured from the extension with illustrative task and
history data. Click the Flow logo in Tasks, Statistics, or Settings to return to
the timer in one click. Click an image to view it at full resolution.

![Flow home screen with its ten-minute focus timer](screenshots/flow-01-start-timer-1280x800.png)

| Focus countdown                                                                        | Tasks and daily goals                                                                          |
| -------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| ![Flow during an active focus session](screenshots/flow-02-focus-session-1280x800.png) | ![Flow task selection and daily goals](screenshots/flow-03-tasks-and-daily-goals-1280x800.png) |

| Focus statistics                                                                   | Website blocking                                                                                       |
| ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| ![Flow weekly focus statistics](screenshots/flow-04-focus-statistics-1280x800.png) | ![Flow blocking a distracting website during focus](screenshots/flow-05-website-blocking-1280x800.png) |

## Features

See the [numbered feature catalog](FEATURES.md) for current behavior and
[CONTRIBUTING.md](CONTRIBUTING.md) for the development workflow.

The timer home uses a consistent 300px by 340px window. Tasks, Statistics, and
Settings size naturally with bounded scrollable panels. Settings groups timing, appearance, alerts,
blocking, and local backups; light and dark themes use the same controls.

- Start a focus session by clicking the time circle. The default is 10 minutes, with
  presets of 10, 20, 30, 60, 90, and 180 minutes, plus custom durations.
- Choose a task or use General. Set recurring daily goals and track time by task.
  For a goal scheduled today, the timer circle fills from bottom to top as you
  record time toward that goal. Tasks without a scheduled goal keep a plain circle.
- Block distracting domains, including already-open websites, after granting
  optional website access.
- Browse calendar week, month, and year graphs with matching task totals and saved
  session history. Day graphs show hours in local time. Weeks start on Monday; yearly bars represent months.
- Expand **All sessions** in Stats to browse saved records, five per page. Collapse
  it again to keep the overview compact.
- Choose light, dark, or system appearance. Hide the home duration selector for a
  simpler, single-button start screen.
- Export and import local backups.

Click the task name on the timer to switch tasks from a compact dropdown without
leaving the timer. Use **Manage tasks** in that dropdown to edit or create tasks.

In Settings, turn off **Show task on home** to hide the task selector and goal
progress. Your selected task continues tracking time; tasks remain accessible
through **Menu > Tasks**. Settings and Statistics are in the same menu.

## How sessions work

The timer persists when you close the popup. At the focus target, time stops
counting and website blocking ends. You have 30 seconds to choose **Repeat session**
or **Take a break** from the popup or notification. Otherwise, Flow saves the session
and returns home. Ending a break taken after focus returns home when Auto cycle is off.

Enable **Start with a break** in Settings → Timing to use your default break before
starting focus. It applies when you start a session or turn on Auto cycle while
idle. Focus starts automatically when the opening break ends, or you can choose
**Start focus now** to begin early.

Enable **Auto cycle** in Settings → Timing to alternate focus and breaks automatically.
It starts a timer immediately when idle, uses your default durations for new timers,
and starts the break at the focus target even if Keep counting is on. Turn it off to
let the current timer continue with your usual settings.

Enable **Keep counting after target** in Settings to continue tracking focus until
you choose **End focus** or **Take a break**. The target still triggers a completion
alert, and website blocking ends at the target. This option is off by default.
You can change it during the countdown or before starting a session. All additional
focus time is included in statistics.

**Completion sound** plays one short notification bell even with the popup closed or a video
in full screen, independently of notification banners. Use **Test completion sound**
in Settings to check it. Sound is on for new installations; existing sound
preferences are preserved. Chrome and your device must be unmuted. The chime uses
a temporary local offscreen page; it does not access or interrupt video content.

Flow shows an overlay on already-open blocked pages to preserve their contents.
If the overlay cannot load, the page stays open and Flow reports the error.
New visits to blocked sites still show Flow's blocking page.

During a focus countdown, there are no pause or finish controls in the popup. To
interrupt a session, use **End session and save partial time** on Flow's blocked-site
screen or overlay. Partial focus time is saved, and the session cannot be resumed.

Selecting a task switches immediately, including during a session. Previously recorded time
stays with its original task, while future focus time goes to the new selection.

Use the **pencil icon** beside a custom task (hover for **Edit task**) to change its name or goal, archive it, or
delete it. Use **Archived tasks** above the list to find tasks you can restore.
Renaming preserves recorded time. Deletion requires
confirmation and removes its goal; past focus remains in statistics as **Deleted
task**. If it is the running task, the timer continues as **General**. General
is the permanent default and cannot be archived or deleted. Its **pencil icon**
lets you edit its name, icon, and daily goal, including goal days or disabling the
goal. Existing General time counts toward its goal; renaming does not split history.

Notifications and their action buttons depend on Chrome and operating-system
settings. Deadline recovery runs when Chrome resumes after being closed or asleep.
A **violet face with an ivory play symbol** on Flow's toolbar icon means focus is running. It stays
visible with the popup closed; hovering the icon says **Flow: Focus running**.
When focus ends, the original icon returns. Its tooltip says **Flow: Focus complete**
until you open Flow or start another session. Pin Flow to the toolbar to keep its
running status visible. Overtime keeps the play symbol while time continues counting.

## Privacy

Tasks, goals, settings, and session history stay in your browser's local extension
storage. Flow does not use accounts, analytics, advertising, or cloud sync.

Website blocking processes tab URLs locally to match your blocklist. It does not
save browsing history or scrape website content. Website access is optional and
can be revoked in Chrome's extension settings.

Saved history has no age-based cutoff, but browser storage limits apply. Export
backups before clearing extension data or uninstalling Flow.

Read the [privacy policy](PRIVACY_POLICY.md) for details about permissions, local
processing, retention, and deletion.

## Build and install locally

Use Node.js 24 and npm.

```sh
npm ci
npm run build
```

Open `chrome://extensions`, enable **Developer mode**, choose **Load unpacked**, and
select the generated `dist/` folder. Pin Flow to the toolbar to open its popup.

For development, `npm run dev` rebuilds on changes. Reload the extension after a
rebuild to pick up updated background code or permissions.

- [Testing and release checklist](docs/TESTING.md)
- [GitHub Actions and publishing setup](.github/RELEASING.md)
- [Versioning and release guide](docs/RELEASES.md)
- [Changelog](CHANGELOG.md)
- [Visual design guide](docs/DESIGN.md)

## Support

Report bugs or suggest improvements through [GitHub issues](https://github.com/ramarahul/Flow/issues).
Include your Chrome version and steps to reproduce. Avoid posting private task
names, browsing details, or exported backups in public issues.

For vulnerabilities, follow the [security reporting policy](SECURITY.md) instead
of opening a public bug report.
