# Hand-off — Woodland Design Adjustment

- **Timestamp:** 2026-12-12 17:18 CST (`2026-12-12T17:18:05-06:00`)
- **Repository:** `/Users/drewwiberg/dev/understory`
- **Branch:** `main` (local commit only; not pushed)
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
