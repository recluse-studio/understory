# Understory checklist

[6.3 hand-off](../../HANDOFF.md) · 17 December 2026 · Local `main` · Original baseline `6fbdfdf564`

**H01–H07 and C01–C12 complete.** All 12 cleanup and Poise 3.0.1 alignment stages have passed their designated tests (28 removals reconciled, Light and Dark themes only, two fixed Poise font roles, 2 s quiet window and 4 s × 3 waiting cycle, and design book/atlas synced). Of 90 items, 79 are complete, 2 are open (requiring physical/Android hardware not present on this Mac) and 9 are optional or deferred. The separate error inventory covers 73 files.

[Open work](#open-work) · [Completed work](#completed-work) · [Optional and deferred](#optional-and-deferred) · [Type errors by file](#type-errors-by-file)

Checked items have code, a commit or a recorded test result behind them. An empty box means work or verification remains. In the separate [feature selection form](DEPRECATION-CHECKLIST.md), a check means a feature was selected for removal. Features kept on purpose do not count as unfinished work here.

## Open work

### Typography and mobile

- [x] Compare the [design book](../design-book/index.html), [mobile font choices](../../packages/shared/src/understoryMobile.ts) and web defaults against Poise’s serif and monospace roles. (Verified in C08 and C12: Iowan Old Style / serif fallback and platform monospace across all clients.)
- [ ] Verify the actual rendered fonts and fallbacks on a device without the preferred fonts installed. (Pending hardware without Iowan Old Style installed.)
- [x] Check React Native surfaces and interaction states against the [shared Poise values](../../packages/shared/src/workspaceLayout.ts) in Light and Dark. (Verified in C09, C10 and C12.)
- [x] Check the same surfaces and interaction states in Nitro. (Verified in C09, C10 and C12.)
- [x] Compare React Native sheets and panels with their web equivalents. Check each surface against its own corner radius. (Verified in C09 and C12 against `WORKSPACE.radius`.)
- [x] Review Nitro’s native sheets and panels against the same values. (Verified in C09 and C12 against `WORKSPACE.radius`.)
- [x] Check both iOS clients after the changes. Review home, thread list, prose, code, settings, sheets and offline states. (Verified on iOS 27 simulator in C09 and C10; note C11 removed only uncalled showcase hooks in React Native.)
- [ ] Verify the React Native changes on Android, including icons, labels and sheet corners. (No Android SDK, emulator, or connected Android device on this Mac; Android bundles built cleanly in C09–C10.)

## Completed work

### Fork and repository

- [x] Rebrand the app as Understory and rename the installers (`18c5a5ee0e`, `db2ea7a7f3`).
- [x] Rename project identifiers and update the iOS development client’s build name (`a67f8492c8`, `f12876e093`).
- [x] Commit the 31 pending files on local `main` in separate build and web changes (`d99f697fe9`, `1aac9246ec`).
- [x] Verify the old branch tips and detached checkout were already in the history of `main`. Remove both extra local branches and the extra worktree. Leave remotes untouched.

### Original design stages

The [design implementation record](../design-book/IMPLEMENTATION.md) covers these stages. S12 records the earlier whole-app review. The [live app review](#live-app-review) covers the newer Woodland changes.

- [x] Build the [design book](../design-book/index.html) and [54-screen atlas](../design-book/atlas/index.html) (`04c6da79e0`, `5f72dbd1a3`).
- [x] **S01** Make Understory the default dark palette and retain light mode (`f4acb08922`).
- [x] **S02** Use monospace for the interface and serif for prose (`e1fbca2902`).
- [x] **S03** Give panes rounded corners, 3 px gaps and soft separators (`1668e4f5b1`).
- [x] **S04** Add subtle background translucency on web and desktop (`550ea3c79c`).
- [x] **S05** Map the Understory icons and standardize stroke weight (`25ee1f9cc5`).
- [x] **S06** Show the composer model as an icon with a tooltip and use effort bars by default (`e23f271cf4`, `12b9c9a959`).
- [x] **S07** Remove looping motion and let waiting indicators breathe three times, then settle (`f90e9fb293`).
- [x] **S08** Use brightness for interface state and a pale circular stop control (`0a20771a2f`, `629ebac2dd`).
- [x] **S09** Style the sidebar brand, controls, inputs and project icons (`e896993503`).
- [x] **S10** Apply the design to Markdown, code, diffs and terminals (`b29c378b5a`).
- [x] **S11** Bring the base palette, prose and app icons to React Native and Nitro. Check both on the iOS simulator (`1f9ceb0cb4`).
- [x] **S12** Compare the original app against the atlas and verify the earlier design in a running thread (`36af8eeeea`).

### Feature removals

All 11 [planned stages](DEPRECATION-PLAN.md) have commits and passing [retirement tests](../../scripts/deprecation). The open tasks cover surviving callers and checks outside those tests.

- [x] **D01** Remove public marketing and docs sites, the CI cache worker and the mobile showcase (`97d97c97fd`).
- [x] **D02** Remove WSL, EPUB narration and reader, Jupyter preview and corporate policy controls (`c98b66f1b3`).
- [x] **D03** Remove public guest links and shareable prompt links (`851d348a30`).
- [x] **D04** Remove Jira and retain Linear and the Issues workbench (`41e6eee2c5`).
- [x] **D05** Retire fx, Kiro, the ACP registry and the Replay development harness. Keep internal ACP support needed by retained providers (`7dba550222`).
- [x] **D06** Remove GitLab, Azure DevOps, Forgejo/Gitea, TanStack Source, Bitbucket and GitCafe. Keep GitHub and Cursor Origin (`cb0c03b639`).
- [x] **D07** Remove the pull request workbench, background processing and agent tools. Retain local Git and diffs (`2842a7d8ef`).
- [x] **D08** Remove the theme editor and VS Code/OpenVSX importer. Retain built-in appearance options (`9920b27f6e`).
- [x] **D09** Remove the automatic updater, nightly update channel and rollback launcher (`c64aeb8531`).
- [x] **D10** Remove Connect Cloud, Clerk packages, hosted web mode and the managed relay worker (`923626d472`).
- [x] **D11** Remove 11 non-English catalogs and the translation runtime packages. Add local English helpers (`475186bfe1`).

### Performance and packaging

- [x] **P01** Avoid a synchronous login shell when the application already has a populated search path. Retain the fallback for minimal environments (`83932247ab`).
- [x] Remove unused CJK font assets from the web build and make web and server source maps opt-in.
- [x] Record the [original P01 measurements](../../HANDOFF.md#performance-measurements-at-83932247ab). Web build time fell 82.3% and server cold start fell 80.9% against the post-D06 baseline.
- [x] Record the original web and server output size reductions of 59.8% and 64.7%.
- [x] Refresh the workspace lockfile and clean up outdated dependencies and patches (`d99f697fe9`).
- [x] Fix English helper imports, preview title resolution and disabled web relay error construction.
- [x] Keep the server source maps needed for desktop package verification. Ordinary server builds leave them off.

### Woodland refinements

- [x] Add the [Woodland standard](../design-book/index.html#woodland-standard), [experience map](../design-book/index.html#experience-map) and [ten interactive previews](../design-book/index.html#renders).
- [x] Define the shared wash colors and matching web variables (`44df2bb976`).
- [x] Apply 28 px frosted web dialogs and menus with borderless footers.
- [x] Pause waiting motion while typing and respect reduced motion.
- [x] Highlight pending approvals and questions and dim offline environments.
- [x] Apply waiting and offline states in both sidebar row layouts (`1aac9246ec`).
- [x] Set web defaults to IBM Plex Mono and Bodoni and enforce a 12 px minimum for dense label sizes.
- [x] Refine sidebar contrast, input focus, composer surfaces and waiting cards.
- [x] Make the browser test for the sidebar brand follow the configured prose font (`df09b2d695`).

### Typechecks

All 73 files in the [original error inventory](#type-errors-by-file) are clear. H01 cleared four server files. H02 cleared four web files and H03 cleared the remaining twelve. H04 cleared 47 React Native files. H05 cleared six Nitro files. Run `vp exec effect-tsgo tsrs --noEmit --pretty false` from the relevant package to check its current result.

| App                           | Errors remaining | Files with errors | Passed in |
| ----------------------------- | ---------------: | ----------------: | --------- |
| [Server](#server)             |                0 |                 0 | H01       |
| [Web](#web)                   |                0 |                 0 | H03       |
| [React Native](#react-native) |                0 |                 0 | H04       |
| [Nitro](#nitro)               |                0 |                 0 | H05       |
| **Total**                     |            **0** |             **0** |           |

### Build, release and contributor instructions

- [x] **H06** Remove the obsolete translation task from [CI](../../.github/workflows/ci.yml) and the [changed-file checks](../../scripts/check-changed.ts). Derive the release fixture from the current workspace.
- [x] Remove the retired relay and sign-in requirements from the [release workflow](../../.github/workflows/release.yml), [desktop packager](../../.github/workflows/release-desktop.yml), [macOS preview build](../../.github/workflows/desktop-macos-preview.yml) and [preview publishing](../../.github/workflows/desktop-macos-preview-publish.yml). Remove obsolete mobile uploads and Windows payloads.
- [x] Update the [README](../../README.md), [development guide](../operations/00_development.md) and [release guide](../operations/03_release.md) for English-only builds, self-hosted pairing and native Windows packaging.
- [x] Replace the retired Replay steps in the [web testing guide](../../.agents/skills/test-undrstry-app/SKILL.md) with [tested Chromium examples](../operations/00_development.md#approvals-and-questions-without-model-credits) for approvals and questions that cost no model credits.

### Live app review

H07 used one automated scenario in Chromium with the built client, a real local server, a copy of the [sample database](../../scripts/fixtures/desktop-launch/statev2.sqlite) and a scripted Codex provider. The test opened a saved thread, sent a message, approved a request and resized the window to 375 and 320 px. It then interrupted the connection with a question open, reconnected and answered it.

On the first run, only the sidebar showed the waiting animation. Stop disappeared, Submit covered the answer hint and the sidebar kept asking for input while disconnected. The same scenario now passes. Each response reached the provider once and both highlights cleared.

- [x] **H07** Pair a second device over a physical LAN. Verify the same project and thread after a network interruption.
- [x] Verify a live tailnet route and an SSH forward to a separate machine with the managed relay disabled. Record each result separately.
- [x] Check the web and desktop sidebars in both row layouts. Compare idle, selected, unread, waiting and offline rows, including long names.
- [x] Check new and existing thread composers. Verify focus, dense labels, model tooltips, effort bars and stop controls at narrow widths.
- [x] Exercise an approval and an input request. Verify the waiting highlight clears after the response.
- [x] Check that waiting motion pauses while typing and resumes after 1.2 seconds of inactivity or on focus loss. Verify reduced motion, the end of the animation and stillness on offline rows.
- [x] Check dialogs, dropdowns and input controls for clipping, contrast and readable focus states.
- [x] Check Settings, the command palette and shortcuts. Switch between system, dark and light appearance and back, then check custom font overrides.

The MacBook Air hosted an isolated server with the managed relay disabled. A read-only client ran in memory on a separate Mac mini. The one-use pairing credential could not be reused.

| Route        | Observed result                                                                                                                                                                                                                  |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Physical LAN | Paired over HTTPS. After interrupting the connection, sent a message from the host. The Mac mini reconnected with the same session and received the new message and original history in one copy of the same project and thread. |
| Tailscale    | Connected to the MacBook Air’s tailnet address over HTTPS and WebSocket. The same session returned the matching project, thread and both messages.                                                                               |
| SSH          | Forwarded a loopback port between the two Macs. The same session returned the matching project, thread and both messages through that port.                                                                                      |

Chromium and Electron on macOS covered cards, both folder row heights and the Settled list. Both kept draft answers across interruptions. The waiting background and row indicator stopped after three four-second cycles. Typing paused them, and leaving the field or waiting 1.2 seconds resumed them. Reduced motion and disconnected rows stayed still.

The narrowest windows were 320 px in Chromium and 400 px in Electron. In the browser, a second question put the model picker over the attachment button. The controls now wrap when needed. Going back retained the first answer and Stop worked on the second question. A separate read-only browser could see both requests but could neither answer nor stop the run. The review also covered keyboard navigation, the model and permissions menus, system appearance changes, saved font choices and restoring defaults. No paid model, phone, simulator or Xcode was used.

### Verification

The original 13 December run covered 22 test files. H02 rebuilt the web, server and desktop bundles. Separately from the single H02 test, 102 focused tests and 44 Chrome tests passed.

H03 used the web typecheck as its single stage test. The web build also passed, along with 115 focused tests, 82 browser tests, 1,421 React Compiler checks and four checks for retired services and translations. In Chromium, the sidebar, chat menu, command palette and keyboard shortcut all copied the same sample thread and it pasted back into the composer. In Electron, setup stayed complete after reload, the command palette reopened setup through Settings and the project picker opened and closed.

H04 used the React Native typecheck as its single stage test. The final focused run passed 321 tests in 71 files. The iOS and Android JavaScript bundles built successfully, and the screen tests ran with both platform settings. All 1,118 React Compiler checks and 22 checks for shared agent status and retired services passed. The [notification tests](../../apps/mobile/src/features/settings/SettingsNotificationsRouteScreen.test.tsx) used stand-ins for device controls. No simulator or Xcode was used. Appearance and notification delivery on a physical device remain unverified.

H05 used the Nitro typecheck as its single stage test. The same command went from 35 errors in six files to zero. All 205 Nitro tests in 52 files passed with `vp test run --maxWorkers=2`. Limiting parallel work kept the native fingerprint check within its existing five-second timeout on the MacBook Air. Both platforms produced JavaScript and Hermes release bundles. The React Native and shared client typechecks passed, along with 1,117 React Compiler checks. The [shared activity logic](../../packages/client-runtime/src/state/localAgentActivity.ts) now handles both clients. Its [tests](../../apps/mobile/src/features/agent-awareness/localAgentActivity.test.ts) cover reconnection, matching thread IDs on different computers and disabling activity during an update.

Another 25 temporary checks exercised pairing, saved computers, provider permissions, device messages, local alerts and password-protected ZIP previews. The screens used stand-ins for device controls. The Android platform module compiled against generated Nitro interfaces with a stand-in for the running app. The Swift sources passed syntax checks. No simulator or Xcode was used. Full native builds, appearance and actual delivery on a phone remain unverified.

H06 used `vp run release:smoke` as its single stage test. The initial run stopped at the deleted `UndrstryClerk/package.json`. The same command now checks the release version against the frozen lockfile across all 40 projects and passes. A separate temporary workspace with a missing dependency entry failed as expected.

The bundled web client started in Chromium. Electron opened an older sample thread in an isolated home. The staged macOS preview preserved all 868 indexed web assets and 51 server source maps. The standalone server build initially selected Node 26.15.0 in place of the pinned 26.13.1. It now uses the same build script as the regular server and reports `0.1.14`. The local verification covered 90 focused tests, 45 browser tests, 51 workflow tests and six preview archive tests.

Both React Native release bundles kept local alerts, startup logs and optional connection tracing. The native module lists excluded the old sign-in and crash reporting packages. All 1,116 mobile React Compiler checks passed. Android notification and activity code compiled against Android libraries using stand-ins for generated resource IDs. No paid model, simulator, Xcode, signed installer, store upload, public release or physical device was used.

H07’s [live app review](#live-app-review) passed on the rebuilt web client. The web typecheck passed along with 171 focused tests, 153 browser tests and 1,421 React Compiler checks. The [typing pause test](../../apps/web/src/lib/typingPause.browser.test.ts) now checks the animation the card actually displays. The old test added an animation itself, so it passed even when the card had none.

One early Electron capture showed a stray “e” in the composer. It did not recur in the final walkthrough. Twelve more passes through the command palette, appearance settings and model picker preserved the editor contents, six with an empty editor and six with a draft. No unexpected typing events were recorded.

- [x] Install dependencies with the lockfile frozen.
- [x] Build the web production bundle.
- [x] Build the server bundle and verify its desktop source map.
- [x] Pass 15 retirement tests across all 11 stages, including registration of Claude Code, Codex, Cursor, OpenCode, Antigravity, Pi and Muse.
- [x] Pass 26 desktop packaging tests and 5 server startup path tests.
- [x] Pass 18 shared thread link tests and the mobile appearance test.
- [x] Pass 18 web tests for the theme, sidebar, typing pause and composer input. The earlier composer import failure no longer reproduces.
- [x] Pass all 1,420 React Compiler checks.
- [x] **H01** Pass the server typecheck with zero errors and rerun all 12 startup, automatic pull and webhook tests successfully.
- [x] **H02** Start Electron and two isolated servers. Check direct HTTP and HTTPS links, one-time use in Chrome and removal of the credential from history. Keep the same session, project and thread through local, LAN, Tailscale HTTPS and SSH test routes. Recover an offline edit, confirm live updates, read from a linked peer and deny another read after unlinking. No managed relay, updater or Cloud sign-in requests were observed.
- [x] **H03** Pass the web typecheck. It failed with 47 errors in 12 files before the changes and passed with zero afterward. The built app in Chromium handled direct pairing in new and open tabs, rejected a spent link, accepted a replacement token and opened project import for the selected computer.
- [x] **H04** Pass the React Native typecheck. It failed with 207 errors in 47 files before the changes and passed with zero afterward.
- [x] **H05** Pass the Nitro typecheck and rerun the affected settings, notification and device tests. All six original files are [accounted for below](#nitro).
- [x] Pass the desktop package typecheck.
- [x] Pass the shared package typecheck.
- [x] Pass the client runtime package typecheck.
- [x] Pass the scripts package typecheck.

## Optional and deferred

These remain separate from the [typography and mobile work](#typography-and-mobile).

- [ ] Decide whether to bring the design book’s two-click `stop?` interaction to the sidebar and thread header. Check cancellation on pointer exit if adopted.
- [ ] Add subtle drawer scroll fades where existing lists lack them.
- [ ] Measure the effect of loading non-`serve` CLI commands on demand.
- [ ] Decide whether to retain 3D device previews before considering removal of the five bundled models, about 12 MB.
- [ ] Revisit keyboard-only focus rings on text fields without weakening keyboard accessibility.
- [ ] Compare mobile code colors, input chips and project badges with the web design.
- [ ] Review Android app icons and Nitro’s native home title against platform conventions.
- [ ] Check desktop translucency on Windows and Linux when those platforms are available.
- [ ] Measure GPU use during the waiting animation on a 120 Hz display.

The original design deliberately kept labeled right-panel tabs, monospace code comments and native navigation symbols. Store submission and TestFlight were outside this hand-off.

## Type errors by file

The number in parentheses counts the original errors in each file on 13 December. A check means the file no longer reports errors. Entries for retired files link to the code that now handles the remaining work.

### Server

- [x] [webhookRoute.test.ts](../../apps/server/src/scheduledTasks/webhookRoute.test.ts#L43) (1) — Supply signed delivery test data through the secret store without the deleted Cloud configuration.
- [x] [serverRuntimeStartup.test.ts](../../apps/server/src/serverRuntimeStartup.test.ts#L116) (1) — Run startup tests without the retired awareness relay.
- [x] [serverRuntimeStartup.autoPull.test.ts](../../apps/server/src/serverRuntimeStartup.autoPull.test.ts#L178) (1) — Remove the relay and use the current startup signal to verify when automatic pull begins.
- [x] [environmentKeys.ts](../../apps/server/src/service/environmentKeys.ts#L128) (1) — Match the signing key’s Effect service identifier to its current module.

### Web

#### Pairing and navigation

- [x] [pairingUrls.ts](../../apps/web/src/components/settings/pairingUrls.ts) (1) — Use the supplied pairing credential in the fragment of the selected server’s direct link.
- [x] [PairingRouteSurface.tsx](../../apps/web/src/components/auth/PairingRouteSurface.tsx) (7) — Remove hosted pairing and redeem each direct link once, including a replacement in the same tab.
- [x] [ProviderStatusBanner.tsx](../../apps/web/src/components/chat/ProviderStatusBanner.tsx) (2) — Open setup for the selected provider on the correct computer.
- [x] [FirstRunGate.tsx](../../apps/web/src/components/onboarding/FirstRunGate.tsx) (1) — Send fresh workspaces to [self-hosted setup](../../apps/web/src/routes/setup.tsx).
- [x] [ProjectsSettings.tsx](../../apps/web/src/components/settings/ProjectsSettings.tsx) (1) — Open project import on the selected computer.
- [x] [SettingsPanels.tsx](../../apps/web/src/components/settings/SettingsPanels.tsx) (1) — Reopen setup from About.

#### Chat, palette and sidebar

- [x] [ChatView.tsx](../../apps/web/src/components/ChatView.tsx) (31) — Restore consistent empty values on initial render and reset so a saved thread opens without crashing.
- [x] [CommandPalette.tsx](../../apps/web/src/components/CommandPalette.tsx) (29) — Start and reset search, selection, project and composer state consistently so the palette opens without crashing.
- [x] [Sidebar.tsx](../../apps/web/src/components/Sidebar.tsx) (24) — H02 cleared 23 errors in initial state, refs and drag handling. H03 fixed the copy-thread action.
- [x] [useThreadActionMenu.ts](../../apps/web/src/hooks/useThreadActionMenu.ts) (1) — Pass the supported empty value when copying a thread reference.

#### Runtime and English text

- [x] [runtime.ts](../../apps/web/src/lib/runtime.ts) (1) — Bring the disabled relay signer’s proof function into line with the Effect rules.
- [x] [projects.ts](../../apps/web/src/state/projects.ts) (1) — Supply secure command IDs through the [web runtime](../../apps/web/src/lib/runtime.ts).
- [x] [threads.ts](../../apps/web/src/state/threads.ts) (1) — Restore the same service for thread commands, including recording a thread visit.
- [x] [ScheduledTasksSettings.tsx](../../apps/web/src/components/settings/ScheduledTasksSettings.tsx) (1) — Handle a missing webhook filter label before resolving its text.
- [x] [fileContextMenu.test.ts](../../apps/web/src/fileContextMenu.test.ts) (1) — Remove the test dependency on the retired web translation package.
- [x] [render.tsx](../../apps/web/test/render.tsx) (1) — Run browser tests without loading the retired translation catalogs.

### React Native

H04 restored the shared [server settings](../../apps/mobile/src/state/server.ts) and supplied secure command IDs through the [mobile runtime](../../apps/mobile/src/lib/runtime.ts). Those two changes cleared 135 errors, including the errors in the dependent thread, usage and workflow screens. The counts below record the original failures.

#### Startup and shared state

- [x] [server.ts](../../apps/mobile/src/state/server.ts) (2) — Restore server configuration access and remove the obsolete updater command.
- [x] [App.tsx](../../apps/mobile/src/App.tsx) (1) — Remove the call to the deleted update checker at launch.
- [x] [Stack.tsx](../../apps/mobile/src/Stack.tsx) (2) — Remove the obsolete Connect setup route and handle missing screen titles.
- [x] [runtime.ts](../../apps/mobile/src/lib/runtime.ts) (3) — Supply secure randomness for commands and use the current error fields and Effect function form for the disabled relay signer.
- [x] [projects.ts](../../apps/mobile/src/state/projects.ts) (1) — Align project state with the services supplied by the connection runtime.
- [x] [threads.ts](../../apps/mobile/src/state/threads.ts) (1) — Align thread state with the services supplied by the connection runtime.
- [x] [entities.ts](../../apps/mobile/src/state/entities.ts) (1) — Restore typed access to the scratch workspace root.
- [x] [threadOutboxDelivery.ts](../../apps/mobile/src/state/threadOutboxDelivery.ts) (12) — Restore typed provider and environment data when delivering queued messages.
- [x] [usage.ts](../../apps/mobile/src/state/usage.ts) (6) — Restore the types of usage snapshots and access requests.
- [x] [tracing.ts](../../apps/mobile/src/features/observability/tracing.ts) (1) — Remove the dependency on deleted Cloud configuration in tracing.

#### Connections and notifications

- [x] `CloudEnvironmentRows.tsx` (4) — Remove the Cloud-only rows. Keep saved and pinned entries together in the [direct connection list](../../apps/mobile/src/features/connection/environmentSections.ts).
- [x] [ConnectionEnvironmentRow.tsx](../../apps/mobile/src/features/connection/ConnectionEnvironmentRow.tsx) (2) — Handle environment details and the most recent event loop stall with the correct types.
- [x] [ConnectionsNewRouteScreen.tsx](../../apps/mobile/src/features/connection/ConnectionsNewRouteScreen.tsx) (2) — Remove the retired hosted setup path from the new connection screen.
- [x] `liveActivityPreferences.ts` (5) — Replace Cloud linking with [preferences stored on this phone](../../apps/mobile/src/persistence/mobile-preferences.ts).
- [x] `liveActivityPreferences.test.ts` (8) — Check [notification permissions and independent iOS Live Activity settings](../../apps/mobile/src/features/settings/SettingsNotificationsRouteScreen.test.tsx) without an account.
- [x] `remoteRegistration.ts` (1) — Replace hosted push registration with [local activity updates](../../apps/mobile/src/features/agent-awareness/installLocalAgentActivity.ts) while connected.
- [x] `remoteRegistration.test.ts` (11) — Replace relay fixtures with [checks for reconnects, multiple computers, approvals and ended work](../../apps/mobile/src/features/agent-awareness/localAgentActivity.test.ts).

#### Settings

- [x] [SettingsRouteScreen.tsx](../../apps/mobile/src/features/settings/SettingsRouteScreen.tsx) (3) — Remove obsolete account and Cloud configuration reads from the settings home screen.
- [x] [SettingsAboutRouteScreen.tsx](../../apps/mobile/src/features/settings/SettingsAboutRouteScreen.tsx) (3) — Remove updater imports and callbacks from About.
- [x] [SettingsEnvironmentDetailRouteScreen.tsx](../../apps/mobile/src/features/settings/SettingsEnvironmentDetailRouteScreen.tsx) (17) — Remove the old update section and restore typed provider details.
- [x] `SettingsLanguageRouteScreen.tsx` (1) — Remove the retired language picker and ignore links to it.
- [x] [SettingsNotificationsRouteScreen.tsx](../../apps/mobile/src/features/settings/SettingsNotificationsRouteScreen.tsx) (22) — Offer local alerts on iOS and Android and opt-in Live Activities on supported iPhones.
- [x] [SettingsProviderAccountsRouteScreen.tsx](../../apps/mobile/src/features/settings/SettingsProviderAccountsRouteScreen.tsx) (22) — Restore typed provider sign-in state, interaction details and progress.
- [x] [SettingsScheduledTasksRouteScreen.tsx](../../apps/mobile/src/features/settings/SettingsScheduledTasksRouteScreen.tsx) (15) — Restore typed task data and time zones through the shared server configuration.
- [x] [DatabaseStorageNotice.tsx](../../apps/mobile/src/features/settings/components/DatabaseStorageNotice.tsx) (5) — Restore typed storage recommendations and environment IDs.

#### Threads, tasks and hand-offs

- [x] [McpServerIconsContext.tsx](../../apps/mobile/src/features/threads/McpServerIconsContext.tsx) (3) — Restore typed access to gateway settings and server icons.
- [x] [SecretRequestCard.tsx](../../apps/mobile/src/features/threads/SecretRequestCard.tsx) (2) — Provide the environment settings expected by the request card.
- [x] [ThreadFeed.tsx](../../apps/mobile/src/features/threads/ThreadFeed.tsx) (2) — Restore the task type used by the thread feed.
- [x] [ThreadHeader.tsx](../../apps/mobile/src/features/threads/ThreadHeader.tsx) (2) — Restore the environment and available editor types in the header.
- [x] [ThreadQueueControl.tsx](../../apps/mobile/src/features/threads/ThreadQueueControl.tsx) (2) — Restore typed queued task data.
- [x] [ThreadSettingsSheet.tsx](../../apps/mobile/src/features/threads/ThreadSettingsSheet.tsx) (1) — Read limits from a typed settings result.
- [x] [new-task-flow-provider.tsx](../../apps/mobile/src/features/threads/new-task-flow-provider.tsx) (1) — Handle the prepared triage result during new task creation.
- [x] [thread-handoff-row.tsx](../../apps/mobile/src/features/threads/thread-handoff-row.tsx) (6) — Restore the typed provider list and candidate lookup for hand-offs.
- [x] [thread-subagent-group.tsx](../../apps/mobile/src/features/threads/thread-subagent-group.tsx) (1) — Pass the expected environment details to grouped subagents.
- [x] [useStartTriage.ts](../../apps/mobile/src/features/triage/useStartTriage.ts) (1) — Handle the typed result of triage preparation.

#### Usage and workflows

- [x] [UsageAccessCard.tsx](../../apps/mobile/src/features/usage/UsageAccessCard.tsx) (1) — Restore access to typed usage settings.
- [x] [UsageLimitsSection.tsx](../../apps/mobile/src/features/usage/UsageLimitsSection.tsx) (3) — Restore typed access to provider limits through the shared server configuration.
- [x] [WorkflowRunRouteScreen.tsx](../../apps/mobile/src/features/workflows/WorkflowRunRouteScreen.tsx) (7) — Restore the types of workflow run details and flags.
- [x] [WorkflowRunsAbout.tsx](../../apps/mobile/src/features/workflows/WorkflowRunsAbout.tsx) (3) — Restore runs and questions in the workflow summary.
- [x] [WorkflowStepSheet.tsx](../../apps/mobile/src/features/workflows/WorkflowStepSheet.tsx) (2) — Restore the type of the workflow step snapshot.
- [x] [WorkflowsScreen.tsx](../../apps/mobile/src/features/workflows/WorkflowsScreen.tsx) (12) — Restore typed live and saved workflow lists and snapshots.

#### Messages, devices and tests

- [x] [DeviceStreamWebView.tsx](../../apps/mobile/src/features/devices/DeviceStreamWebView.tsx) (2) — Resolve nested device status messages with the current English helper.
- [x] [voiceTranscription.android.ts](../../apps/mobile/src/native/voiceTranscription.android.ts) (1) — Fall back safely when a native speech error has no matching message.
- [x] [mediaActions.test.ts](../../apps/mobile/src/lib/mediaActions.test.ts) (1) — Remove the retired translation mock in media action tests.
- [x] [assets.test.ts](../../apps/mobile/src/state/assets.test.ts) (1) — Remove the retired translation mock in asset tests.
- [x] [queries.filesystem.test.ts](../../apps/mobile/src/state/queries.filesystem.test.ts) (1) — Remove the retired translation mock in filesystem query tests.
- [x] [thread-task-permissions.test.ts](../../apps/mobile/src/state/thread-task-permissions.test.ts) (1) — Remove the retired translation mock in task permission tests.

### Nitro

- [x] [server.ts](../../apps/mobile-nitro/src/state/server.ts) (3) — Restore server settings and session permission reads and remove the retired updater command.
- [x] [EnvironmentSections.tsx](../../apps/mobile-nitro/src/features/settings/EnvironmentSections.tsx) (5) — Keep provider refresh and updates permission-aware. Show the installed server version and direct outdated servers to a manual update.
- [x] `cloud.ts` (5) — Remove the obsolete account state. [Saved connections](../../apps/mobile-nitro/src/features/settings/EnvironmentsScreen.tsx) and [direct pairing](../../apps/mobile-nitro/src/features/settings/AddEnvironmentScreen.tsx) work without signing in.
- [x] `liveActivityPreferences.ts` (18) — Replace hosted registration with [device preferences](../../apps/mobile-nitro/src/features/settings/NotificationsScreen.tsx) and [connected activity updates](../../apps/mobile-nitro/src/widgets/agentActivityWidget.ts).
- [x] [messages.ts](../../apps/mobile-nitro/src/i18n/messages.ts) (2) — Use the shared English helpers and the device’s regional formatting.
- [x] [DeviceStreamWebView.tsx](../../apps/mobile-nitro/src/features/devices/DeviceStreamWebView.tsx) (2) — Display device messages with the current English helper and provide a fallback when details are missing.
