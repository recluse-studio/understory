# Understory · 6.3-hand-off

Updated 14 December 2026 · `/Users/drewwiberg/dev/understory` · local `main`

Understory now focuses on self-hosted, English-language use. The original design stages, all 11 deprecation stages and the first performance pass are committed. H01 cleared the server type errors. H02 passed the [direct pairing and reconnection check](docs/understory/CHECKLIST.md#verification). H03 cleared the [web type errors](docs/understory/CHECKLIST.md#web). H04 cleared the [React Native type errors](docs/understory/CHECKLIST.md#react-native). H05 cleared the [Nitro type errors](docs/understory/CHECKLIST.md#nitro). H06 completed [build and release cleanup](docs/understory/CHECKLIST.md#build-release-and-contributor-instructions). H07 completed the [live app and connectivity review](docs/understory/CHECKLIST.md#live-app-review).

## [Full checklist](docs/understory/CHECKLIST.md)

| Status on 14 December                                                       | Items | Scope                                                                           |
| --------------------------------------------------------------------------- | ----: | ------------------------------------------------------------------------------- |
| [Open](docs/understory/CHECKLIST.md#open-work)                              |     8 | Typography and mobile styling                                                   |
| [Completed](docs/understory/CHECKLIST.md#completed-work)                    |    73 | Cleanup, design, feature removals, performance, packaging and live verification |
| [Optional and deferred](docs/understory/CHECKLIST.md#optional-and-deferred) |     9 | Interaction ideas, further optimization and platform checks                     |

In H02, Electron issued a one-use link that Chrome redeemed directly. The desktop session kept one copy of the original project and thread across route changes and recovered an edit made while offline. A second server read the thread and lost access on unlink. Both servers ran locally. LAN, Tailscale HTTPS and SSH used isolated test routes.

In H03 the web typecheck went from 47 errors in 12 files to zero. The command palette opens again. First launch, provider setup and project imports use the [self-hosted setup page](apps/web/src/routes/setup.tsx). A browser can redeem a fresh pairing link even when the pairing page is already open.

H04 brought the React Native typecheck from 207 errors in 47 files to zero. The app now uses saved connections and direct pairing. Provider updates and local notifications are independent of hosted accounts. The iOS and Android JavaScript bundles built successfully, and [321 focused checks passed](docs/understory/CHECKLIST.md#verification). [Mobile alerts](docs/user/mobile-notifications.md) follow live connections. They cannot reach a suspended or disconnected app through background push.

H05 brought Nitro from 35 errors in six files to zero. It keeps saved computers, direct pairing, server versions and provider updates. Both mobile clients now use the same rules for alerts during live connections. Nitro’s device alerts and activity displays are separate opt-ins. All 205 Nitro tests passed. The iOS and Android JavaScript and release bytecode bundles built successfully. [Verification details](docs/understory/CHECKLIST.md#verification) distinguish the automated checks from physical-device testing.

H06 used `vp run release:smoke` as the single stage test. It failed on the removed Nitro sign-in module, then passed with the current 40-project workspace and frozen lockfile. The release and preview paths no longer depend on the hosted relay, account settings, translation tools, hosted web deployment or an extra Linux archive for Windows. The [release guide](docs/operations/03_release.md#local-release-checks) covers local checks without publishing. The standalone server built with the pinned Node version and reported `0.1.14`. Electron opened an older sample thread, and the built web client started in Chromium. The [free browser examples](docs/operations/00_development.md#approvals-and-questions-without-model-credits) ran successfully.

Both React Native release bundles retained local alerts, startup crash logs and optional connection tracing. They no longer include the hosted crash uploader or require cloud messaging credentials. [Verification details](docs/understory/CHECKLIST.md#verification) cover the limits of these checks.

H07’s single test initially failed. Stop disappeared in narrow windows, Submit covered the answer hint and the sidebar kept asking for input during a connection outage. The same test now passes. In the web and desktop apps, Stop and Submit fit below the answer field. During an outage, both apps disable responses and keep draft answers through reconnection. Only the background of a waiting card pulses, and it stops after three cycles.

A separate Mac mini paired over the physical LAN. After a forced interruption it recovered the same project and thread, including a new message. Direct Tailscale and an SSH forward also passed with the managed relay disabled. The [review record](docs/understory/CHECKLIST.md#live-app-review) separates the three routes and distinguishes the read-only client on the Mac mini from the Chromium and Electron checks on the MacBook Air.

All four [typechecks](docs/understory/CHECKLIST.md#typechecks) in the cleanup are clear. [Typography and mobile styling](docs/understory/CHECKLIST.md#typography-and-mobile) remain open, starting with the differences between the design book, the web defaults and mobile prose. Phone appearance and native notification delivery still need physical-device verification.

At the previous hand-off, all 1,503 focused checks passed. Desktop, shared, client runtime and scripts passed their typechecks. The web and server bundles built successfully.

---

## Part 1 — Deprecation (D01–D11) & Performance Optimization (P01)

- **Session:** `handoff-restart`
- **Ground rules:** Always work directly on `main` (never create another branch unless asked), commit locally only (never push automatically), and never touch `~/.undrstry/userdata` or `~/.t3/userdata` (always use an isolated temp `UNDRSTRYCODE_HOME` and ephemeral `--port`).

### Deprecation history

The stage tests cover the planned removals. The [package checks](docs/understory/CHECKLIST.md#typechecks) also cover callers outside those tests.

| Stage | Commit       | Summary                                                                                                                                                                           |
| ----- | ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D01   | `97d97c97fd` | Removed public marketing and docs sites, the CI cache worker, and mobile showcase mode                                                                                            |
| D02   | `c98b66f1b3` | Removed WSL, EPUB reader, Jupyter viewer, and corporate policy                                                                                                                    |
| D03   | `851d348a30` | Removed guest share links and shareable prompt links                                                                                                                              |
| D04   | `41e6eee2c5` | Removed Jira integration                                                                                                                                                          |
| D05   | `7dba550222` | Retired `fx`, Kiro, ACP Registry, and dev Replay harness                                                                                                                          |
| D06   | `cb0c03b639` | Retired six non-GitHub git forges                                                                                                                                                 |
| D07   | `2842a7d8ef` | Removed Pull Requests workbench, reactors, AI guides, and PR MCP toolkit (-131,509 lines)                                                                                         |
| D08   | `9920b27f6e` | Removed custom theme editor and VS Code / OpenVSX theme importer (-8,202 lines)                                                                                                   |
| D09   | `c64aeb8531` | Removed auto-updater, nightly channel, and rollback service launcher (-22,579 lines)                                                                                              |
| D10   | `923626d472` | Removed Connect Cloud, Clerk accounts, hosted web mode, and Cloudflare relay worker (-64,430 lines)                                                                               |
| D11   | `475186bfe1` | Replaced 11 non-English translation catalogs and the `gt-*` runtime with English helpers in `packages/shared/src/en.ts` and `packages/client-runtime/src/en.tsx` (-364,747 lines) |

### Performance measurements at `83932247ab`

The original P01 comparison used the post-D06 baseline (`cb0c03b639`). These timings have not been remeasured for this hand-off.

| Metric                                                            | Baseline (post-D06) |          After P01 (`83932247ab`) |                   Change |
| ----------------------------------------------------------------- | ------------------: | --------------------------------: | -----------------------: |
| Web production build (`vp run --filter @undrstrytools/web build`) |           47,549 ms |   8,416 ms (6,460 ms uncontended) | **-82.3%** (5.6× faster) |
| Server cold-start (3-run median, fresh `UNDRSTRYCODE_HOME`)       |            3,985 ms | 761 ms (runs: 985 / 717 / 761 ms) | **-80.9%** (5.2× faster) |
| `apps/web/dist` total size                                        |            278.2 MB |                          111.8 MB |   **-59.8%** (-166.4 MB) |
| `apps/server/dist` total size                                     |            352.9 MB |                          124.5 MB |   **-64.7%** (-228.4 MB) |

#### What changed in P01

- **`apps/server/src/os-jank.ts`**: Added `hasPopulatedPosixPath` fast-path so shells with user/tool PATH entries merge `listExistingPosixCliDirs` in <1 ms instead of blocking cold-start ~575 ms on synchronous login-shell `spawnSync`. Minimal POSIX environments (LaunchServices/systemd) still run the login-shell probe.
- **`apps/web/vite.config.ts`**: Dropped all ~27 MB of `@betteroffice/fonts-cjk` assets for the English-only build and made production web sourcemaps opt-in (`UNDRSTRYCODE_WEB_SOURCEMAP=1|true|hidden`).
- **`apps/server/vite.config.ts`**: Made production server sourcemaps opt-in (`UNDRSTRYCODE_SERVER_SOURCEMAP=1|true`).
- **`apps/server/src/binCli.ts`, `apps/web/src/lib/runtime.ts`, `apps/mobile/src/lib/runtime.ts`**: Restored `{ statusCommand, upCommand }` import and fixed `import { ManagedRelay }` named imports.

#### Original P01 verification

- `vp run --filter @undrstrytools/web build` — **passed** (8,416 ms).
- `vp run --filter undrstry build` — **passed** (8,382 ms).
- `vp test run scripts/deprecation/d07-pull-requests.test.ts scripts/deprecation/d08-custom-themes.test.ts scripts/deprecation/d09-auto-updater.test.ts scripts/deprecation/d10-cloud-clerk-relay.test.ts scripts/deprecation/d11-translations.test.ts apps/server/src/os-jank.test.ts` — **12/12 passed**.
- `vp fmt` and `vp lint` — **0 errors**.

---

## Part 2 — Woodland Design Adjustment

- **Timestamp:** 2026-12-12 17:18 CST (`2026-12-12T17:18:05-06:00`)
- **Session:** `design-adjustment`

### 1. Woodland-Standard Design Book (`docs/design-book/`)

Studied Woodland (`/Volumes/LaCie/drewwiberg-lacie/jeffries`) — its styling, UI conventions, bone-wash elevation ladder (`Look.wash`), frosted `Box` grammar, and Calm Computing standard — and updated `docs/design-book/` (`index.html`, `book.css`, `book.js`) with:

- `#woodland-standard`: Bone-wash tokens, frosted surfaces, zero-border grammar, attention ladder, and calm motion rules.
- `#experience-map`: End-to-end map of the Understory experience.
- `#renders`: 10 interactive full-screen renders with reduced-motion toggle, inspector tabs, inline two-click `stop?` arming, New Thread `Box` draft state, and Typing-Pause breathing demo.

### 2. Live Implementation (`apps/web` & `packages/shared`)

Implemented the core Woodland-standard adjustments scoped cleanly to `html.dark[data-theme-id="understory"]` and shared tokens:

- **Shared wash colors for web and mobile**
  - `packages/shared/src/understoryMobile.ts`: Exported `UNDERSTORY_WASH` (`slot`, `resting`, `input`, `hover`, `focus`, `active`, `selected`, `waiting`, `open`, `working`).
  - `apps/web/src/index.css`: Added `--wash-03` through `--wash-20`, `--understory-drawer-surface`, `--understory-box-surface`, and `--understory-waiting-halo`.
- **Woodland `28px` frosted Box & Dropdown grammar**
  - Understory’s glass dialogs, menus and composer pickers use a `1.75rem` (`28px`) radius, a frosted `rgba(24, 24, 30, 0.90)` surface with `14px` blur and transparent borders. Dialog footers are borderless. Compact tooltips and toasts keep their smaller corners.
- **Calm Computing & Typing-Pause rule**
  - `apps/web/src/lib/typingPause.ts`: Added `trackTypingPause()` (`1200ms` idle debounce on editable `input` / `keydown` events, clears on `focusout`, ignores non-editable targets and modifier shortcuts).
  - `apps/web/src/main.tsx`: Mounted `trackTypingPause()` alongside `trackKeyboardLayout()` with HMR disposal.
  - `apps/web/src/index.css`: Pauses breathing animations (`html[data-user-typing="true"]`) while the user is actively typing, adds subtle bone waiting halo on `[data-calm-waiting="card"]`, and holds steady at full brightness under `prefers-reduced-motion: reduce`.
  - `apps/web/src/components/chat/TimelinePendingApprovalRow.tsx` & `apps/web/src/components/chat/ComposerPendingUserInputPanel.tsx`: Tagged live waiting cards with `data-calm-waiting="card"`.
- **Graceful Out-of-Reach Degradation**
  - `apps/web/src/components/sidebar/SidebarThreadRow.tsx` & `apps/web/src/index.css`: Tagged offline rows with `data-environment-reachable="false"` (and waiting rows with `data-calm-waiting="row"`), dimming unreachable subtrees uniformly to `opacity: 0.35`, `grayscale(1)`, and paused motion.

### Original Woodland verification at `44df2bb976`

These results cover the earlier design changes. The [verification checklist](docs/understory/CHECKLIST.md#verification) records the more recent checks.

- `vp test run apps/web/src/lib/typingPause.browser.test.ts` — **3/3 passed** (Chromium).
- `vp test run apps/web/src/reactCompilerCoverage.test.ts` — **1,420/1,420 passed**.
- `vp lint` on all 7 modified/added TS/TSX files — **0 errors, 0 warnings**.
- `vp run typecheck` — The original session reported no errors in the files it changed.
