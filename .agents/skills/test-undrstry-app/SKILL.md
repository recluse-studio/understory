---
name: test-undrstry-app
description: Test Understory's web and desktop UI through its built-in Browser panel against isolated development state. Use for browser verification, browser pairing recovery, and test fixtures. Use test-undrstry-mobile for native mobile verification.
---

# Test Understory web and desktop

Use Undrstry's built-in Browser panel for verification. Follow the recovery steps
below before declaring it unavailable. Do not install or switch to another
automation system. For native mobile testing, use
[test-undrstry-mobile](../test-undrstry-mobile/SKILL.md).

## Exercise approvals and questions without model credits

For approval and input states, run the [focused Chromium tests](../../../docs/operations/00_development.md#approvals-and-questions-without-model-credits)
from the repository root. They use local requests and run without starting the
app or signing in. The timeline covers concurrent approvals, session grants
and declines. The composer covers keyboard selection, typed answers and
returning to a partially answered question.

Keep this evidence separate from a live visual review. Use the Browser panel
for the integrated pass below. Only send a real turn if the task depends on
provider behavior, using the least expensive suitable model.

## Start the app

Reuse this task's healthy dev server. Otherwise run `vp run dev` from the
repository root and retain its terminal session. Use the worktree's ignored
`.undrstry` state and read the actual ports and pairing URL from the dev-runner output.
Never run against `~/.undrstry/userdata` or set `VITE_HTTP_URL` or `VITE_WS_URL`.

Test with meaningful project and thread data. Read
[references/sqlite-fixtures.md](references/sqlite-fixtures.md) only when
inspecting or seeding SQLite. Stop the test server before direct fixture writes.

## Use the Browser panel

Call `preview_status`. If no tab can be automated, call `preview_open`, including
when status reports `available: false` or `tabId: null`. Status can report
unavailable simply because no tab exists yet; opening a tab needs no user action.
Stop verification and explain the blocker only if the tools are absent or
`preview_open` reports unavailable or fails.

Navigate to the complete startup pairing URL once with
`preview_navigate`, then use `preview_snapshot` and Undrstry's interaction tools.
If the token was consumed or expired, run `node apps/server/src/bin.ts pair`
for a fresh one. Keep using the same tab.

## Verify and retain

Exercise the affected flow and capture the state that proves it works. Actually
look at the rendered result and think as a user using the feature—check layout,
visual hierarchy, alignment, and end-to-end flow—and iterate on anything that
feels awkward or unfinished until you are satisfied before handing back. Keep
the server, state, and panel available while the user inspects or iterates.
An assistant turn ending is not teardown. Stop only processes you started,
using retained terminal sessions or captured PIDs.

When sharing is requested, start with `vp run dev --share` and give the user
a fresh complete pairing URL that you have not consumed. Keep other credentials
out of screenshots, commits, and replies.
