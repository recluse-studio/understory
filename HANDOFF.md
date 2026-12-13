# Understory · 6.3-hand-off

Updated 12 December 2026, 19:12 CST · `/Users/drewwiberg/dev/understory` · local `main`

Understory now focuses on self-hosted, English-language use. All 11 deprecation stages and the first performance pass are committed. The web client now uses the Woodland design. **The next priority is to restore passing typechecks.** The web and server bundles build, but four app packages still report errors.

## Current checklist

### Done

- [x] **Repository** — Consolidated local work on `main`. Both old branch tips and the detached worktree commit were already in its history. Only the main checkout remains. Nothing was pushed.
- [x] **D01–D11** — All 11 stages in the [deprecation plan](docs/understory/DEPRECATION-PLAN.md) have commits and passing retirement tests. Some callers of removed code remain in the typecheck results below.
- [x] **P01** — The original measurements showed an 82% shorter web build and an 81% shorter server cold start against the post-D06 baseline.
- [x] **Woodland** — Added the [design book](docs/design-book/index.html), shared wash colors, frosted web surfaces, typing pause, and waiting and offline states. The latest web changes use IBM Plex Mono for controls and Bodoni for prose, with a 12px minimum for dense labels (`44df2bb976`, `1aac9246ec`).
- [x] **Packaging and runtime** — Updated the lockfile, English helper imports, error handling for the disabled web relay, and desktop packaging (`d99f697fe9`). The previously failing composer browser test passes. The sidebar test now checks the configured prose font (`df09b2d695`).
- [x] **Verification** — The frozen install and web and server builds passed, including source map generation for desktop packaging. All 83 focused tests in 21 files and 1,420 React Compiler checks passed. Desktop, shared, client runtime, and scripts passed their package typechecks.

### Remaining, in order

- [ ] **Restore the four failing typechecks.** The four apps reported 350 TypeScript errors at `df09b2d695`. Several share a cause. Run `vp exec effect-tsgo tsrs --noEmit --pretty false` from the affected package to reproduce.
- [ ] **Review the live Understory theme** in web and desktop. Check the sidebar, composer focus, approval and input cards, dialogs, and offline rows for contrast, spacing, and clipping. Component tests passed, but the integrated Browser panel was unavailable for this review.
- [ ] **Reconcile typography and mobile styling.** The design book and iOS prose still specify Iowan Old Style. Confirm the intended font choices across platforms, then apply `UNDERSTORY_WASH` and matching sheet radii in both mobile clients.

| Package             | Errors | Where to start                                                                                                                                                                                                               |
| ------------------- | -----: | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `apps/server`       |      4 | Three test imports reference removed Cloud or relay modules. The Effect service key in `environmentKeys.ts` also needs attention.                                                                                            |
| `apps/web`          |    104 | 84 are in `ChatView`, `CommandPalette`, and `Sidebar`. Check nullable React refs and state initializers first. Other issues include a stale `gt-react` test import and the disabled relay signer's `createProof` definition. |
| `apps/mobile`       |    207 | Start with removed updater and Connect references in startup, settings, notifications, and agent awareness.                                                                                                                  |
| `apps/mobile-nitro` |     35 | Check live activity preferences, Cloud state, environment settings, and the removed translation config.                                                                                                                      |

### Optional

- [ ] Try inline two-click `stop?` confirmation in the sidebar and header, and add drawer scroll fades where missing.
- [ ] Measure lazy loading of non-`serve` CLI commands. Review the five bundled 3D models only if device previews are no longer needed.

---

## Part 1 — Deprecation (D01–D11) & Performance Optimization (P01)

- **Session:** `handoff-restart`
- **Ground rules:** Always work directly on `main` (never create another branch unless asked), commit locally only (never push automatically), and never touch `~/.undrstry/userdata` or `~/.t3/userdata` (always use an isolated temp `UNDRSTRYCODE_HOME` and ephemeral `--port`).

### Deprecation history

The stage tests cover the planned removals. The package typechecks above also cover callers outside those tests.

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
  - `apps/web/src/index.css`: Upgraded `.dialog-glass` and `.dropdown-glass` under `understory` theme to `1.75rem` (`28px`) radius, frosted `rgba(24, 24, 30, 0.90)` + `14px` blur, transparent borders, and borderless `[data-slot="dialog-footer"]` / `[data-slot="alert-dialog-footer"]`.
- **Calm Computing & Typing-Pause rule**
  - `apps/web/src/lib/typingPause.ts`: Added `trackTypingPause()` (`1200ms` idle debounce on editable `input` / `keydown` events, clears on `focusout`, ignores non-editable targets and modifier shortcuts).
  - `apps/web/src/main.tsx`: Mounted `trackTypingPause()` alongside `trackKeyboardLayout()` with HMR disposal.
  - `apps/web/src/index.css`: Pauses breathing animations (`html[data-user-typing="true"]`) while the user is actively typing, adds subtle bone waiting halo on `[data-calm-waiting="card"]`, and holds steady at full brightness under `prefers-reduced-motion: reduce`.
  - `apps/web/src/components/chat/TimelinePendingApprovalRow.tsx` & `apps/web/src/components/chat/ComposerPendingUserInputPanel.tsx`: Tagged live waiting cards with `data-calm-waiting="card"`.
- **Graceful Out-of-Reach Degradation**
  - `apps/web/src/components/sidebar/SidebarThreadRow.tsx` & `apps/web/src/index.css`: Tagged offline rows with `data-environment-reachable="false"` (and waiting rows with `data-calm-waiting="row"`), dimming unreachable subtrees uniformly to `opacity: 0.35`, `grayscale(1)`, and paused motion.

### Original Woodland verification at `44df2bb976`

These results cover the earlier design changes. The checklist above has the current package results.

- `vp test run apps/web/src/lib/typingPause.browser.test.ts` — **3/3 passed** (Chromium).
- `vp test run apps/web/src/reactCompilerCoverage.test.ts` — **1,420/1,420 passed**.
- `vp lint` on all 7 modified/added TS/TSX files — **0 errors, 0 warnings**.
- `vp run typecheck` — The original session reported no errors in the files it changed.
