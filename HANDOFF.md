# Hand-off — Understory (`main`)

- **Timestamp:** 2026-12-12 17:18 CST (`2026-12-12T17:18:10-06:00`)
- **Repository:** `/Users/drewwiberg/dev/understory`
- **Branch:** `main` (local commits only; not pushed)
- **Sessions covered:** `handoff-restart` (Deprecation D01–D11 + Performance P01) and `design-adjustment` (Woodland Design Adjustment)

---

## Part 1 — Deprecation (D01–D11) & Performance Optimization (P01)

- **Session:** `handoff-restart`
- **Ground rules:** Always work directly on `main` (never create another branch unless asked), commit locally only (never push automatically), and never touch `~/.undrstry/userdata` or `~/.t3/userdata` (always use an isolated temp `UNDRSTRYCODE_HOME` and ephemeral `--port`).

### 1. Full 11-Stage Deprecation Plan (`docs/understory/DEPRECATION-PLAN.md`) — 100% DONE

All 11 stages (**D01–D11**) are complete, verified, and committed locally on `main`:

| Stage   | Commit       | Summary                                                                                                                                                                                                     |
| ------- | ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D01–D02 | `c98b66f1b3` | Removed WSL, EPUB reader, Jupyter viewer, and corporate policy                                                                                                                                              |
| D03     | `851d348a30` | Removed guest share links and shareable prompt links                                                                                                                                                        |
| D04     | `41e6eee2c5` | Removed Jira integration                                                                                                                                                                                    |
| D05     | `7dba550222` | Retired `fx`, Kiro, ACP Registry, and dev Replay harness                                                                                                                                                    |
| D06     | `cb0c03b639` | Retired six non-GitHub git forges                                                                                                                                                                           |
| D07     | `2842a7d8ef` | Removed Pull Requests workbench, reactors, AI guides, and PR MCP toolkit (-131,509 lines)                                                                                                                   |
| D08     | `9920b27f6e` | Removed custom theme editor and VS Code / OpenVSX theme importer (-8,202 lines)                                                                                                                             |
| D09     | `c64aeb8531` | Removed auto-updater, nightly channel, and rollback service launcher (-22,579 lines)                                                                                                                        |
| D10     | `923626d472` | Removed Connect Cloud, Clerk accounts, hosted web mode, and Cloudflare relay worker (-64,430 lines)                                                                                                         |
| D11     | `475186bfe1` | Removed 11 non-English translation catalogs and `gt-*` i18n runtime; replaced with zero-dependency English helpers in `packages/shared/src/en.ts` and `packages/client-runtime/src/en.tsx` (-364,747 lines) |

### 2. Performance & Dead-Code Optimization (P01) — DONE (`83932247ab`)

Targeted profiling and cleanup achieved **>80% reduction** in both web production build time and server cold-start time compared to the post-D06 baseline (`cb0c03b639`):

| Metric                                                            | Baseline (post-D06) |          After P01 (`83932247ab`) |                   Change |
| ----------------------------------------------------------------- | ------------------: | --------------------------------: | -----------------------: |
| Web production build (`vp run --filter @undrstrytools/web build`) |           47,549 ms |   8,416 ms (6,460 ms uncontended) | **-82.3%** (5.6× faster) |
| Server cold-start (3-run median, fresh `UNDRSTRYCODE_HOME`)       |            3,985 ms | 761 ms (runs: 985 / 717 / 761 ms) | **-80.9%** (5.2× faster) |
| `apps/web/dist` total size                                        |            278.2 MB |                          111.8 MB |   **-59.8%** (-166.4 MB) |
| `apps/server/dist` total size                                     |            352.9 MB |                          124.5 MB |   **-64.7%** (-228.4 MB) |

Key changes in `83932247ab`:

- **`apps/server/src/os-jank.ts`**: Added `hasPopulatedPosixPath` fast-path so shells with user/tool PATH entries merge `listExistingPosixCliDirs` in <1 ms instead of blocking cold-start ~575 ms on synchronous login-shell `spawnSync`. Minimal POSIX environments (LaunchServices/systemd) still run the login-shell probe.
- **`apps/web/vite.config.ts`**: Dropped all ~27 MB of `@betteroffice/fonts-cjk` assets for the English-only build and made production web sourcemaps opt-in (`UNDRSTRYCODE_WEB_SOURCEMAP=1|true|hidden`).
- **`apps/server/vite.config.ts`**: Made production server sourcemaps opt-in (`UNDRSTRYCODE_SERVER_SOURCEMAP=1|true`).
- **`apps/server/src/binCli.ts`, `apps/web/src/lib/runtime.ts`, `apps/mobile/src/lib/runtime.ts`**: Restored `{ statusCommand, upCommand }` import and fixed `import { ManagedRelay }` named imports.

