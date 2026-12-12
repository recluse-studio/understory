# Understory look: implementation queue

Twelve stages that bring the design book and atlas into the real app. Each stage
has sub-tasks and one test. The test is written first, seen to fail, and passes
when the stage is done.

## Authority, in precedence order

1. Drew's request in chat: look only. Use the Recluse aesthetic, the existing
   icon set unchanged, and calm computing as look and motion. Add rounded
   corners, gradients instead of lines, 3 px gaps between panes, a slightly
   translucent background, and icons in place of button labels with the words
   in tooltips. **No change to what the app does**: no features, settings,
   triggers, layout or contracts. No Woodland scenes, houses, lantern colour or
   "wood".
2. `AGENTS.md` and `docs/internals/*`, which set how code is written here.
3. The design book (`docs/design-book/index.html`, `book.js` PARTS, SURFACES and
   ROLES, `icons.js`), which sets how each surface looks.
4. The atlas (`docs/design-book/atlas/`), which shows every screen before and
   after. Its `skin.css` is a preview, not the implementation.
5. This file, which sets what is built next and what proves it.

## Baseline

The atlas "today" images at commit `5f72dbd1a3` are the visual baseline: 54
screens captured from the running app. Each stage test is written first and
must fail against the code as it is, for the reason the stage names. That
failing output is the stage's measured baseline.

## Decisions taken (change any of these before execution)

- **D1. Light mode:** the book defines a dark ground only. The default
  theme's dark mode becomes Understory, and light mode keeps today's colours.
  Removing light mode would remove a feature.
- **D2. The breath versus the GPU rule:** AGENTS.md bans continuously
  repainting animations. The waiting breath runs three slow cycles, then holds
  still at full brightness. It never loops forever. **This needs Drew's
  sign-off.**
- **D3. Tests versus the keep bar:** `15_testing.md` would drop most
  cosmetic tests. Drew asked for one per stage, so the tests stay on the
  `understory` branch as the rebrand's contract. Flag this before any upstream
  PR.
- **D4. Fonts:** the interface uses the system monospace and prose uses the
  Iowan, Palatino, Georgia serif stack. No font files are bundled. The
  Appearance font override keeps working on top of this.
- **D5. Icons:** the 97 Lucide icons that the book maps are swapped in one
  place, a `lucide-react` alias, so no call sites change. The other Lucide icons
  stay, drawn at the book's 1.5 line weight.
- **D6. Native mobile chrome:** SF Symbols in iOS navigation bars stay as
  system chrome. App-drawn icons use the set.

## Phase boundary

Everything in S01 to S12 runs on this Mac. These are below the line and
cannot be pulled earlier:

- **Windows acrylic and Linux opacity:** the code paths are covered by S04's
  unit test, but there's no Windows or Linux machine to look at them.
  Owner: Drew, on the org machine, through a spec in `support_docs` if needed.
- **Android:** no device or emulator has been verified here.
  Owner: Drew.
- **Store builds and TestFlight:** out of scope for a look change.

## Execution protocol

- **Grammar:** "execute S03", or "execute S01 through S04".
- **Per stage:**
  1. Confirm the dependencies are DONE.
  2. Re-read the book rule the stage cites.
  3. Write the stage test, run it with `vp test run <file>`, and record the
     failing output.
  4. Make the smallest change, then run the test until it passes.
  5. Run `vp run typecheck` and lint on the changed files.
  6. Re-capture the affected atlas screens and compare them with the baseline
     by eye.
  7. Commit locally with the noreply author. Don't push.
- **Close record:** each acceptance clause records the test, input, expected
  and observed results.
- **Resume:** statuses here are the truth. Re-check the last DONE stage, then
  take the first eligible TODO.
- **Attempt budget:** three attempts at a failing test. After that the stage
  is BLOCKED, with the reason.
- **Scope lock:** if a stage would change behaviour, a setting, a trigger or
  layout, it stops and asks. So does anything without a book rule.
- **Test server:** use an isolated `--home-dir` in the scratchpad, never
  `~/.t3/userdata`. Use the Replay provider only, and no system dialogs.
- **Browser tests on this Mac:** Playwright's Chromium headless shell is not
  installed and is not downloaded. Run browser tests in the installed Google
  Chrome through the ignored local config:
  `cd apps/web && vp test run --config ../../.t3/vite.chrome.config.ts <files>`.
  In full Chrome, `recordingCompositor.browser.test.ts` is off by one colour value
  regardless of this work; ignore it.
- **Status words:** TODO, IN_PROGRESS, DONE (date, commit, evidence) and
  BLOCKED (report).

## Stages

