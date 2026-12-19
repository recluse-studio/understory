# Updating Understory

Understory runs from a source build. Open **Settings → About** to find your version. If the app and a remote server disagree about supported versions, check the build on each computer. Use the [installation guide](./install.md) to build compatible versions.

If you run the [background service](./background-service.md), check `undrstry service status` on the host. Run `undrstry service install` from the build you want to use to refresh the service. Let running tasks finish first.

## Continue threads after restarts

**Settings → Maintenance → Continue threads after restarts** is enabled by default. After an update, crash, or reboot (once Understory starts again), supported active threads automatically resume—and threads waiting on subagents or monitors are woken and notified that background work stopped.

- Threads waiting for your approval/answer/secret—or archived, snoozed, or settled—are not auto-resumed.
- After 3 consecutive crash recoveries of an unfinished turn, the thread waits for your next message.
- Updating from V1? Read [Threads from older Understory versions](./thread-migration.md).

## Update providers

Open **Settings → Providers** and click **Update now** on individual providers or **Update all** across connected environments. Running chats keep using their current CLI until they end; new sessions and model catalogs refresh automatically. (Provider update checks in **Settings → Maintenance** must be enabled to fetch model catalog updates.)

## Troubleshooting

If a window fails to start, choose **Reload** when available. To keep the error for investigation, choose **Copy error details** in the window or **Copy details** on the desktop startup screen. You can also [run triage from a terminal](./triage.md#in-a-terminal) on the affected computer.