### Verification Performed (`handoff-restart`)

- `vp run --filter @undrstrytools/web build` — **passed** (8,416 ms).
- `vp run --filter undrstry build` — **passed** (8,382 ms).
- `vp test run scripts/deprecation/d07-pull-requests.test.ts scripts/deprecation/d08-themes.test.ts scripts/deprecation/d09-updater-nightly.test.ts scripts/deprecation/d10-cloud-clerk-relay.test.ts scripts/deprecation/d11-translations.test.ts apps/server/src/os-jank.test.ts` — **12/12 passed**.
- `vp fmt` and `vp lint` — **0 errors**.

### Optional Follow-ups (Performance / Cleanup)

1. Remove `apps/web/src/components/device/models/*.glb` (~10 MB across 5 3D phone/tablet models) if 3D device previews aren't needed.
2. Lazy-load non-`serve` CLI subcommands in `apps/server/src/binCli.ts` to shave another ~100–250 ms off cold-start.
3. Clean up the `ManagedRelayDpopKeyLoadError` import in `packages/client-runtime/src/relay/managedRelay.ts:62` noted below.

---

## Part 2 — Woodland Design Adjustment

- **Timestamp:** 2026-12-12 17:18 CST (`2026-12-12T17:18:05-06:00`)
- **Session:** `design-adjustment`

## Summary of Work Completed

### 1. Woodland-Standard Design Book (`docs/design-book/`)

Studied Woodland (`/Volumes/LaCie/drewwiberg-lacie/jeffries`) — its styling, UI conventions, bone-wash elevation ladder (`Look.wash`), frosted `Box` grammar, and Calm Computing standard — and updated `docs/design-book/` (`index.html`, `book.css`, `book.js`) with:

- `#woodland-standard`: Bone-wash tokens, frosted surfaces, zero-border grammar, attention ladder, and calm motion rules.
- `#experience-map`: End-to-end map of the Understory experience.
- `#renders`: 10 interactive full-screen renders with reduced-motion toggle, inspector tabs, inline two-click `stop?` arming, New Thread `Box` draft state, and Typing-Pause breathing demo.

### 2. Live Implementation (`apps/web` & `packages/shared`)

Implemented the core Woodland-standard adjustments scoped cleanly to `html.dark[data-theme-id="understory"]` and shared tokens:

- **Bone-wash elevation tokens & mobile parity**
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

## Verification Performed

- `vp test run apps/web/src/lib/typingPause.browser.test.ts` — **3/3 passed** (Chromium).
- `vp test run apps/web/src/reactCompilerCoverage.test.ts` — **1,420/1,420 passed**.
- `vp lint` on all 7 modified/added TS/TSX files — **0 errors, 0 warnings**.
- `vp run typecheck` — **0 errors** in any modified file.
- Known unrelated pre-existing issue observed during test run: `ComposerPendingUserInputPanel.browser.test.tsx` fails at import time on `ManagedRelayDpopKeyLoadError` in `packages/client-runtime/src/relay/managedRelay.ts:62` (not introduced by this work).

## Next Steps for Continuation

1. **Integrated visual pass:** Run Understory locally (`vp run dev` or desktop launch script) with the `understory` theme active and walk through sidebar, composer, waiting approval/user-input cards, dialogs, and offline environments to tune spacing/contrast by eye.
2. **Mobile surfaces (`apps/mobile`, `apps/mobile-nitro`):** Consume `UNDERSTORY_WASH` from `@undrstrytools/shared/understoryMobile` for matching bone-wash surfaces and frosted sheet radii.
3. **Remaining Woodland interaction details (optional):** Wire two-click inline `stop?` confirmation arming in sidebar/header stop controls and soft inner-edge scroll fades on drawer lists where not already covered by `virtualized-scroll-fade`.