```yaml
- id: S01
  title: Understory palette becomes the default dark theme
  files:
    - packages/shared/src/themePalettes.ts
    - packages/shared/src/themePalettes.test.ts (new)
    - apps/web/src/components/settings/ThemePreviewCircles.tsx
    - apps/desktop/src/window/DesktopWindow.ts (initial background colour)
  subtasks:
    - Replace T3_CODE_DARK_THEME_COLORS with the book's 61 ROLES values, from book.js.
    - Set the default dark preview circles in Appearance to the new ground and ink.
    - Set the desktop window's first-paint colour to the Understory ground, so it doesn't flash.
    - Check that the web and both mobile clients read the same shared colours.
  test: >
    packages/shared/src/themePalettes.test.ts, "default dark theme is Understory".
    All 61 roles equal the book's ROLES table: canvas #0b0b0e, surface #111115,
    text and accent bone #ecebe6, sidebar #09090c. Every role outside the content
    list (errors, warnings, search match) has chroma under 5 percent.
  fails_today_because: canvas is #0a0a0a and accent is the saturated blue #346bf1.
  acceptance_boundary: >
    Proves the colours. Fonts are S02, panes S03, coloured Tailwind classes S08.
  depends: []
  status: DONE
  done: 2026-12-07, commit f4acb08922
  discovered_scope:
    - apps/web/src/themePalette.ts. On web the standard theme was painted by index.css, not the shared palette. Dark now paints from the shared palette through --app-theme-* with data-theme-id="understory", which is reserved in RESERVED_THEME_IDS.
    - apps/web/index.html. The boot splash and theme-color now use the Understory ground, so there's no black flash.
    - packages/shared/src/themePreview.ts. These are the shared dark preview colours.
    - apps/mobile generated theme files, regenerated with apps/mobile "vp run generate".
  closeout:
    - clause: "The default dark palette equals the book's ROLES"
      test_or_probe: "vp test run packages/shared/src/themePalettes.test.ts"
      input: "book.js ROLES, normalized to hex; alpha and transparent become 8-digit hex"
      expected: "Before: fails. After: passes."
      observed: "Before: fails, canvas #0a0a0a and accent #346bf1 against #0b0b0e and #ecebe6. After: 1 passed."
    - clause: "Colour only where it is the content"
      test_or_probe: "The same test: chroma under 0.05 outside errors, warnings and find matches"
      input: "All 61 roles"
      expected: "No saturated role"
      observed: "Passes. The first version used HSL saturation, which flagged near-black #0b0b0e at 0.12, so it now measures chroma."
    - clause: "Nothing else broke"
      test_or_probe: "Web theme tests (4 files, 18 tests), mobile theme tests (7 files, 42), server theme tests (2 files, 9), shared htmlRender and themeCss tests, vp run check:changed"
      input: "The S01 working tree"
      expected: "All pass"
      observed: "All pass. check:changed: format, lint, knip, i18n, typecheck (54 packages), tests and React Compiler all pass."
    - clause: "The real app shows the palette"
      test_or_probe: "Isolated dev server on sample data; home, thread, approval, Appearance and Add provider captured"
      input: "Default theme, dark"
      expected: "Understory ground, sidebar and selection. Send button, status colours and font unchanged until their stages."
      observed: "As expected. The info alert stays blue because the info token is outside themes (S08)."

- id: S02
  title: Mono for the interface, serif for prose
  files: [apps/web/src/index.css, apps/web/src/understoryLook.test.ts (new)]
  subtasks:
    - Make the default --font-sans the system monospace stack. The Appearance override still wins.
    - Add --font-prose (the Iowan stack) and apply it to agent prose (.chat-markdown).
    - Keep code, kbd and inline code in the monospace inside prose.
    - Use the serif for standalone-page titles, as the book says.
  test: >
    apps/web/src/understoryLook.test.ts, "type: mono interface, serif prose". It reads
    index.css and asserts that --font-sans starts with ui-monospace, that .chat-markdown
    uses var(--font-prose), and that --font-prose starts with "Iowan Old Style".
  fails_today_because: --font-sans is a sans stack and there's no --font-prose.
  depends: [S01]
  status: DONE
  done: 2026-12-07, commit e1fbca2902
  discovered_scope:
    - apps/web/src/appearanceFonts.ts. DEFAULT_SANS_FONT_STACK mirrors the CSS default, so Typography settings label the default correctly. It's a separate literal because knip rejects a duplicate export, and the test keeps it equal to the code stack.
    - apps/web/src/components/ui/standalone-page.tsx. The name and title use font-prose, which covers Pair, Connect, Approve agent, agent sign-in and prompt links.
  note: "The Appearance interface font no longer reaches agent prose, which keeps the serif. The code font still reaches code."
  closeout:
    - clause: "Monospace interface, serif prose"
      test_or_probe: "vp test run apps/web/src/understoryLook.test.ts"
      input: "apps/web/src/index.css, read from disk (the test build empties CSS ?raw imports)"
      expected: "Before: fails. After: passes."
      observed: "Before: fails, --font-sans was the -apple-system sans stack. After: 1 passed."
    - clause: "Nothing else broke"
      test_or_probe: "vp run check:changed"
      input: "The S02 working tree"
      expected: "All pass"
      observed: "Format, lint, knip, i18n, typecheck (54 packages), tests (5 files) and React Compiler (4 files) all pass."
    - clause: "The real app shows it"
      test_or_probe: "Isolated dev server; thread, plan, Pair and Appearance captured; prose and Pair header cropped at full size"
      input: "Default dark theme"
      expected: "Monospace interface; Iowan prose with monospace inline code; serif Pair title"
      observed: "As expected."

- id: S03
  title: Panes become rounded tiles with 3 px gaps, and lines become fades
  files:
    - apps/web/src/components/ui/sidebar.tsx
    - apps/web/src/components/ui/separator.tsx
    - right panel and terminal drawer containers (ChatRightPanel.tsx, ThreadTerminalDrawer.tsx)
  subtasks:
    - Draw the sidebar container and inset as 10 px tiles, 3 px from the window edge and from each other.
    - Draw the right panel and terminal drawer as the same tiles, with the 3 px gap replacing their border.
    - Draw Separator as a fade, not a 1 px line. It keeps the same places.
    - Scope collapsed-sidebar geometry to the expanded state (the bug found in the atlas skin).
  test: >
    A new it() in an existing sidebar browser test, or a new
    sidebar.browser.test.tsx if none exists. It renders SidebarProvider, Sidebar and
    SidebarInset expanded, then asserts the computed radius is 10px, the inset margin
    is 3px and the borders are 0. Collapsed, the container is off-screen.
  fails_today_because: The panes are square, flush and bordered.
  depends: [S01]
  status: DONE (2026-12-07, commit 1668e4f5b1)
  built:
    - "A data-layout=tiled switch on SidebarProvider, set in AppSidebarLayout, with --tile-gap 3px and --tile-radius 10px in index.css."
    - "Sidebar container and inner: 3 px from the window, 10 px round, no border. Collapsed off-canvas geometry is untouched."
    - "SidebarInset: 3 px margin, 10 px round. Transparent when it holds [data-tiles] children."
    - "Thread view (ChatView): the layout marks [data-tiles]; header and canvas form the chat tile; the right panel (PreviewPanelShell) and the terminal drawer are their own tiles, 3 px apart."
    - "Separator: a fade (gradient through --separator) instead of a 1 px border line."
  evidence:
    - "Red: with the implementation stashed, the new sidebar.browser.test.tsx it() failed: expected '0px' to be '10px'."
    - "Green: sidebar.browser.test.tsx 2 passed (radius 10px, borders 0, offsets and gap 3px)."
    - "Related browser tests in Chrome: AppSidebarLayout + Sidebar 30 passed; ChatView, ThreadTerminalDrawer, PreviewPanelShell 26 passed; ChatView + Sidebar 43 passed."
    - "Full browser suite in Chrome: 766 of 767 passed. The one failure, recordingCompositor (255,1,0 vs 255,0,0), fails identically with S03 removed; it is a full-Chrome colour difference, not S03."
    - "vp run check:changed: format, lint, knip, i18n, typecheck, React Compiler and 60 unit tests pass. Its browser step can't launch the default Chromium headless shell, so browser tests run through the Chrome config (see Execution protocol)."
    - "The real app on sample data shows the terminal and sidebar as rounded tiles. The gaps are hard to see because the ground and tiles share #0b0b0e, until S04 gives the ground its own colour."

- id: S04
  title: Slightly translucent ground on web and desktop
  files:
    - apps/web/src/index.css (ground gradient, pane alpha tied to --glass-opacity)
    - apps/desktop/src/window/DesktopWindow.ts
    - apps/desktop/src/window/windowSurface.ts and .test.ts (new, small and pure)
  subtasks:
    - Panes use the background at the Glass opacity setting (the existing slider), over a soft gradient ground.
    - "macOS desktop: transparent window with vibrancy 'under-window', so the desktop shows faintly."
    - "Windows: backgroundMaterial 'acrylic'. Linux: opaque. Both are below the line for visual checks."
    - prefers-reduced-transparency, or Glass opacity at 100 percent, gives solid panes.
    - Phone widths are opaque, as in the atlas.
  test: >
    apps/desktop/src/window/windowSurface.test.ts, "window surface per platform".
    windowSurfaceOptions("darwin") has transparent and vibrancy, "win32" has acrylic,
    and "linux" has an opaque backgroundColor.
  fails_today_because: windowSurfaceOptions doesn't exist, and the window is opaque on every platform.
  acceptance_boundary: Proves the options. It doesn't prove how Windows or Linux look (below the line).
  depends: [S03]
  status: DONE (2026-12-08, commit 550ea3c79c)
  built:
    - "windowSurface.ts: macOS gets vibrancy under-window over #00000000; Windows gets acrylic; Linux stays opaque (#070709 dark, #ffffff light). Only the main window; splash and pop-ups keep their opaque colour on theme changes."
    - "index.html boot marks html[data-window-surface=material] when the desktop bridge is present on Mac or Windows."
    - "A material: Tailwind variant (md and up, prefers-reduced-transparency: no-preference, material window, tiled layout). Sidebar, chat canvas and preview tiles paint at 88%; the chat header's 88% rule sits beside its unlayered theme rule."
    - "Gaps show --tile-ground: hollow (terminal background, #070709) under Understory, the chrome colour otherwise; transparent on a material window."
  deviations_from_plan:
    - "No transparent: true. Electron documents lost resizing and shadow for transparent windows; vibrancy over a transparent background colour gives the effect without changing window behaviour."
    - "Tiles are a fixed 88%, per the book, not tied to the Glass opacity slider (its default of 80% would go below the book's floor). Reduced transparency gives solid tiles."
    - "The ground in a browser is solid hollow, per the book, not the atlas preview's coloured gradient."
    - "Terminal and composer stay opaque so their text sits on a solid surface."
  evidence:
    - "Red: windowSurface.test.ts failed: Cannot find module './windowSurface.ts'."
    - "Green: windowSurface.test.ts 1 passed; DesktopWindow tests 19 passed alongside it."
    - "Browser, web mode at 1280x800: gaps measured hollow oklch(0.1297), tiles opaque."
    - "Browser, material emulated (attribute set, striped stand-in behind the page): sidebar, header and canvas measured at alpha 0.88; stripes visible through tiles and gaps; terminal and composer opaque. At 700 px wide, html and body are solid."
    - "vp run check:changed: format, lint, knip, i18n, typecheck, React Compiler and 61 unit tests pass; browser step can't launch the default headless shell."
    - "Affected browser tests in Chrome (9 files): 62 passed."
  not_proved_here: "Real vibrancy in the Electron app was not launched (avoids system dialogs); Windows acrylic and Linux are below the line."

- id: S05
  title: The book's icon set, swapped in for Lucide
  files:
    - packages/shared/src/understoryIcons.ts and .test.ts (new; plain data from icons.js and the 97-name map)
    - apps/web/src/understory/lucide.ts (new shim)
    - apps/web/vite.config.ts (exact-match alias ^lucide-react$)
    - apps/web/src/index.css (.lucide stroke-width 1.5)
  subtasks:
    - Move the icon shapes from docs/design-book/icons.js into shared data, unchanged, with no redrawing.
    - Build the 97 mapped icons with lucide's createLucideIcon, keeping the lucide-<name> class.
    - Point the alias at the shim, which re-exports the rest of lucide-react, so TypeScript types are unchanged.
    - Draw all remaining Lucide icons at a 1.5 line weight.
  test: >
    apps/web/src/understory/lucide.test.ts, "lucide-react serves the Understory icons".
    SquarePen, imported from "lucide-react", renders the book's path data for its
    mapped icon. A shared check asserts that every icons.js shape equals the shared data.
  fails_today_because: lucide-react resolves to the stock package.
  depends: [S01]
  status: DONE (2026-12-08, commit 25ee1f9cc5)
  built:
    - "packages/shared/src/understoryIcons.ts: the 70 book shapes the map uses, parsed unchanged from icons.js into icon nodes, and UNDERSTORY_LUCIDE_REPLACEMENTS (95 Lucide components, keyed by display name). Woodland building icons are left out."
    - "apps/web/src/understory/lucide.ts: re-exports stock lucide-react, then overrides all 351 export aliases of the 95 mapped icons with createLucideIcon over the book's nodes, using each stock icon's own name so lucide-* classes are identical."
    - "apps/web/vite.config.ts: exact-match alias ^lucide-react$ to the shim; the shim reaches the stock package by file path (typed by lucide-stock.d.ts). All 373 importers are in apps/web and unchanged."
    - "index.css: the existing default-stroke rule now gives 1.5 instead of 1.75; explicit stroke-* utilities still win."
  deviations_from_plan:
    - "97 map entries collapse to 95 components (maximize2 and maximize-2, trash2 and trash-2 are the same icon)."
    - "Only mapped shapes move to shared data, not all of icons.js, keeping the bundle small and the Woodland houses out."
    - "The 1.5 line reuses the existing base-layer rule rather than a new .lucide rule, so call sites that set a stroke on purpose keep it."
  evidence:
    - "Red: lucide.test.ts failed: expected the stock SquarePen markup to contain the book's plus path M12 5V19M5 12H19."
    - "Green: lucide.test.ts 1 passed (SquarePen through lucide-react draws the book's plus; every stock alias of a mapped icon is replaced and keeps its classes). understoryIcons.test.ts 1 passed (every shared shape equals icons.js)."
    - "vp run check:changed: format, lint, knip, i18n, typecheck, React Compiler and 63 unit tests pass; browser step can't launch the default headless shell."
    - "Full browser suite in Chrome: 765 of 767. recordingCompositor is the known full-Chrome colour case; BrowserDocumentFrame 'opens the next revision' fails identically with S05 removed and with the S03 web files, so it is environmental."
    - "Real app, thread view: 31 distinct icons on screen; all book-mapped ones draw from the set at 1.5; an enlarged sheet showed clean shapes. ChevronDown's rightward turn comes from its call site's -rotate-90; the eyes are two dots, as drawn."
  durable_source: "The map now lives in understoryIcons.ts. The shim's export list was generated once from the installed lucide-react 0.564; lucide.test.ts fails if an upgrade adds an alias the shim misses."

- id: S06
  title: Icons replace button labels, with the words in tooltips
  files:
    - apps/web/src/components/ui/tooltip.tsx (default delay 600 ms)
    - apps/web/src/components/ui/button.tsx (icon-only pattern needs aria-label and a tooltip)
    - composer controls, workspace top bar, sidebar utility row, right-panel tabs
  subtasks:
    - "Composer: attach, model, effort, plan and voice become icons only; the model name moves to the tooltip."
    - "Top bar and right-panel tabs: icons only."
    - Keep the words in Settings, the command palette, menus and dialog actions, as the book says.
    - Every icon-only control has an accessible name and a tooltip, reusing translated labels.
    - New copy goes through i18n:generate and i18n:check.
  test: >
    A new it() in ComposerModelEffort.browser.test.tsx. The model picker button has
    no visible text, its accessible name is the model name, and hovering shows a
    tooltip with that name.
  fails_today_because: The button shows the model name as its label.
  depends: [S05]
  status: DONE (2026-12-08, commits e23f271cf4 and 12b9c9a959)
  inventory: "In the running app, the only composer control still spelling out a word was the model picker (its name, e.g. 'GPT-6-Astra' or the Replay model 'Multi turn'). Attach, voice, send, the top bar and the sidebar utility row were already icons. Tooltips already open after 600 ms (shared tooltip and Base UI default), so tooltip.tsx needed no change."
  built:
    - "ProviderModelPicker: inside the composer (isComposerOwned) the trigger drops the name text and is wrapped in SharedTooltipTrigger, showing name, detail and shortcut. The accessible name is unchanged; pickers outside the composer keep their label. No new copy."
  kept_words_per_book: "The row under the composer (workspace, branch, permissions) shows names and states; the details panel rows and the 'Open a surface' list work as menus; thread and project names in the top bar are names."
  decided_by_drew:
    - "Effort shows as bars by default (yes, 2026-12-08). ClientSettingsSchema effortDisplay now decodes to 'bars'; the Appearance option for the word stays. Client settings are saved whole, so installs that already saved settings keep their stored 'label' until changed in Settings > Appearance; no migration, because a stored default cannot be told from a deliberate choice."
    - "Right-panel tabs keep their titles. Icon-only was built for Diff, Files and Linked items, then reverted: a tab's icon is also its close button, so with the word hidden a click on the tab would close it. Dropped from this stage."
  evidence:
    - "Red: the new it() in ComposerModelEffort.browser.test.tsx failed: expected 'Original' to be '' (the button showed the model name). Re-confirmed red with the final assertions by stashing the change."
    - "Green: ComposerModelEffort.browser.test.tsx 2 passed (no visible text, accessible name 'Original', hover shows 'Original' in a tooltip popup)."
    - "vp run check:changed: format, lint, knip, i18n, typecheck, React Compiler and 63 unit tests pass; browser step can't launch the default headless shell."
    - "Composer, picker and ChatView browser tests in Chrome (15 files): 81 passed."
    - "Effort default: contracts tests 135 passed; settings and composer browser tests in Chrome (40 files) 148 passed; check:changed passes except the headless-shell launch. Real app with bars: provider icon and bars only, tooltip 'GPT-6-Astra · Medium · Standard'."
    - "Real app: thread composer shows the provider icon, tooltip 'Multi turn · ⌥⌘M'; new-thread composer shows icon + effort word, tooltip 'GPT-6-Astra · Medium · Standard · ⌥⌘M'; at 820 px wide the composer still fits cleanly."

- id: S07
  title: Calm motion
  files:
    - apps/web/src/index.css
    - ui/spinner, ui/skeleton, ThreadStatusIndicators.tsx, ConnectionStatusDot.tsx, TimelineWorkGroupRows.tsx and the preview cursor and chrome rows
  subtasks:
    - "Spinner: the smoke icon in a slow fade. It never spins."
    - "Skeleton: a still block with no shimmer."
    - "Status pulse, ping and tool shine: replaced by brightness."
    - "Refresh: turns once when pressed."
    - "Waiting (approval or question): one slow breath, three cycles, then still (D2)."
    - Menus, dialogs and toasts fade in over 140 ms in place, with no slide.
  test: >
    apps/web/src/understoryLook.test.ts, "calm motion". index.css has no infinite
    animation, and no file in apps/web/src uses animate-spin, animate-ping or
    animate-pulse.
  fails_today_because: index.css declares infinite animations (skeleton, status pulse and ping, tool shine, activity focus), and two files use animate-spin.
  depends: [S01]
  status: DONE (2026-12-08, commit f90e9fb293)
  d2: "Taken as signed off with 'Start S07': the breath runs three 4 s cycles, then holds at full brightness."
  built:
    - "index.css: skeleton, status pulse and ping, tool shine, activity sweep and visible-animate-spin are gone. New one-off tokens: animate-breathe (4 s x 3, ends at full opacity), animate-settle (600 ms fade in), animate-turn-once (600 ms)."
    - "Spinner: the book's smoke icon (S05 maps LoaderCircle to it) settles in once and never spins. RefreshIcon turns once when refreshing starts. Skeletons and ghost loaders are still blocks."
    - "Working rows: the moving shine became a still full-ink overlay (ActivityOverlay); the active tool label is full ink. lib/visibleAnimation.ts, which only paused the loops offscreen, is removed with its refs."
    - "Status: ThreadStatusPill.pulse became breathe; it is true only for Pending Approval and Awaiting Input. The sidebar row's Approval and Input chip breathes too. Working, connection, terminal and recording dots are still; the agent cursor's click ripple plays once."
    - "Popover, menu, tooltip, preview card and dialog fade in place over 140 ms (no scale-98). Toasts fade in place over 600 ms; the slide in and the timed slide out are gone. A swipe still follows the finger, since that is behaviour."
  not_here: "Mobile's own ConnectionStatusDot pulse is mobile UI and belongs to S11."
  evidence:
    - "Red: understoryLook 'calm motion' listed six infinite lines in index.css (skeleton, status-pulse, status-ping, live-tool-shine, live-activity-focus, its counter)."
    - "Green: understoryLook and Sidebar.logic tests 36 passed; related unit tests 19 files, 223 passed."
    - "Browser tests in Chrome: 54 related files, 296 passed; sidebar files after the chip change, 17 files, 112 passed."
    - "vp run check:changed: all steps pass except the browser step's headless-shell launch."
    - "Real app (Replay showcase, approval pending): document.getAnimations() showed only breathe x3; opacity samples 0.66, 0.89, 1.00, then no animations and the Input chip at opacity 1. Keyframes in the page: breathe, settle, turn-once only. Tooltip: transition opacity 0.14 s, scale none."

- id: S08
  title: Colour only where it is the content
  files:
    - Components using hue Tailwind classes (status chips, badges, alerts, banners, PR and issue state, provider status)
  subtasks:
    - Status is shown by brightness and one icon, not hue.
    - Badges become mono text on a round lift capsule.
    - Alerts and banners become one still line with the thorn or dust, with no coloured panel.
    - Ember appears only on a destructive confirm.
    - "Kept, as content: diff added and removed, syntax, theme editor swatches, find matches (lilac)."
  test: >
    apps/web/src/understoryLook.test.ts, "no hue classes outside content". It scans
    apps/web/src/components for text-, bg-, border- or ring- with a named hue
    (blue, emerald, green, amber and so on), against an explicit allowlist of
    content files.
  fails_today_because: Nine component files use numbered hue classes today.
  depends: [S01]
  status: DONE (2026-12-08, commits 0a20771a2f and 629ebac2dd)
  built:
    - "index.css: tone tokens (positive, caution, negative, progress, plan, request, terminal) with today's hues in light and other dark themes; html.dark[data-theme-id=understory], placed after the theme mapping, sets them to inks: bone for caution, plan and request (waiting on you), ink for progress, terminal and negative, mid for positive."
    - "Under Understory the semantic info, success, guest, warning and error tokens are inks too, and the warning and error surfaces are lift, so alerts and badges have no coloured panel. --destructive keeps the palette's ember, so ember shows only on destructive actions."
    - "Eight component files moved from named hues to tone classes: Sidebar.logic, ThreadStatusIndicators, SidebarThreadRow, ChatMarkdown callouts, PR presentation, icons and dialog, ThreadAutomationsPanel."
  kept_as_content: "Workflow lane colours (WorkflowRunFeed) and telemetry chart series (ResourceTelemetryDiagnostics), named in the test's allowlist; diff, syntax and search colours were never hue classes in components."
  light_mode_note: "Hues kept (D1). Shades are unified to 600 light and 300 dark: status dots move from 500 to 600 in light mode, and note callouts from blue to sky."
  decided_by_drew:
    - "Stop is bone (yes, 2026-12-08). A --stop token defaults to --destructive, so light mode and other themes keep the red stop; Understory sets it to bone with canvas ink. Real app: Understory stop bg oklab(0.939 ...) / 0.9 with a dark square; light mode bg red oklab(0.637 0.214 0.101) / 0.9 with white. Composer browser tests in Chrome: 7 files, 29 passed."
  left_open:
    - "The blue band behind the sidebar brand and send button is the dev and nightly build marker (SidebarStageBackdrop), not shown in releases; left as is."
  evidence:
    - "Red: 'no hue classes outside content' listed ChatMarkdown, PullRequestThreadDialog, Sidebar.logic, ThreadStatusIndicators, ThreadAutomationsPanel, pullRequestIcons, pullRequestPresentation and SidebarThreadRow."
    - "Green: understoryLook and Sidebar.logic 37 passed. check:changed passes except the browser step's headless-shell launch."
    - "Browser tests in Chrome, 59 related files: 306 passed, 1 failed in BrowserDocumentFrame, which fails the same way with the change stashed (flaky in full Chrome, no colour involved)."
    - "Real app, Understory dark: Input and Approval chips at bone oklch(0.939 0.007 97), 'Waiting for approval' at ink, --destructive ember. Light mode: Approval amber oklch(0.555 0.163 49), Input indigo-600, as before."

- id: S09
  title: Chrome details
  files:
    [
      SidebarChrome.tsx,
      ChatComposer and ComposerSurface (send),
      ui/switch,
      ui/checkbox,
      ui/radio-group,
      ui/input,
      ui/scroll-area,
    ]
  subtasks:
    - "Sidebar head: the spider mark and the serif name. The Understory theme sets sidebarArtwork to false, and the artwork stays for other themes."
    - "Project monograms and favicons: greyscale until hovered or selected."
    - "Send: a bone circle that becomes stop while working, as today."
    - "Switch, checkbox and radio: lift wells with no outline; chosen is bone, and on and off are clearly different."
    - "Inputs: lift fill, 10 px radius, focus ring for the keyboard only. Scrollbars: a 6 px round thumb."
  test: >
    A new it() in a SidebarChrome browser test. The head renders the mark image and
    "Understory" in the serif, and there's no [data-stage-art] element under the
    default dark theme.
  fails_today_because: The default theme shows the blueprint stage art in a sans head.
  depends: [S02, S05]
  status: DONE (2026-12-08, commit e896993503)
  built:
    - "Head: the mark was already the spider (S01 asset); the name is now font-prose. Understory is the standard dark theme, not a palette definition, so useEnvironmentIdentificationMode treats standard dark as a palette theme without artwork: dev and nightly builds show the stage pill instead of the blueprint or night-sky art, in the head and behind send. Other palette themes keep their sidebarArtwork flag."
    - "Send: a --send token (defaults to the message action colours) is bone with canvas ink under Understory; stop was made bone in S08."
    - "Understory-only CSS: switches bone with a canvas thumb when on, lift with a dim thumb when off; checkboxes and radios lift wells with no outline, bone when chosen; input controls lift, no border, 10 px radius."
    - "Project icons: ProjectFavicon wraps its icon in a display:contents span with data-project-icon; under Understory the icon is greyscale until its sidebar row, link or button is hovered, or its row is current, selected or highlighted."
  already_matching: "Scrollbars were already a 6 px round thumb (scroll-area), so no change."
  not_done: "Keyboard-only focus rings on text inputs: browsers match :focus-visible on click for text fields, so this needs input-modality tracking; left as is."
  evidence:
    - "Red: new SidebarChrome.browser.test.tsx failed on the name font ('SF Mono' ...); with only the theme change removed it failed on the stage art (expected SVGSVGElement to be null)."
    - "Green: 1 passed. Related browser tests in Chrome 30 files, 203 passed; hook unit tests 59 passed; check:changed passes except the browser step's headless-shell launch."
    - "Real app, Understory dark: head shows spider, serif 'Understory' and a 'Dev' pill, no band; send is a bone circle; Settings switches on oklch(0.939 ...) with thumb oklch(0.151 ...), off lift with a mid thumb; input control 10px, transparent border; project icons grayscale(1) except the hovered row and the current thread row."

- id: S10
  title: Content surfaces
  files:
    [
      packages/shared/src/themePalettes.ts (syntax),
      ThreadTerminalDrawer.tsx,
      MarkdownCodeBlock and MarkdownTable,
      MermaidDiagram,
      diffs,
    ]
  subtasks:
    - "Syntax: bone keywords, moss strings, lilac numbers, serif italic comments."
    - Code blocks and tables become shade wells with a 10 px radius; table rows get rounded ends and no rules.
    - Diff added and removed backgrounds are moss and ember at 9 percent; files are rounded wells.
    - The terminal sits on the hollow ground, with ANSI colours pulled toward the palette and a bone cursor that doesn't blink.
    - Mermaid is drawn in bone lines.
  test: >
    packages/shared/src/themePalettes.test.ts, "Understory syntax". The default dark
    syntax gives a keyword the bone colour, a string moss, a number lilac and a
    comment italic.
  fails_today_because: The default theme has no Understory syntax.
  depends: [S01, S02]
  status: DONE
  commit: b29c378b5a
  built:
    - "Syntax: UNDERSTORY_DARK_SYNTAX in shared themePalettes (ink text, bone keywords/booleans/tags/headings, moss strings, lilac numbers/constants, mid punctuation, dim italic comments, moss/ember diff marks), applied on the standard dark path in themePalette.ts, so chat code, diffs and file previews all take it."
    - "Code blocks: transparent border, 10px radius on the existing shade code background."
    - "Tables: separate borders, no rules, header in mid at weight 500, odd body rows shade wells with 10px rounded ends and 12px inner padding."
    - "Diffs: --diff-addition/deletion moss and ember unless the reader chose blue/orange; diffs-container radius 10px; the shadow CSS's dark row mix became var(--diff-row-ground, 70%) and Understory sets 91% (a 9% tint). Word-level emphasis keeps its default strength."
    - "Terminal: UNDERSTORY_TERMINAL_PALETTE in shared terminalOutput (rise, ember, moss, lilac, ink, bone and quieted siblings), used by the terminal drawer and the command output panel under Understory dark; background and bone cursor were already in the palette. The Ghostty default cursor blink is now 0 for every theme, as calm motion (S07) is; DECSCUSR and DEC mode 12 still set blink."
    - "Mermaid (pele): line, border and accent bone; surfaces lift and lift 2."
  not_done: "Serif comments: ThemeSyntax carries colour, weight and style, not family, and a serif inside monospace code would break column alignment; comments are dim italic in the monospace."
  evidence:
    - "Red: 'Understory syntax' failed with Cannot read properties of undefined (reading 'keyword'). Green: shared themePalettes and terminalOutput 17 passed."
    - "Related unit tests 75 passed; Chrome browser tests (ChatMarkdown, DiffPanel, ThreadTerminalDrawer, ghostty renderer, MarkdownCodeBlock, MarkdownCopy, FilePreviewPanel, markdown-clipboard) 80 passed; check:changed passes except the browser step's headless-shell launch."
    - "Real app, Understory dark, showcase replay: code block shade, 10px, no border; numbers rgb(181,163,224), comment rgb(125,123,120) italic, punctuation mid; table rows shade wells with 10px ends and no rules; diff panel files 10px with faint moss and ember rows; pele variables resolve to bone. Light mode keeps 8px blocks, ruled tables, emerald diff and its own syntax colours."
    - "Terminal not checked live: opening the drawer's shell raised a macOS pop-up, so that check stopped there; the palette swap and blink default are covered by typecheck and the terminal tests above."

- id: S11
  title: Mobile, React Native and Nitro
  files:
    [
      apps/mobile/src (theme use,
      markdown prose,
      CompactBrandTitle,
      sheets),
      apps/mobile-nitro/src (template icon images),
    ]
  subtasks:
    - Both clients pick up the S01 palette through the shared mobile default theme.
    - Agent prose uses the serif (Iowan on iOS, serif on Android); the interface stays system.
    - App-drawn icons use the shared icon data through react-native-svg; Nitro gets template images built from it. SF Symbols stay (D6).
    - Sheets have 20 px top corners; CompactBrandTitle shows the mark and the serif name.
    - Check on the iOS Simulator; Android is below the line.
  test: >
    apps/mobile unit test, "Understory on mobile". The default mobile theme resolves
    to the Understory ground and ink, and the markdown prose style uses the serif
    family.
  fails_today_because: The mobile default is the T3 palette with sans prose.
  depends: [S01, S02, S05]
  status: DONE
  commit: 1f9ceb0cb4
  built:
    - "packages/shared/src/understoryMobile.ts (new): proseFontFamily (Iowan Old Style on iOS, serif on Android) and UNDERSTORY_APP_SYMBOLS, mobile's self-drawn glyph names paired with book shapes as web pairs their Lucide icons (file.diff diff, arrow.triangle.pull merge, arrow.triangle.branch and arrow.branch twig, git.commit commit, git.issue mushroom, robot spiderling)."
    - "Palette: both clients already drew the S01 palette through the generated mobile theme; the test pins it. Nitro's native tab bar hard-coded the old #346bf1 accent; its dark tint is now bone (light keeps #1b4ed8, D1)."
    - "Prose: apps/mobile ThreadFeed's agent markdown and Nitro's markdownStyle (all but the user bubble) use the serif for body, headings and strong; user messages and the interface stay system; code stays mono."
    - "Icons: apps/mobile UnderstoryGlyph draws a book shape with react-native-svg at a 1.5 line; iOS AppSymbol uses it for the mapped names, before Tabler. Nitro's app-icons script writes those names as book-shape template SVGs (understory-*.svg). SF Symbols stay (D6)."
    - "Sheets: SHEET_CORNER_RADIUS = 20 in native/sheet-surface.ts, used by sheetRoute (both platforms), Sheet and PaneSheet (iOS and Android) and the two Android sheets that set their own radius."
    - "CompactBrandTitle: the name is set in the serif at normal weight beside the existing mark."
  not_done:
    - "Android: below the line; its AppSymbol draws everything from Tabler and is unchanged."
    - "Nitro's home title is its own native header and stays sans; Nitro's sheets (T3UIKit presentSheet) keep the system radius."
    - "Out of S11's list, seen on the Simulator: code-block syntax colours on both clients are not the book's (S10 was web), and the 'Input' chip and project badges keep hue (S08 was web). Nitro's Clerk sign-in theme still names #346bf1."
  evidence:
    - 'Red: understoryMobile.test.ts failed, ''"./understoryMobile" is not exported'' from @t3tools/shared. Green: 1 passed.'
    - "apps/mobile unit (understoryMobile, mobileTheme, dependency-graph, reactCompilerCoverage) 1236 passed; apps/mobile react project 51 files, 127 passed; apps/mobile-nitro 55 files, 225 passed; typecheck clean for mobile, Nitro and shared; check:changed passes except its browser step's headless-shell launch."
    - "Simulator (iPhone 18 Pro, iOS 27, dark), Nitro paired to the isolated backend: home and thread list on the Understory ground in bone ink; a showcase thread sets the agent's text, headings and table in Iowan with mono code and a system-font user bubble; the message action row draws the book's twig at a 1.5 line. After a native rebuild the chosen tab is bone, not #346bf1."
    - "apps/mobile dev client (CocoaPods 1.17 installed with Drew's OK, built by hand with the UnderstoryDev scheme; Xcode 27.0 needed a temporary, reverted local edit to expo-dev-launcher's iOS 27.1 guard), paired on the same Simulator: home in dark Understory with the brand name in the serif; a showcase thread sets agent text, headings and table in Iowan with mono code and a system user bubble; the action row and the Git menu draw the book's twig; the Git sheet opens with rounded top corners on the Understory ground."
    - "Follow-up fix (Drew's OK): the rebrand (18c5a5ee0e) renamed the prebuilt iOS project UnderstoryDev, but mobile:install still named T3CodeDev; scripts/mobile-native-client.ts and scripts/scenarios/t3-mobile.ts now name UnderstoryDev. Proof: vp run mobile:install ios built and installed UnderstoryDev.app (status compatible, source build, 692s), with the same temporary expo-dev-launcher edit for Xcode 27.0, restored after. On Xcode 27.1 that edit is not needed."

- id: S12
  title: Whole-app proof
  files: [scripts/scenarios/understory-look.e2e.ts (new), docs/design-book (status only)]
  subtasks:
    - Write a web scenario against the real app with Replay data. It checks the ground colour, 10 px tiles with 3 px gaps, serif prose, a bone send button, no running infinite animation, and an icon-only composer with tooltips.
    - Run vp run scenarios:prove with the base at 5f72dbd1a3, so it fails on base and passes on head.
    - Re-shoot the atlas from the real app, with no skin, and compare it with the skin previews.
    - Do a desktop (Electron) pass on macOS, then vp run check:changed and the i18n check.
    - Update the design book's status line; say nothing else in the docs about implementation.
  test: scripts/scenarios/understory-look.e2e.ts, proved with scenarios:prove (exit 0).
  fails_today_because: None of the look is in the real app yet.
  acceptance_boundary: Proves web and macOS desktop. Windows, Linux and Android are below the line.
  depends: [S01, S02, S03, S04, S05, S06, S07, S08, S09, S10, S11]
  status: DONE (2026-12-08, 36af8eeeea).
  built:
    - "scripts/scenarios/understory-look.e2e.ts: a showcase replay thread in dark mode at 1440x900. Measures the body ground (chrome #09090c, seen through the gaps), the sidebar tile's 10px radius and 3px inset, the 3px gap to the main tile, the Iowan prose stack, the bone send button (#ecebe6), zero running infinite animations, an empty-text model picker whose tooltip shows the model name."
    - "docs/design-book/index.html: one status line under the title. Nothing else in the docs."
  desktop_pass: "Built the normal Mac app (vp run dist:desktop:dmg:arm64 -> release/Understory-0.1.14-arm64.dmg) and launched it from the scratchpad with HOME and T3CODE_HOME pointed at throwaway folders, auto-update off, so the installed app's data was not used. Drew watched it run on the test data, judged it OK, and quit it."
  evidence:
    - "scenarios:prove --base 5f72dbd1a3 exited 0: 'Proven: the scenario fails on base 5f72dbd1a3 and passes on head f12876e093.' Base failed on the ground, expected rgb(9, 9, 12), got a transparent body; the base capture shows sans prose, a blue send, the 'Showcase' label, blueprint sidebar art and no tiles. The temporary base checkout was removed."
    - "Final file rerun on head after removing a debug line: 1 passed."
    - "Atlas re-shot from the real app with no skin (54 screens, kept in the scratchpad because the Tools screen lists local MCP paths) and compared side by side with the skin previews: they match. Differences are deliberate (model picker is an icon, S06; switches that are on read in bone) or from the data (extra Replay threads in the sidebar; the preview's faint green tile edge is absent)."
    - "Desktop without launching: apps/desktop window tests 7 files, 40 passed."
    - "vp run check:changed: unused patches, format, lint, knip, i18n, typecheck, 45 test files and React Compiler all pass. vp run i18n:check: catalogs match."
```

## Surfaces checklist (AGENTS.md)

- **Entry points:** chat view (S03, S06, S09, S10), Settings (S03, S08, S09),
  command palette (S06, which keeps its words), keybindings (unchanged).
- **Clients:** web (all stages), desktop (S01, S04, S12), mobile React Native
  and Nitro (S11).
- **Providers, agents, contracts, connection modes:** not touched. This is a
  look change only.
- **Reverse states:** the other themes, light mode, Glass opacity at 100
  percent and the font override all still work.
- **Languages:** tooltips reuse existing translated labels. Any new copy goes
  through `vp run i18n:generate`.
- **Docs:** the design book's status line only.
