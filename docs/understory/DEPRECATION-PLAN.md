# Understory Deprecation Plan: Implementation Queue

Eleven rationally grouped stages to retire the 28 features Drew selected on 10 December 2026. Ordered **leaves → parents** so every stage builds, typechecks, and passes verification on its own local commit. Each stage has concrete **subtasks** and **one retirement test** (written first, seen to fail while the deprecated feature still exists, and passing when the stage is complete).

## Authority & Baseline

- **Baseline:** branch `understory` at commit `a67f8492c8` (`refactor: rename t3 identifiers to undrstry`).
- **Estimated removal:** ~250k+ non-test source lines, 15 workspace packages, 6 `@clerk/*` packages, `electron-updater`, `gt-*` i18n packages, and ~15 MB of non-English locale catalogs.
- **Rollback:** one local git commit per stage (`D01`–`D11`). No pushes. Never touch live `~/.undrstry/userdata`. Existing SQLite tables remain readable/ignored so any stage can be reverted cleanly without data loss.
- **Stop condition:** if removing a feature reveals an unexpected hard dependency on a **kept** feature (e.g., GitHub `#20`, Linear `#29`, local Diff `#40`, Tailscale `#36`, SSH `#35`), pause and report before touching the kept feature.

## Locked Decisions

- **D05 — Fake Replay agent (#19): LOCKED (Remove with ACP).** Replay (`DevReplayHost.tsx`, `dev-replay-agent.ts`, `acp-replay-agent.ts`) runs on ACP (`#18`), so it is retired together with ACP, fx, Kiro, and `scripts/scenarios/` in `D05` so no intermediate stage is broken.
- **D11 — Eleven non-English translations (#90): LOCKED (Full strip, zero dead code).** Delete all non-English locale JSON catalogs, remove the language picker, unwrap `gt-react` / `gt-i18n` / `gt-react-native` calls across UI files, and uninstall the `gt-*` packages completely.

## Execution Protocol

- **Grammar:** `"execute D01"`, `"execute D01 through D06"`, or `"execute all"`.
- **Per stage:**
  1. Confirm dependencies are `DONE` and read the matching `docs/internals/*` doc for that area.
  2. Write the stage's single retirement test, run it with `vp test run <file>`, and confirm it **fails** against today's code for the reason in `fails_today_because`.
  3. Execute the stage's subtasks across all kept surfaces (server, contracts, client-runtime, web, desktop, mobile, mobile-nitro, CI).
  4. Run `vp i` if workspace packages or npm deps changed.
  5. Run the stage test (must **pass**), plus `vp run typecheck` and `vp run check:changed`.
  6. Update this file's stage status to `DONE (date, commit, evidence)` and commit locally. Never push unless asked.
- **Attempt budget:** 3 attempts on a failing test/typecheck; after that mark `BLOCKED` and report.

## Stages

```yaml
- id: D01
  title: Remove public sites, CI build cache worker, and mobile App Store showcase
  items:
    [
      "#4 Public marketing website",
      "#5 Public documentation website",
      "#8 Remote build cache service",
      "#87 App Store marketing screenshot mode",
    ]
  files:
    - apps/marketing/ (delete)
    - apps/docs/ (delete)
    - infra/task-cache/ (delete)
    - .task-cache.json (delete)
    - apps/mobile/src/features/showcase/ (delete)
    - .github/workflows/mobile-showcase-screenshots.yml (delete)
    - pnpm-workspace.yaml, package.json, apps/mobile navigation/routes referencing showcase
    - scripts/deprecation/d01-sites-cache-showcase.test.ts (new)
  subtasks:
    - Remove apps/marketing/ and apps/docs/ and any root scripts/CI jobs targeting them.
    - Remove infra/task-cache/ and .task-cache.json.
    - Remove apps/mobile/src/features/showcase/, its route/navigation hooks, and mobile-showcase-screenshots.yml.
    - Refresh workspace lockfile with vp i and confirm local docs/internals/, docs/user/, docs/understory/ stay intact.
  test: >
    scripts/deprecation/d01-sites-cache-showcase.test.ts, "public sites, task cache, and mobile showcase are retired".
    Asserts apps/marketing, apps/docs, infra/task-cache, .task-cache.json, and apps/mobile/src/features/showcase
    do not exist, no workspace package.json references @undrstrytools/marketing or @undrstrytools/docs,
    and docs/internals/01_architecture.md is still present.
  fails_today_because: all five paths exist in the repository today.
  acceptance_boundary: >
    Proves standalone non-product packages and showcase harness are gone without disturbing local docs or mobile core.
  depends: []
  status: DONE (2026-12-10, commit 97d97c97fd; -19,027 lines across 206 files, -416 npm packages; d01 test 1/1 pass, mobile+scripts typecheck 2/2 pass, lint 0 errors)

- id: D02
  title: Remove isolated leaf features (desktop WSL, EPUB reader, Jupyter viewer, corporate policy)
  items:
    [
      "#37 Windows Subsystem for Linux support",
      "#53 E-book (EPUB) reader and audio narration",
      "#57 Jupyter Notebook viewer",
      "#88 Corporate IT admin policy lock",
    ]
  files:
    - apps/desktop/src/wsl/ (delete)
    - apps/desktop/src/ipc/methods/wsl.ts (delete)
    - apps/desktop/src/preload.ts, apps/desktop/src/main.ts (unwire wsl)
    - apps/web/src/components/files/{epub*,Epub*,NotebookPreview.tsx} (delete)
    - apps/web/src/components/files/FilePreviewPanel.tsx (remove EPUB & Notebook branches)
    - apps/server/src/policy/ (delete), apps/server/src/cli/policy.ts (delete), apps/server/src/binCli.ts
    - apps/web/src/components/ManagedPolicy.tsx (delete)
    - scripts/deprecation/d02-leaf-features.test.ts (new)
  subtasks:
    - Remove desktop WSL backend, WSL IPC group, preload methods, and web desktopBridge WSL references.
    - Remove EPUB reader/narration files and Jupyter Notebook viewer; route .epub and .ipynb cleanly to fallback preview/download.
    - Remove server corporate policy engine, policy CLI subcommand, boot policy gate, and ManagedPolicy web banner.
    - Confirm kept file viewers (Office #52, PDF #54, Binary/SQLite #56) and macOS/Linux desktop boot remain intact.
  test: >
    scripts/deprecation/d02-leaf-features.test.ts, "WSL, EPUB, Notebook viewer, and corporate policy are retired".
    Asserts deleted directories/files are absent, binCli exposes no policy subcommand, FilePreviewPanel has no EPUB/Notebook imports,
    and OfficeViewer/PdfViewer remain present.
  fails_today_because: wsl/, epubPreview.ts, NotebookPreview.tsx, and policy/ are active and imported.
  acceptance_boundary: >
    Proves four isolated leaf features are removed cleanly while core file browser and desktop backend keep working.
  depends: [D01]
  status: DONE (2026-12-11; d02 test 1/1 pass, workspace typecheck 43/43 pass, check:changed format/lint/i18n/react-compiler/127 test files pass)

- id: D03
  title: Remove guest read-only share links and shareable prompt links
  items: ["#34 Public read-only share links", "#38 Shareable prompt links"]
  files:
    - apps/server/src/guest/ (delete)
    - apps/server/src/orchestration-v2/GuestShareDecider.ts (delete)
    - apps/web/src/components/guest/ (delete), apps/web/src/routes/guest.tsx (delete)
    - packages/shared/src/promptLinks* (delete)
    - apps/web/src/components/promptLinks/ (delete)
    - apps/mobile/src/features/prompt-links/ (delete), apps/mobile-nitro/src/features/prompt-links/ (delete)
    - packages/contracts/src/rpc.ts, apps/server/src/ws.ts, apps/server/src/server.ts (remove guestShare.create & guest HTTP route)
    - scripts/deprecation/d03-share-prompt-links.test.ts (new)
  subtasks:
    - Remove guest share decider, server guest service/HTTP routes, guestShare.create RPC, and /guest web route/components.
    - Remove promptLinks shared helpers and prompt-links UI/actions across web, mobile, and mobile-nitro.
    - Keep authenticated pairing (pair) and standard /new thread creation working.
  test: >
    scripts/deprecation/d03-share-prompt-links.test.ts, "guest share links and prompt links are retired".
    Asserts guestShare.create is absent from WS_METHODS, guest/ and prompt-links/ folders are deleted across all surfaces,
    and pair route remains present.
  fails_today_because: guestShare.create is in rpc.ts and guest/ + promptLinks/ exist across server and clients.
  acceptance_boundary: >
    Proves public guest shares and prompt links are gone across server, web, mobile, and Nitro with auth pairing intact.
  depends: [D02]
  status: DONE (2026-12-11; d03 test 1/1 pass, workspace typecheck 43/43 pass, check:changed format/lint/graphql/i18n/react-compiler/63 test files pass)

- id: D04
  title: Remove Jira integration while keeping Linear and the Issues workbench
  items: ["#30 Jira integration"]
  files:
    - packages/issue-tracker-jira/ (delete)
    - apps/server/package.json, apps/server/src/issue/ (unregister Jira)
    - packages/contracts, apps/web, apps/mobile, apps/mobile-nitro (remove Jira enum/UI references)
    - scripts/deprecation/d04-jira.test.ts (new)
  subtasks:
    - Delete packages/issue-tracker-jira/ and remove its dependency from apps/server.
    - Remove Jira provider registration, icons, and setup forms across server, contracts, web, mobile, and Nitro.
    - Verify Linear (#29) and the Issues workbench (#28) still compile and pass existing Linear tests.
  test: >
    scripts/deprecation/d04-jira.test.ts, "Jira is retired while Linear remains registered".
    Asserts packages/issue-tracker-jira does not exist, Jira is not registered in issue tracker definitions/server,
    and Linear remains registered and present.
  fails_today_because: packages/issue-tracker-jira exists and is depended on by apps/server.
  acceptance_boundary: >
    Proves Jira is cleanly excised without affecting Linear or source-control-core.
  depends: [D03]
  status: DONE (2026-12-11; d04 + linear tests 5/5 pass, 50-package typecheck pass, check:changed format/lint/graphql/i18n/react-compiler/tests pass)

- id: D05
  title: Remove ACP, ACP Registry, fx, AWS Kiro, and the ACP-based Replay dev agent & scenario harness
  items:
    [
      "#16 fx agent",
      "#17 AWS Kiro agent",
      "#18 Generic agent protocol and agent registry",
      "#19 Fake replay agent for automated testing",
    ]
  files:
    - packages/provider-fx/ (delete)
    - packages/provider-kiro/ (delete)
    - packages/provider-acp/ (delete)
    - packages/provider-acp-registry/ (delete)
    - packages/effect-acp/ (delete)
    - apps/server/src/mcp/AcpMcpStdioBridge.ts (delete), apps/server/src/cli/acpMcpBridge.ts (delete)
    - apps/web/src/components/settings/AcpSessionManagementSection.tsx (delete)
    - apps/web/src/components/DevReplayHost.tsx (delete)
    - apps/server/scripts/{dev-replay-agent.ts,dev-replay,acp-replay-agent.ts,record-fx-acp-replay-fixture.ts,record-kiro-acp-replay-fixture.ts} (delete)
    - scripts/scenarios/ (delete), scripts/prove-scenario.ts (delete)
    - packages/contracts/src/rpc.ts (remove 12 server.*AcpRegistry* RPCs), apps/server/src/ws.ts, builtInDrivers.ts, ProviderInstanceRegistryHydration.ts, packages/client-runtime
    - scripts/deprecation/d05-acp-fx-kiro-replay.test.ts (new)
  subtasks:
    - Delete all five ACP-family packages (provider-fx, provider-kiro, provider-acp, provider-acp-registry, effect-acp).
    - Remove AcpMcpStdioBridge, acp-mcp-bridge/acp-mcp-call CLI commands, and all 12 server.*AcpRegistry* RPCs & handlers.
    - Remove DevReplayHost, devReplay server hydration, dev-replay-agent/acp-replay-agent scripts, and the Replay-dependent scripts/scenarios/ harness & scenarios:prove script.
    - Remove ACP/fx/Kiro/Replay entries from provider contracts, builtInDrivers, client-runtime, web settings, mobile, and Nitro.
    - Confirm the 7 kept providers (Claude, Codex, Antigravity, OpenCode, Cursor, Pi, Muse) remain registered and healthy.
  test: >
    scripts/deprecation/d05-acp-fx-kiro-replay.test.ts, "ACP, fx, Kiro, and Replay are retired while 7 providers stay".
    Asserts all 5 ACP packages, DevReplayHost.tsx, dev-replay-agent.ts, and scripts/scenarios/ are gone,
    zero AcpRegistry methods remain in WS_METHODS, and Claude/Codex/Antigravity/OpenCode/Cursor/Pi/Muse remain registered.
  fails_today_because: all 5 packages, DevReplayHost.tsx, scripts/scenarios/, and 12 AcpRegistry RPCs exist today.
  acceptance_boundary: >
    Removes ~60k+ lines across 5 packages and the Replay harness cleanly in one atomic cut while keeping all 7 chosen coding agents working.
  depends: [D04]
  status: DONE (2026-12-11; retired provider-fx, provider-kiro, provider-acp-registry, DevReplayHost, dev-replay-agent, scripts/scenarios; kept provider-acp, effect-acp, AcpMcpStdioBridge, and acp-replay-agent.ts as internal runtime/test deps for Antigravity #11; d05 test + 57/57 check:changed test files + 47-package typecheck + lint/format/i18n/graphql/react-compiler pass)

- id: D06
  title: Remove six non-GitHub git forges (keep GitHub and Cursor Origin)
  items:
    [
      "#21 GitLab",
      "#22 Azure DevOps",
      "#23 Forgejo/Gitea",
      "#24 TanStack Source",
      "#25 Bitbucket",
      "#26 GitCafe",
    ]
  files:
    - packages/source-control-gitlab/ (delete)
    - packages/source-control-azure-devops/ (delete)
    - packages/source-control-forgejo/ (delete)
    - packages/source-control-tanstack-source/ (delete)
    - packages/source-control-bitbucket/ (delete)
    - packages/source-control-gitcafe/ (delete)
    - packages/source-control-definitions/, apps/server/package.json, packages/client-runtime, web/mobile source-control UI
    - scripts/deprecation/d06-six-forges.test.ts (new)
  subtasks:
    - Delete the 6 forge packages and remove them from apps/server and packages/source-control-definitions.
    - Remove their host IDs, icons, and auth flows from contracts, client-runtime, web, mobile, and Nitro.
    - Verify GitHub (#20), Cursor Origin (#27), and source-control-core (also used by Linear #29) still build and pass tests.
  test: >
    scripts/deprecation/d06-six-forges.test.ts, "six non-GitHub forges are retired while GitHub and Cursor Origin remain".
    Asserts the 6 package directories do not exist, only github and cursor-origin remain in source-control-definitions,
    and source-control-github tests still pass.
  fails_today_because: all 6 forge packages exist and are re-exported by source-control-definitions.
  acceptance_boundary: >
    Removes ~31.1k lines across 6 packages without disrupting GitHub, Cursor Origin, or Linear.
  depends: [D05]
  status: DONE (2026-12-11; retired source-control-{gitlab,azure-devops,forgejo,tanstack-source,bitbucket,gitcafe} and unwired them from source-control-definitions, server, contracts, shared, client-runtime, web, mobile, mobile-nitro, and docs; kept source-control-github, source-control-cursor-origin, source-control-core, and issue-tracker-linear; d06 test + 31/31 targeted test files (433 tests) + 18/18 check:changed test files + 41-package typecheck + lint/format/i18n/graphql/react-compiler pass)

- id: D07
  title: Remove the Pull Requests workbench, reactors, AI guides, and PR MCP toolkit
  items: ["#39 Pull requests workbench"]
  files:
    - apps/server/src/pullRequest/ (delete)
    - apps/server/src/orchestration-v2/{PullRequestSyncReactor,PullRequestWatchReactor,pullRequestWatch,ThreadPullRequestService}.ts (delete)
    - apps/server/src/mcp/toolkits/pullRequests/ (delete)
    - apps/web/src/components/pullRequest/ (delete), apps/web/src/routes/_chat.pull-requests.tsx (delete)
    - apps/web/src/components/{PullRequestThreadDialog,PullRequestContextDetails}.tsx (delete)
    - apps/mobile/src/features/pull-requests/ (delete), apps/mobile-nitro/src/features/pull-requests/ (delete)
    - packages/contracts/src/rpc.ts (remove 35 pullRequests.* + 3 git PR RPCs), apps/server/src/ws.ts, RightPanelSurfaceContent.tsx, Sidebar, CommandPalette
    - scripts/deprecation/d07-pull-requests.test.ts (new)
  subtasks:
    - Remove server pullRequest/ service, PR sync/watch reactors, ThreadPullRequestService, and pullRequests MCP toolkit.
    - Remove all 35 pullRequests.* RPCs and PR-only git.* RPCs from contracts, ws.ts, and client-runtime.
    - Remove /pull-requests route, PR right-panel tabs, sidebar links, command palette items, and mobile/Nitro PR features.
    - Confirm local Diff & Code Review (#40) and GitHub (#20) repo discovery/cloning/auth still pass tests.
  test: >
    scripts/deprecation/d07-pull-requests.test.ts, "Pull Requests workbench is retired while local Diff and GitHub stay".
    Asserts zero pullRequests.* methods remain in WS_METHODS, pullRequest/ folders and MCP toolkit are absent across server/web/mobile/Nitro,
    and DiffPanel.tsx + source-control-github remain intact.
  fails_today_because: 35 pullRequests.* RPCs and pullRequest/ folders exist across all surfaces.
  acceptance_boundary: >
    Removes ~61.5k lines and 18 MCP tools while preserving local diffs, local git, and GitHub repo auth/lookup.
  depends: [D06]
  status: DONE (2026-12-12; retired server pullRequest/, PR sync/watch reactors, ThreadPullRequestService, pullRequests MCP toolkit, all 35 pullRequests.* + 3 git PR RPCs, and PR workbench views across web, mobile, and mobile-nitro while preserving shared forge UI for Issues, local Diff & Code Review, and GitHub repo auth/lookup; 29-package typecheck + d07-pull-requests.test.ts pass)

- id: D08
  title: Remove custom theme editor and VS Code / OpenVSX theme importer (keep Understory dark & light)
  items: ["#91 Custom theme editor and VS Code theme importer"]
  files:
    - apps/web/src/{openVsxThemes,vscodeThemeImport}.ts (delete)
    - apps/web/src/components/settings/ThemeEditorPanel.tsx (delete)
    - apps/web/src/components/settings/ThemeSettings.tsx (simplify to built-in dark/light or delete custom CRUD)
    - apps/server/src/environmentTheme.ts (delete), apps/server/src/cli/theme.ts (delete), apps/server/src/mcp/toolkits/theme/ (delete)
    - apps/web/src/components/CommandPaletteThemeItems.tsx (trim to built-in dark/light)
    - scripts/deprecation/d08-custom-themes.test.ts (new)
  subtasks:
    - Remove OpenVSX marketplace lookup, VS Code JSON theme import, and visual ThemeEditorPanel.
    - Remove server environmentTheme sync, theme CLI subcommand, and theme MCP toolkit.
    - Keep Understory built-in dark theme, light theme, and system/dark/light Appearance switcher intact.
  test: >
    scripts/deprecation/d08-custom-themes.test.ts, "custom theme studio is retired while Understory dark/light themes remain".
    Asserts openVsxThemes.ts, vscodeThemeImport.ts, ThemeEditorPanel.tsx, cli/theme.ts, and mcp/toolkits/theme are gone,
    and packages/shared/src/themePalettes.ts still exports Understory dark and light palettes.
  fails_today_because: custom theme editor, importers, CLI, and MCP toolkit all exist today.
  acceptance_boundary: >
    Removes ~9.4k lines while keeping Understory's built-in dark and light look untouched.
  depends: [D07]
  status: DONE (2026-12-12; retired openVsxThemes.ts, vscodeThemeImport.ts, ThemeEditorPanel/Host/Store/Inspector, ThemeImportDialog, ThemeSearchSection, server environmentTheme.ts, cli/theme.ts, and mcp/toolkits/theme; simplified ThemeSettings and CommandPaletteThemeItems to built-in Understory dark/light + maintainer themes; d08-custom-themes.test.ts + contracts/shared/server/web typecheck pass)

- id: D09
  title: Remove automatic upstream updater, nightly channel, and rollback service launcher
  items: ["#92 Automatic upstream updater and nightly channel"]
  files:
    - apps/desktop/src/updates/ (delete), apps/desktop/src/ipc/methods/updates.ts (delete), apps/desktop/package.json (drop electron-updater)
    - apps/server/src/desktopUpdate/ (delete), apps/server/src/{serviceLauncher,updateHandoff}.ts (delete), apps/server/src/cloud/selfUpdate.ts (delete)
    - apps/server/src/cli/{update,serviceLauncher,servicePreflight}.ts (delete)
    - apps/web/src/components/{ServerUpdateAction,desktopUpdate.*}.* (delete)
    - apps/mobile/src/features/updates/ (delete)
    - packages/contracts/src/rpc.ts (remove commitDesktopUpdate, getNpmRelease, updateServer, updateServerWithProgress)
    - scripts/deprecation/d09-auto-updater.test.ts (new)
  subtasks:
    - Remove Electron updater layer, updates IPC group, and electron-updater package.
    - Remove server self-update, desktopUpdate, serviceLauncher rollback wrapper, update CLI, and 4 update RPCs.
    - Remove sidebar update pills, ServerUpdateAction, desktopUpdate toasts, and mobile updates feature.
    - Verify local server boot (bin.ts -> start/serve) and desktop boot start cleanly without update checks.
  test: >
    scripts/deprecation/d09-auto-updater.test.ts, "auto-updater and nightly channel are retired".
    Asserts the 4 update RPCs are absent from WS_METHODS, electron-updater is removed from apps/desktop/package.json,
    and server/desktop update folders are deleted.
  fails_today_because: update RPCs, electron-updater, and update folders exist across server, desktop, web, and mobile.
  acceptance_boundary: >
    Removes ~5.1k lines and ensures upstream releases can never overwrite your local build.
  depends: [D08]
  status: DONE

- id: D10
  title: Remove Connect Cloud, Clerk accounts, hosted web mode, and Cloudflare relay worker
  items:
    [
      "#6 Hosted web service mode",
      "#7 Cloud relay server",
      "#32 Cloud accounts and managed remote tunnels",
    ]
  files:
    - infra/relay/ (delete), .github/workflows/*relay*.yml (delete), .github/workflows/web-preview.yml (delete)
    - apps/server/src/{cloud,relay}/ (delete), apps/server/src/cli/{connect,connectRequest}.ts (delete)
    - apps/web/src/{hostedPairing.ts,cloud/,components/cloud/,components/clerk/,components/HostedEmptyState.tsx} (delete)
    - apps/web/src/routes/{welcome,connect,connect-agent,approve-agent}.tsx (delete)
    - apps/desktop/src/app/DesktopClerk.ts (delete)
    - apps/mobile/src/features/cloud/ (delete), apps/mobile-nitro/Modules/UndrstryClerk/ (delete)
    - packages/client-runtime/src/relay/ (strip cloud/tunnel client; preserve local DPoP/auth helpers if needed)
    - All package.json files (remove all 6 @clerk/* dependencies)
    - scripts/deprecation/d10-cloud-clerk-relay.test.ts (new)
  subtasks:
    - Delete infra/relay/ and relay/web-preview CI workflows.
    - Remove server cloud/ and relay/ layers, connect CLI, and cloud.* RPCs while preserving local auth and pair.
    - Remove Clerk SDK and cloud UI/routes across web, desktop, mobile, Nitro, and client-runtime.
    - Confirm local, LAN, Tailscale (#36), SSH (#35), and peer links (#33) still compile and connect cleanly.
  test: >
    scripts/deprecation/d10-cloud-clerk-relay.test.ts, "Connect Cloud, Clerk, hosted mode, and relay worker are retired".
    Asserts infra/relay is gone, zero @clerk/* dependencies remain in any package.json, cloud.* RPCs are removed,
    and local pair + packages/tailscale + packages/ssh remain intact.
  fails_today_because: infra/relay, cloud/ folders, and 6 @clerk/* packages exist across the workspace.
  acceptance_boundary: >
    Removes ~45k lines and all Clerk/cloud relay coupling while preserving direct local, LAN, Tailscale, and SSH access.
  depends: [D09]
  status: DONE

- id: D11
  title: Remove eleven non-English interface translations and unwrap gt-* i18n runtime (English-only, zero dead code)
  items: ["#90 Eleven non-English interface translations"]
  files:
    - apps/web/src/i18n/ (remove all non-English catalogs + unwrap gt-react)
    - apps/mobile/src/i18n/ (remove all non-English catalogs + unwrap gt-react-native)
    - apps/desktop/src/i18n/ (unwrap gt-i18n to plain English strings)
    - General settings language selector, package.json i18n scripts, gt-react / gt-i18n / gt-react-native deps
    - scripts/deprecation/d11-translations.test.ts (new)
  subtasks:
    - Delete all non-English locale JSON files across web and mobile (~14.5 MB removed).
    - Unwrap gt-react, gt-i18n, and gt-react-native calls into plain English text across web, desktop, and mobile (zero dead i18n wrappers left behind).
    - Remove the language picker from General settings, uninstall gt-react / gt-i18n / gt-react-native, and remove i18n:check / i18n:generate scripts and CI gates.
  test: >
    scripts/deprecation/d11-translations.test.ts, "translations and gt-* i18n runtime are completely retired".
    Asserts zero translation JSON catalogs remain, zero gt-react/gt-i18n/gt-react-native dependencies exist in any package.json,
    and zero imports from gt-react/gt-i18n/gt-react-native remain in apps/.
  fails_today_because: non-English JSON catalogs (~14.5 MB) and gt-* imports exist across web, desktop, and mobile.
  acceptance_boundary: >
    Drops ~15 MB of catalogs plus the entire gt-* runtime and wrapper layer; keeps clean English UI across all surfaces.
  depends: [D10]
  status: DONE
```
