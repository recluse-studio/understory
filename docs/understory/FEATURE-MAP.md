# Understory feature map

A guided tour of everything Understory does and where it lives, written for the
agent who will make it lighter, faster and more focused **without removing a
capability**. Read it in order the first time. Each stage builds on the one
before it, and each ends with the files to open next.

- **Branch and date:** `understory`, 8 December 2026, after the 12-stage
  Understory look (commits `f4acb08922` to `36af8eeeea`).
- **How this was made:** four read-only surveys of the source plus line counts
  from `git ls-files`. Every path here was seen in the tree. Line counts exclude
  tests unless they say otherwise.
- **What this is not:** a plan. It records what exists and where the weight
  sits. Stage 12 lists leads, not decisions. Any cut needs Drew's sign-off,
  and the standing rule is that the product keeps every capability.
- **Authorities above this file:** `AGENTS.md` (repo rules, "hit every
  surface"), `docs/internals/*` (the reasons behind the architecture), then the
  code. When this map and the code disagree, the code wins; fix the map.

## Contents

1. [The shape of the repository](#stage-1-the-shape-of-the-repository)
2. [The spine: one command, one event, many clients](#stage-2-the-spine)
3. [The server: what it can do](#stage-3-the-server)
4. [Providers, forges and other integrations](#stage-4-providers-forges-and-integrations)
5. [The shared client runtime](#stage-5-the-shared-client-runtime)
6. [The web app](#stage-6-the-web-app)
7. [The desktop app](#stage-7-the-desktop-app)
8. [The mobile app (React Native)](#stage-8-the-mobile-app-react-native)
9. [The Nitro mobile trial](#stage-9-the-nitro-mobile-trial)
10. [Infrastructure and tooling](#stage-10-infrastructure-and-tooling)
11. [Non-functional features](#stage-11-non-functional-features)
12. [Where the weight is](#stage-12-where-the-weight-is)
13. [Checkpoint for the next agent](#checkpoint-for-the-next-agent)

---

## Stage 1. The shape of the repository

Understory is a fork of T3 Code: a server that drives coding agents, and four
clients that watch and steer it. About 1.6 million lines of source sit in a
pnpm workspace run through `vp` (Vite+).

| Area                           | Path                                                   | Source files | Lines | Test files |
| ------------------------------ | ------------------------------------------------------ | -----------: | ----: | ---------: |
| Server                         | `apps/server`                                          |        1,131 |  398k |        548 |
| Web app                        | `apps/web`                                             |        1,600 |  404k |        578 |
| Mobile (React Native)          | `apps/mobile`                                          |        1,319 |  211k |        278 |
| Mobile (Nitro trial)           | `apps/mobile-nitro`                                    |          573 |  143k |         55 |
| Desktop (Electron)             | `apps/desktop`                                         |          190 |   52k |        118 |
| Client runtime                 | `packages/client-runtime`                              |          320 |   93k |        197 |
| Codex app-server client        | `packages/effect-codex-app-server`                     |           12 |   61k |          5 |
| Shared helpers                 | `packages/shared`                                      |          192 |   42k |        127 |
| Wire contracts                 | `packages/contracts`                                   |           88 |   36k |         24 |
| ACP client                     | `packages/effect-acp`                                  |           13 |   26k |          4 |
| Provider adapters              | `packages/provider-*` (9)                              |          162 |   84k |         99 |
| Source-control hosts           | `packages/source-control-*` (11)                       |          139 |   58k |         81 |
| Issue trackers                 | `packages/issue-tracker-*` (2)                         |           11 |    9k |          3 |
| SSH, Tailscale, secrets, audio | `packages/{ssh,tailscale,secret-provider-*,audio-cpp}` |           17 |    6k |          8 |
| Scripts                        | `scripts`                                              |          107 |   38k |         34 |
| Evals                          | `evals`                                                |           29 |   11k |          7 |
| Marketing and docs sites       | `apps/marketing`, `apps/docs`                          |           27 |    2k |          2 |

The large generated parts (`effect-codex-app-server` and `effect-acp` each
carry a `_generated` folder) are protocol schemas, not hand-written logic.

Outside `apps` and `packages`: `infra/relay` (the T3 Connect relay worker),
`infra/task-cache` (remote build cache), `native/` (Rust and Swift helpers:
apple-speech, browser-secret, hyprland and KDE snap-shot, libghostty-vt,
resource-monitor), `oxlint-plugin-t3code` (house lint rules), `evals/`,
`patches/`, `packaging/aur`, `skills/t3-workflows`, `docs/`.

**Open next:** `AGENTS.md`, `docs/internals/00_glossary.md`,
`docs/internals/01_architecture.md`.

---

## Stage 2. The spine

Everything in Understory runs along one path. Learn this once and every feature
below is a variation on it.

1. **A client sends a command.** It calls `orchestration.dispatchCommand`
   through `packages/client-runtime/src/operations/commands.ts`. Sends queue in
   `packages/client-runtime/src/state/threadOutbox.ts` and retry with backoff
   (capped at 16 s). Each command has a `commandId`; reconnecting never replays
   a mutation by itself.
2. **The Orchestrator decides.** `apps/server/src/orchestration-v2/Orchestrator.ts`
   (19k lines) takes one command at a time and decides its events with no I/O.
3. **The EventSink commits.** `EventSink.ts` writes events, projections,
   command receipts and outbox effects in one SQLite transaction. An
   acknowledgement means "the intent is saved", not "the work is done".
4. **The EffectWorker acts.** `EffectWorker.ts` and `EffectOutbox.ts` run side
   effects (start a provider turn, run git, open a terminal) after commit and
   feed the results back as new commands.
5. **Clients subscribe.** 34 streaming RPCs push state back. The main two:
   `orchestration.subscribeShell` (the sidebar-level summary of every thread,
   partial by design, resumed by cursor) and `subscribeThread` (one thread's
   detail, shared by every mounted view of it). Live command output skips the
   event store and streams through `CommandOutputHub`.

**The contract.** Every RPC is declared once in
`packages/contracts/src/rpc.ts` (`WS_METHODS`, 274 definitions, 34 of them
streams) and `packages/contracts/src/orchestrationV2.ts` (command, event and
projection schemas). The server handles them in `apps/server/src/ws.ts`
(about 251 handlers). Clients call them through
`packages/client-runtime/src/rpc/`.

**Who may call what.** Every RPC declares a scope, checked by the server in
`apps/server/src/auth/RpcAuthorization.ts`. Clients mirror the guarded scopes
in `packages/contracts/src/clientRpcPermissions.ts`
(`CLIENT_GUARDED_RPC_SCOPES`) and gate UI through the atoms in
`packages/client-runtime/src/state/commandPermissions.ts`. The server stays
authoritative.

**Four ways in, one way through.** The web UI, MCP tools, scheduled tasks and
workflows, and the `t3` CLI all reach the same Effect services. A capability a
user can trigger is a service method, not handler code.

**Open next:** `docs/internals/02_effect-services.md`,
`docs/internals/09_connection-runtime.md`, `packages/contracts/src/rpc.ts`.

---

## Stage 3. The server

`apps/server` is a Node process built from Effect layers. It starts at
`src/bin.ts` (a launcher that is aware of single-executable builds), which
loads `src/binMain.ts` (fast paths such as `--version`) and then
`src/binCli.ts`. The `t3`, `serve` and `start` commands compose the server in
`src/server.ts`. Paths in this stage are under `apps/server/src/`.

### 3.1 Threads, turns and orchestration — `orchestration-v2/` (128k lines)

| Feature                | What it does                                                         | Where                                                                                                                                                                                                                                    |
| ---------------------- | -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Command and event core | Decide, commit, act (Stage 2)                                        | `Orchestrator.ts`, `EventSink.ts`, `EffectWorker.ts`, `EffectOutbox.ts`                                                                                                                                                                  |
| Stores                 | Events, projections, receipts, projects                              | `EventStore.ts`, `ProjectionStore.ts` (12k), `CommandReceiptStore.ts`, `ProjectStore.ts`, `ProjectionMaintenance.ts`                                                                                                                     |
| Thread lifecycle       | Launch, manage, fork, import, delete, search, settle, retitle        | `ThreadLaunchService`, `ThreadManagementService`, `ThreadForkService`, `ThreadImportService`, `ThreadDeletion`, `ThreadSearch`, `messageSearchIndex`, `ThreadSettlementService`, `ThreadTitleRegenerationService`, `ThreadMessageIntake` |
| Runs and turns         | Start, steer, queue, finish turns; approvals and questions           | `RunExecutionService`, `RunFinalizationService`, `ProviderTurnStartService`, `ProviderTurnControlService`, `QueuedRunOrder`, `DispatchModeLimit`, `RuntimeRequestService`                                                                |
| Provider sessions      | Keep agent processes alive, switch and resume them                   | `ProviderSessionManager` (4.2k), `ProviderEventIngestor`, `ProviderSwitchService`, `ProviderContinuationService`, `ProviderRuntimeRecoveryService`, `UsageLimitRecoveryWorker`                                                           |
| Context                | Hand context to a new thread; idle compaction (beta, Claude)         | `ContextHandoffService`, `ContextHandoffDelivery`, `IdleCompactionService`                                                                                                                                                               |
| Checkpoints            | Capture, diff and roll back a turn's file changes as hidden git refs | `CheckpointCaptureService`, `CheckpointRollbackService`, `CheckpointRestoreSafetyService`; `../checkpointing/`; `../vcs/gitRefs.ts`                                                                                                      |
| Pull-request reactors  | Keep a thread's PR in sync                                           | `PullRequestSyncReactor`, `PullRequestWatchReactor`                                                                                                                                                                                      |
| Streams to clients     | Shell and thread streams, history paging, live budgets               | `ThreadStream`, `ShellStream`, `ShellChangeLog`, `WireProjection`, `threadHistoryPaging`, `LiveStreamBudget`, `ThreadLiveEventCoalescer`                                                                                                 |
| Live command output    | Streams output outside the event store                               | `CommandOutputHub`                                                                                                                                                                                                                       |
| Provider adapters      | Turn each agent's protocol into Understory events                    | `Adapters/` (35k): `ClaudeAdapterV2.ts` (17k), `CodexAdapterV2.ts` (10k), `AntigravityAdapterV2.ts`                                                                                                                                      |
| Recovery after restart | Continue or note interrupted work                                    | `RestartContinuation.ts`, `RestartBackgroundNote.ts`                                                                                                                                                                                     |
| Test kit               | Builders for orchestration tests                                     | `testkit/` (15k)                                                                                                                                                                                                                         |

### 3.2 Everything else the server does

| Feature                     | What it does                                                                                                           | Where                                                                                                                                                                                                                                                        |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Provider plumbing           | Driver registry, auth, credentials, install and update of agent CLIs, model manifest, usage limits                     | `provider/` (36k): `builtInDrivers.ts`, `ProviderInstanceRegistry*.ts`, `Drivers/`, `ProviderAuthService`, `ProviderCredentialStore`, `ProviderInstallationGate`, `VendorCliInstallation`, `model-manifest.json`, `*UsageLimits.ts`, `documentTextWorker.ts` |
| Text generation             | Titles, commit text, review guides, transcript clean-up                                                                | `textGeneration/`                                                                                                                                                                                                                                            |
| Usage and cost              | Usage, pricing, transcript scanning                                                                                    | `usage/` (`UsageService.ts` 2.4k)                                                                                                                                                                                                                            |
| Git and worktrees           | Git driver, status broadcast, worktree checkout and removal, workflows                                                 | `vcs/` (18k, `GitVcsDriverCore.ts` 10k), `git/` (`GitManager.ts` 4.9k)                                                                                                                                                                                       |
| Workspace                   | Task folders, file search index, write boundary, leases                                                                | `workspace/` (`TaskFolders.ts`, `WorkspaceFileSystem.ts`, `WorkspaceSearchIndex`)                                                                                                                                                                            |
| Source-control hosts        | Discover hosts, sign in, store secrets                                                                                 | `sourceControl/` + `packages/source-control-*`                                                                                                                                                                                                               |
| Pull requests               | List, review, guides, viewed files, watch                                                                              | `pullRequest/` (`PullRequestService.ts` 5k)                                                                                                                                                                                                                  |
| Issues                      | Linear and Jira                                                                                                        | `issue/`, `orchestration-v2/ThreadIssueService.ts`                                                                                                                                                                                                           |
| Projects                    | Add, clone, setup scripts, `t3.json`, favicons, import existing agent sessions                                         | `project/` (`AgentSessionScanner` 2.5k, `AgentSessionImporter`), `claudeHistoryWorker.ts`                                                                                                                                                                    |
| Terminal                    | PTY sessions and output protocol                                                                                       | `terminal/` (`Manager.ts` 4.8k, `NodePtyAdapter.ts`), `process/` (spawning)                                                                                                                                                                                  |
| MCP server                  | `/mcp` endpoint, gateway to upstream MCP servers, 17 toolkits, ACP stdio bridge, MCP apps                              | `mcp/` (22k): `McpHttpServer.ts`, `McpGateway*.ts`, `McpToolAccess.ts`, `OrchestratorMcpService.ts` (4.2k), `toolkits/`, `AcpMcpStdioBridge.ts`, `mcpApps/`                                                                                                  |
| Workflows                   | Durable multi-step runs (loaded only when enabled)                                                                     | `workflows/` (9.4k)                                                                                                                                                                                                                                          |
| Scheduled tasks             | Schedules and webhook triggers                                                                                         | `scheduledTasks/` (`ScheduledTaskService.ts` 2.9k), `scheduling/`                                                                                                                                                                                            |
| Auth and pairing            | Sessions, pairing grants, DPoP, per-RPC scopes, MCP OAuth                                                              | `auth/` (`EnvironmentAuth.ts`, `RpcAuthorization.ts`, `dpop.ts`, `McpOAuth`)                                                                                                                                                                                 |
| Guest links                 | Read-only share links with HMAC tokens                                                                                 | `guest/`                                                                                                                                                                                                                                                     |
| Peer links and handoff      | Link environments, move a thread between machines                                                                      | `peer/` (`PeerLinks`, `PeerThreadRelay`, `handoff/`)                                                                                                                                                                                                         |
| T3 Connect (cloud)          | Enrol the host, run the managed tunnel                                                                                 | `cloud/` (11k: `CloudLink.ts`, `ManagedEndpointRuntime.ts`, `HostEnrollment`), `relay/`                                                                                                                                                                      |
| Assets and attachments      | Uploads, signed asset URLs                                                                                             | `assets/`, `attachmentStore.ts`, `orchestration-v2/AttachmentClaims.ts`                                                                                                                                                                                      |
| Preview browser             | Headless Playwright browser, screencast, loopback tunnel, port scan                                                    | `preview/` (`ServerBrowser.ts` 4.2k), `mcp/PreviewAutomationBroker.ts`, `htmlRender/`                                                                                                                                                                        |
| Devices                     | iOS and Android simulators and devices over local, SSH, EAS and Simlock                                                | `device/` (9.4k)                                                                                                                                                                                                                                             |
| Speech                      | Speech-to-text and text-to-speech                                                                                      | `speech/` (7.6k)                                                                                                                                                                                                                                             |
| Settings and policy         | Server settings, keybindings, themes, secrets, machine-wide managed policy                                             | `serverSettings.ts`, `keybindings.ts`, `environmentTheme.ts`, `secrets/`, `policy/`                                                                                                                                                                          |
| CLI                         | `t3` and about 25 subcommands (pair, auth, project, thread, workflow, status, update, doctor, trace, triage, connect…) | `cli/` (11.5k), `binCli.ts`                                                                                                                                                                                                                                  |
| Updates and recovery        | Stable launcher, snapshot, trial start, rollback                                                                       | `serviceLauncher.ts`, `cloud/selfUpdate.ts`, `updateHandoff.ts`, `serverActivation.ts`, `desktopUpdate/`, `cli/doctor.ts`, `storageCleanup.ts`                                                                                                               |
| Telemetry and observability | Product analytics, OTLP traces, event-loop and heap monitors, resource telemetry                                       | `telemetry/`, `observability/`, `resourceTelemetry/`, `diagnostics/`                                                                                                                                                                                         |
| Smaller services            | Feedback, triage, review, milestones feed, power and keep-awake, socket heartbeat, server ownership                    | `feedback/`, `triage/`, `review/`, `milestones/`, `background/`, `socketHeartbeat.ts`, `serverOwnership.ts`                                                                                                                                                  |

**Transports:** `ws.ts` serves `GET /ws`. `server.ts` (`layerMakeRoutes`)
merges the HTTP routes: environment API (auth, MCP OAuth, peer, cloud,
orchestration snapshots, PRs, projects, speech, webhooks), assets and uploads,
OTLP proxy, guest pages, device hub, preview stream and tunnel, and `/mcp`.

**Open next:** `docs/internals/02_effect-services.md`,
`docs/internals/03_providers.md`, `docs/internals/04_environment-auth.md`,
`docs/internals/07_server-updates.md`.

---

## Stage 4. Providers, forges and integrations

Integrations are packages so the server and clients can share their
definitions. Adding or removing one should touch its package and a registry
entry, little else.

| Kind                  | Packages                                                                                                                                                             | Notes                                                                                                     |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| Provider base         | `provider-core`, `provider-testing`                                                                                                                                  | Adapter contract and test harness                                                                         |
| Built into the server | Codex, Claude Code, Antigravity                                                                                                                                      | Drivers in `apps/server/src/provider/Drivers/`, adapters in `orchestration-v2/Adapters/`                  |
| Provider packages     | `provider-cursor`, `provider-opencode`, `provider-pi`, `provider-muse`, `provider-kiro`, `provider-fx`, `provider-acp`, `provider-acp-registry`                      | `provider-acp-registry` runs any agent listed in the ACP registry; `provider-acp` is the shared ACP layer |
| Protocol clients      | `effect-acp`, `effect-codex-app-server`                                                                                                                              | Mostly generated schemas                                                                                  |
| Source-control hosts  | `source-control-core`, `-definitions`, `-github`, `-gitlab`, `-bitbucket`, `-azure-devops`, `-forgejo`, `-gitcafe`, `-cursor-origin`, `-tanstack-source`, `-testing` | GitHub is the largest (20k)                                                                               |
| Issue trackers        | `issue-tracker-linear`, `issue-tracker-jira`                                                                                                                         |                                                                                                           |
| Secrets               | `secret-provider-core`, `-definitions`, `-onepassword`                                                                                                               | 1Password lookup                                                                                          |
| Networking            | `ssh`, `tailscale`                                                                                                                                                   | SSH launches and tunnels a remote server; Tailscale only supplies an endpoint                             |
| Audio                 | `audio-cpp`                                                                                                                                                          | Native audio for server speech                                                                            |

**Every provider needs a decision** on any cross-cutting change (AGENTS.md,
"Hit every surface"). The developer-only `Replay (dev)` provider replays
recorded turns for free and drives scenarios and UI tests.

**Open next:** `docs/internals/03_providers.md`,
`apps/server/src/provider/builtInDrivers.ts`.

---

## Stage 5. The shared client runtime

`packages/client-runtime` is the brain every client shares: connection,
authorization, sync and domain state, built on Effect atoms. Web, mobile and
Nitro use most of it; desktop uses only connection, authorization,
environment, platform and RPC.

| Part                     | What it does                                                                                                                         | Where (`packages/client-runtime/src/`)                                                                                                                |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Connection supervisor    | The only owner of retries: 1 s base, 5 min cap, jitter; 15 s connect and probe timeouts; resume races a fresh socket against a probe | `connection/supervisor.ts` (2k), `registry.ts`, `routes.ts`, `wakeups.ts`, `diagnosis.ts`, `compatibility.ts`, `catalog.ts`                           |
| Routes                   | relay, loopback, LAN, tailnet, VPN, public, SSH                                                                                      | `connection/routes.ts`                                                                                                                                |
| RPC session              | WebSocket session, protocol, idle pings, HTTP snapshots                                                                              | `rpc/session.ts`, `client.ts`, `clientGroup.ts` (decode cache), `protocol.ts`, `http.ts`                                                              |
| Authorization            | Tokens, remote auth, DPoP                                                                                                            | `authorization/`, `relay/dpopProof.ts`                                                                                                                |
| T3 Connect               | Managed relay, cloud account, discovery                                                                                              | `relay/`                                                                                                                                              |
| Domain state (212 files) | Shell, threads, thread streams, outbox, permissions, sessions                                                                        | `state/` (`shell.ts`, `shellReducer.ts`, `threads.ts`, `threadStream.ts`, `threadOutbox.ts`, `commandPermissions.ts`, `boundedThreadSnapshotHttp.ts`) |
| Offline caches           | Encoded shell and thread caches                                                                                                      | `platform/orchestrationCache.ts`, `shellCacheEncoding.ts`, `threadCacheEncoding.ts`                                                                   |
| Feature logic            | Work log feed, devices, MCP apps, voice input, zip, PRs, issues, media                                                               | `work-log/`, `device/`, `mcpApps/`, `voice-input/`, `zip/`                                                                                            |

`packages/shared` holds cross-runtime helpers: socket framing
(`socketFrameParts.ts`), relay crypto and auth, telemetry ids, workers
(`KeyedCoalescingWorker.ts`, `DrainableWorker.ts`), markdown and tool-output
helpers, theme palettes (`themePalettes.ts`), the Understory icon set
(`understoryIcons.ts`) and mobile helpers (`understoryMobile.ts`).

**Open next:** `docs/internals/09_connection-runtime.md`,
`docs/internals/05_remote.md`, `docs/internals/06_t3-connect.md`.

---

## Stage 6. The web app

`apps/web` is React with Vite, TanStack Router (file routes in `src/routes/`,
48 files, code-split automatically), Effect atoms for server state and Zustand
for local UI state. It is served two ways: by `t3` locally and as the hosted
app. The desktop app wraps the same build. Paths below are under
`apps/web/src/`.

### 6.1 Chat — the main surface

| Feature                     | What it does                                                                                                           | Where                                                                                                                                                                                                     |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Chat view                   | Timeline, composer, header, banners, overlays, right panel                                                             | `components/ChatView.tsx` (4.7k), `ThreadRouteView.tsx`, `components/chat/ChatCanvas.tsx`, `ChatHeader.tsx`, `ChatBannerLane.tsx`                                                                         |
| Timeline                    | Virtualized rows, minimap, scroll anchoring, rewind, find in thread                                                    | `components/chat/MessagesTimeline.tsx`, `MessagesTimeline.logic.ts` (3.2k), `Timeline*Row*.tsx`, `TimelineMinimap.tsx`, `ThreadFindBar.tsx`                                                               |
| Composer                    | TipTap editor: mentions, slash commands, attachments, stash, history, held send, queued runs, multi-model send         | `components/chat/ChatComposer.tsx` (4.7k), `components/ComposerPromptEditorTiptap.tsx` (2.4k), `useComposerSend.ts`, `composerDraftStore.ts` (5k, the largest file)                                       |
| Composer controls           | Model and provider (icon with tooltip), effort bars, runtime mode, branch, environment, git actions, scripts, open-in  | `ProviderModelPicker.tsx`, `ModelPickerContent.tsx`, `TraitsPicker.tsx`, `ComposerModelEffort.tsx`, `ComposerControlsBar.tsx`, `components/BranchToolbar*.tsx`, `components/GitActionsControl.tsx` (2.3k) |
| Markdown                    | `@pierre/words` (WASM) to React; Mermaid via `pele`, KaTeX, tables, citations, galleries; serif prose under Understory | `markdown/wordsHast.ts`, `components/ChatMarkdown.tsx` (2.3k), `components/chat/Markdown*.tsx`, `MermaidDiagram.tsx`                                                                                      |
| Approvals, questions, plans | Pending approvals, user-input panels, plan cards, secret, feedback, handoff and sign-in cards                          | `TimelinePendingApprovalRow.tsx`, `ComposerPendingUserInputPanel.tsx`, `ProposedPlanCard.tsx`, `SecretRequestCard.tsx`, `McpSignInCard.tsx`                                                               |
| Tool output                 | Work log, command output, file reads and searches, MCP app frames                                                      | `WorkLog.tsx`, `CommandOutputPanel.tsx`, `ShellCommandBlock.tsx`, `FileToolResult.tsx`, `McpAppFrame.tsx`                                                                                                 |
| Thread details              | Handoff, relationships, automations, servers, subagents                                                                | `ThreadDetails*.tsx`, `ThreadHandoffDialog.tsx`, `ProviderSubagentBar.tsx`                                                                                                                                |
| Read aloud and citations    | Speak a reply; select and cite                                                                                         | `ReadAloudBar.tsx`, `AssistantCitation*.tsx`, `AssistantSelectionToolbar.tsx`                                                                                                                             |

### 6.2 Around the chat

| Feature                      | What it does                                                                                                                                                                                                                                                                                                              | Where                                                                                                                                                           |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sidebar                      | Projects, threads, drag and drop, saved views, update pills                                                                                                                                                                                                                                                               | `components/Sidebar.tsx` (4k), `components/sidebar/` (`SidebarThreadRow.tsx` 2.4k), `SavedViewsMenu.tsx`                                                        |
| Settle and snooze            | Put threads away and bring them back                                                                                                                                                                                                                                                                                      | `Sidebar.snooze.ts`, `CustomSnoozeDialog.tsx`, `settleAndAdvance.ts`, `state/olderSettledShelf.ts`                                                              |
| Right panel                  | Tabs for diff, files, file, preview, device, terminal, PR(s), issue, thread, linked thread, workflow run                                                                                                                                                                                                                  | `rightPanelStore.ts`, `components/RightPanelTabs.tsx`, `components/chat/RightPanelSurfaceContent.tsx` (lazy-loads surfaces)                                     |
| Diff                         | `@pierre/diffs` in a worker pool, comments, file tree                                                                                                                                                                                                                                                                     | `components/DiffPanel.tsx` (2.1k), `DiffWorkerPoolProvider.tsx`, `components/diffs/`, `lib/diffRendering.ts`                                                    |
| Terminal                     | Ghostty WASM on canvas                                                                                                                                                                                                                                                                                                    | `components/ThreadTerminalDrawer.tsx` (2.1k), `terminal/ghostty/` (`surface.ts` 2.4k, `vendor/ghostty-vt.wasm` 774 KB)                                          |
| Files                        | Tree, editor, viewers for PDF, Office, EPUB, notebooks, fonts, audio, images, SQLite, large text                                                                                                                                                                                                                          | `components/files/` (141 files, mostly workers and lazy viewers)                                                                                                |
| Browser preview              | Webview, device toolbar, annotations, recording, mini-player                                                                                                                                                                                                                                                              | `components/preview/` (47), `browser/` (45)                                                                                                                     |
| Side chat and linked threads | A second thread beside the first                                                                                                                                                                                                                                                                                          | `components/chat/SideThreadPane.tsx`, `LinkedThreadPane.tsx`                                                                                                    |
| Device                       | Stream and control a phone or simulator                                                                                                                                                                                                                                                                                   | `components/device/` (34)                                                                                                                                       |
| Command palette              | Projects, threads, settings, themes, actions                                                                                                                                                                                                                                                                              | `components/CommandPalette.tsx` (3.6k)                                                                                                                          |
| Keybindings                  | Dispatcher, layouts, route shortcuts                                                                                                                                                                                                                                                                                      | `keybindings.ts`, `shortcuts/`                                                                                                                                  |
| Settings                     | 28 pages in a modal: about, access, appearance, archived, beta, browser, chat, connections, devices, diagnostics, diffs, general, integrations, keybindings, labs, maintenance, open-source licenses, projects, providers, scheduled tasks, secrets, snap-shot, source control, storage, threads, tools, voice, worktrees | `routes/_chat.settings.*.tsx`, `components/settings/` (264 files, 77k lines, the largest folder)                                                                |
| Issues                       | List, detail, filters, saved views                                                                                                                                                                                                                                                                                        | `routes/_chat.issues.tsx`, `components/issue/`                                                                                                                  |
| Pull requests                | List, detail (summary, guide, timeline, code), stacks, reviews                                                                                                                                                                                                                                                            | `routes/_chat.pull-requests.tsx`, `components/pullRequest/` (124 files, 28k)                                                                                    |
| Usage                        | Usage by provider, charts, limits                                                                                                                                                                                                                                                                                         | `components/usage/`                                                                                                                                             |
| Workflows                    | Inbox, run feed, editor                                                                                                                                                                                                                                                                                                   | `components/workflows/`                                                                                                                                         |
| Pairing and onboarding       | Pair, connect, connect-agent, approve-agent, guest, welcome                                                                                                                                                                                                                                                               | `routes/pair.tsx` and siblings, `components/onboarding/` (`WelcomePage.tsx` 2.2k), `components/auth/`, `components/cloud/`, `cloud/`, `hostedPairing.ts`        |
| Themes                       | Palettes, custom and VS Code themes, Understory as the default dark theme                                                                                                                                                                                                                                                 | `themePalette.ts`, `themeCss.ts`, `openVsxThemes.ts`, `vscodeThemeImport.ts`, `index.css` (Understory blocks scoped to `html.dark[data-theme-id="understory"]`) |
| Icons                        | `lucide-react` aliased to the Understory set                                                                                                                                                                                                                                                                              | `understory/lucide.ts`, `packages/shared/src/understoryIcons.ts`                                                                                                |
| Voice                        | Dictation, Apple speech, read-aloud with math                                                                                                                                                                                                                                                                             | `speech/` (28), `components/chat/VoiceInput*.tsx`                                                                                                               |
| Snap-shot                    | Desktop screenshot into the composer                                                                                                                                                                                                                                                                                      | `components/desktop/SnapShotCoordinator.tsx`, `lib/snapShot*.ts`                                                                                                |
| Notifications                | OS notifications, badge, background announcements                                                                                                                                                                                                                                                                         | `ThreadNotificationCoordinator.tsx`, `BackgroundThreadAnnouncer.tsx`                                                                                            |
| Smaller pieces               | MCP apps, prompt links, content search, toasts, update actions, star prompt, dev replay, quit hold, swipe navigation, worktrees                                                                                                                                                                                           | `components/mcp/`, `components/promptLinks/`, `components/search/`, `GitHubStarPrompt.tsx`, `DevReplayHost.tsx`, `QuitHoldOverlay.tsx`                          |

**Open next:** `docs/internals/10_web-ui.md`, `apps/web/src/routes/`,
`apps/web/src/components/ChatView.tsx`.

---

## Stage 7. The desktop app

`apps/desktop` is Electron 44, shipped as "Understory (Beta)". It wraps the web
build in a window and runs the server as a child process, so a desktop install
is also a host that phones and browsers can connect to. Paths below are under
`apps/desktop/src/`.

| Feature            | What it does                                                                                                      | Where                                                                                                                                                        |
| ------------------ | ----------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Boot               | V8 compile cache, then every feature layer composed at start                                                      | `boot.ts`, `main.ts`                                                                                                                                         |
| Window             | Sandboxed renderer with context isolation; webviews forced into a sandboxed preload; translucent surface on macOS | `window/DesktopWindow.ts` (1.3k), `window/windowSurface.ts`, `window/DesktopApplicationMenu.ts`, `window/QuitHold.ts`                                        |
| Bridge             | `window.desktopBridge` and 18 IPC method groups                                                                   | `preload.ts`, `ipc/`, `ipc/methods/`                                                                                                                         |
| Backend            | Spawns `apps/server/dist/bin.mjs`, pools extra instances, recovers crashes, exposes on LAN or Tailscale           | `backend/DesktopBackendManager.ts` (1.4k), `DesktopBackendPool.ts`, `DesktopBackendRecovery*.ts`, `DesktopServerExposure.ts`, `tailscaleEndpointProvider.ts` |
| WSL and SSH        | Run the server in WSL or on a remote machine                                                                      | `wsl/`, `ssh/`                                                                                                                                               |
| Updates            | Stable and nightly channels, managed policy, remote-triggered updates                                             | `updates/DesktopUpdates.ts` (1.6k)                                                                                                                           |
| Links and CLI      | Protocol scheme, activation, CLI shim                                                                             | `electron/ElectronProtocol.ts`, `app/DesktopAppActivation*.ts`, `app/DesktopCliShim.ts`                                                                      |
| Sign-in            | Clerk for T3 Connect                                                                                              | `app/DesktopClerk.ts`                                                                                                                                        |
| Saved environments | Connection catalog encrypted with the OS keychain                                                                 | `app/DesktopConnectionCatalogStore.ts`, `settings/DesktopSavedEnvironments.ts`, `electron/ElectronSafeStorage.ts`, `linuxSecretStorage.ts`                   |
| Snap-shot          | Screen and region capture on macOS and four Linux desktops, global shortcut                                       | `snapShot/` (41 files), `apps/desktop/gnome-extension/`                                                                                                      |
| Browser preview    | Webview manager, element picking, CDP relay, passkeys, recording, cookie import from other browsers               | `preview/` (65 files, `Manager.ts` 4.4k, `PickPreload.ts` 2k)                                                                                                |
| Other              | macOS permissions, Apple speech, login-shell environment, startup recovery page, legacy storage migration         | `permissions/`, `speech/`, `shell/`, `app/DesktopStartupRecovery.ts`                                                                                         |

**Open next:** `apps/desktop/src/main.ts`, `docs/internals/05_remote.md`.

---

## Stage 8. The mobile app (React Native)

`apps/mobile` is Expo SDK 58 with React Native 0.88 and the React Compiler. It
connects to any Understory server and covers almost the whole product in
about 110 routes. Paths below are under `apps/mobile/`.

| Feature                     | What it does                                                                                                                                         | Where                                                                                                                                            |
| --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Entry and links             | Schemes `t3code://`, `-dev`, `-preview`, hosted links, launch intents                                                                                | `src/App.tsx`, `src/Stack.tsx` (routes)                                                                                                          |
| Layout                      | Native split columns on iOS 26; JS columns on Android and older iPadOS                                                                               | `src/features/layout/`, `src/native/NativeWorkspaceColumns.ios.tsx`                                                                              |
| Thread feed                 | The thread view and work log                                                                                                                         | `src/features/threads/` (185 files; `ThreadFeed.tsx` 5.2k), `src/native/EnrichedMarkdownText.tsx`                                                |
| Composer                    | Native editor, drafts, send outbox                                                                                                                   | `src/features/threads/ThreadComposer.tsx`, `modules/t3-composer-editor`, `src/state/use-composer-drafts.ts`, `src/state/threadOutboxDelivery.ts` |
| Sheets                      | Route presets for sheets and modals (20pt corners under Understory)                                                                                  | `src/features/layout/route-options.ts`, `src/native/sheet-surface.ts`                                                                            |
| Widgets and Live Activities | Agent activity and subscription usage                                                                                                                | `src/widgets/`, `src/features/agent-awareness/`; the iOS target is generated into `ios/ExpoWidgetsTarget/` by prebuild                           |
| Share extension             | Share into Understory                                                                                                                                | `src/features/sharing/`; the iOS extension is generated into `ios/expo-sharing-extension/` by prebuild                                           |
| Pairing and connections     | Pair by link or QR, T3 Connect, device approval                                                                                                      | `src/features/connection/`, `src/connection/`, `src/features/cloud/`                                                                             |
| Other features              | PRs, settings, files, review, terminal, issues, browser, voice, usage, projects, read-aloud, workflows, devices, triage                              | `src/features/*`                                                                                                                                 |
| Native modules              | Composer editor, highlighter, controls, preview tunnel, review diff, source text, terminal (libghostty-vt), voice, WebSocket, widgets, notifications | `modules/t3-*`                                                                                                                                   |
| Icons and type              | Book glyphs for app-drawn icons; Iowan for agent prose                                                                                               | `src/components/ui/UnderstoryGlyph.tsx`, `src/components/ui/AppSymbol.tsx`, `packages/shared/src/understoryMobile.ts`                            |

**Build:** `vp run mobile:install ios|android` installs a dev client cached by
native fingerprint (`scripts/mobile-native-client.ts`). `apps/mobile/ios/` and
`android/` are generated by `expo prebuild` and not checked in; prebuild
needs CocoaPods on macOS.

**Open next:** `docs/internals/11_mobile-layout.md`,
`docs/internals/12_mobile-navigation.md`,
`docs/internals/13_mobile-development.md`.

---

## Stage 9. The Nitro mobile trial

`apps/mobile-nitro` is a second mobile client on Margelo's Nitro UI instead of
React Native. It reuses `packages/client-runtime` unchanged and replaces only
the platform, connection and cloud layers (`src/platform`, `src/connection`,
`src/cloud`). It covers a narrower set: pairing, home and thread list, thread
view and composer, PRs and issues, usage, notifications, terminal, review,
files, browser and most settings.

| Part                  | Where (`apps/mobile-nitro/`)                                                                                                |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Routes and navigation | `src/routes.ts`, `src/navigation/`                                                                                          |
| Thread and home       | `src/features/thread/` (`Timeline.tsx`, `ThreadScreen.tsx`, `Composer.tsx`), `src/features/home/`                           |
| Cache                 | File cache in `src/connection/cache.ts` (no SQLite)                                                                         |
| Native modules        | `Modules/T3Platform`, `T3UIKit` (largest), `T3Clerk`, `T3Markdown`, `T3ReviewDiff`, `T3Highlights`, `T3Terminal`, `T3Voice` |
| Widgets and share     | `ios/ReactNitroWidgets/`, `ios/ReactNitroShare/`                                                                            |
| Icons                 | `src/ui/icons/` (generated by `scripts/app-icons.ts`)                                                                       |

Android in Nitro is mostly stubs. Installs with
`vp run mobile:install ios --app nitro`.

---

## Stage 10. Infrastructure and tooling

| Piece             | What it does                                                                                                                                                         | Where                                                                                  |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- |
| T3 Connect relay  | Cloudflare Worker: accounts, environment linking, managed tunnels, webhook forwarding, push notifications. Not in the data path: clients talk straight to the tunnel | `infra/relay`                                                                          |
| Task cache        | Remote build cache worker                                                                                                                                            | `infra/task-cache`                                                                     |
| Dev runner        | `vp run dev` and friends; single origin, Vite proxies `/api`, `/ws`, `/oauth`, `/.well-known`                                                                        | `scripts/dev-runner.ts`, `docs/operations/00_development.md`                           |
| Scenarios         | Real-app tests with the Replay provider; `scenarios:prove` shows fail-on-base and pass-on-head                                                                       | `scripts/scenarios/`, `scripts/prove-scenario.ts`                                      |
| Metrics           | Server, client, wire and mobile reports                                                                                                                              | `scripts/metrics/` (`report:server`, `report:client`, `report:wire`, `mobile:metrics`) |
| Mobile tooling    | Native client cache, audit, behaviour and e2e runs                                                                                                                   | `scripts/mobile-native-client.ts`, `scripts/mobile-*`                                  |
| Desktop packaging | DMG, zip, AppImage, NSIS                                                                                                                                             | `scripts/build-desktop-artifact.ts` (`dist:desktop:*`)                                 |
| Evals             | How models behave with Understory's model-facing text                                                                                                                | `evals/` (`evals/README.md`)                                                           |
| Lint rules        | House rules (no manual memo, no low-value comments, reasoned effects)                                                                                                | `oxlint-plugin-t3code`                                                                 |
| Checks            | `vp run check:changed` before a push; CI runs the full suite                                                                                                         | root `package.json`                                                                    |

---

## Stage 11. Non-functional features

These are the properties users never see listed but would notice losing.
Treat each as a feature with its own guardrail.

**Performance**

- **Wire budgets.** Thread payloads are bounded and enforced in
  `apps/server/integration/transferBudgetV2.integration.test.ts` and
  `wireTransferBenchmark.integration.test.ts`. Client efficiency is checked in
  `packages/client-runtime/src/state/wireEfficiency.test.ts`. Invariants: cold
  opens and history pages are bounded windows, snapshots carry no raw tool
  bodies, command output never goes through turn events, the shell syncs
  incrementally.
- **Socket framing.** Large messages split into 48 KiB parts with an
  acknowledgement window of up to 4 (`packages/shared/src/socketFrameParts.ts`).
  Terminal streams are byte-windowed at 64 KiB.
- **Decode cost.** Effect Schema decodes everything; `rpc/clientGroup.ts`
  caches the last 64 decoded thread shells because one decode costs tens of
  milliseconds on a mid-range phone.
- **Rendering.** React Compiler everywhere, with coverage tests that fail on a
  bailout; virtualized lists (`@legendapp/list`); diff, file-preview and
  markdown work in workers or WASM; 34 lazy-loaded surfaces on web.
- **Motion.** No animation that repaints forever (AGENTS.md). Under Understory
  the only breath runs three slow cycles and stops. The new scenario checks
  that no infinite animation is running.
- **Reports:** `docs/internals/16_performance-regressions.md`.

**Reliability**

- One owner of retries (the connection supervisor), with silent-socket checks,
  wakeups and route upgrades.
- Crash recovery: provider effects from a lost process are retired, not
  replayed; restart continuation waits for activation; recoveries per turn are
  capped.
- Updates: the service launcher snapshots the database, trial-starts the new
  version and rolls back on failure.
- Persistence: SQLite at `<base>/userdata/statev2.sqlite` with about 150
  migrations (`apps/server/src/persistence/Migrations/`). Projections are the
  source of truth; the event log keeps a bounded replay window.

**Security**

- Per-RPC scopes, short-lived socket tickets, DPoP-bound tokens, MCP sessions
  confined to `/mcp`, guest tokens kept separate.
- Writes stay inside the workspace root (`WorkspaceFileSystem.ts`). Layout
  commands and push hooks need a person's approval.
- Desktop: sandboxed renderer and webviews; secrets in the OS keychain. Mobile:
  secure store (React Native) or Keychain module (Nitro).
- Managed policy stops the server if it cannot enforce the policy file.
- `SECURITY.md` is the reference.

**Remote and multi-device**

- Connection modes: local, LAN, Tailscale, SSH, T3 Connect tunnel. Each
  environment keeps its own cache and credentials; settings never fall back
  across environments. Devices are identified by a DPoP key.

**Observability and privacy**

- Spans on every RPC handler and service; OTLP export plus a local NDJSON
  trace (`t3 trace`). Product analytics are sent by the server only, with
  hashed ids (`packages/shared/src/telemetryId.ts`), and are off in dev and CI.

**Reach**

- i18n: 11 locales through `gt-react` (web) with committed catalogs
  (9.9 MB on web), lazy-loaded per locale; `vp run i18n:check`.
- Accessibility: live-region announcements for thread activity and turn
  details.
- Themes: built-in palettes, custom and VS Code themes; Understory is the
  default dark theme and light mode keeps the old colours.

**Testing**

- About 1,900 test files across the repo: unit, browser (Vitest in Chrome),
  integration (server budgets), scenarios (real app), mobile unit and React.
  The keep bar for new tests is in `docs/internals/15_testing.md`.

---

## Stage 12. Where the weight is

These are observations for the next agent to investigate, ranked by likely
pay-off. None is a decision. Each lead names the capability it must keep.

1. **Two mobile clients.** `apps/mobile` (211k) and `apps/mobile-nitro`
   (143k) cover overlapping ground. 118 feature file names appear in both;
   about 15 are identical or nearly so (terminal helpers, `reviewModel.ts`,
   `reviewWordDiffs.ts`, `browserTabs.ts`, `commandPaletteItems.ts`,
   `zipTree.ts`, `connectDeviceApproval.ts`, `prompt-link-model.ts`) and
   several have drifted apart (`pairing.ts`, `pullRequestActions.ts`,
   `cloud/dpop.ts`). Native Swift is copied too (`T3ReviewDiffView.swift`
   now differs by 199 lines). _Keep:_ every mobile capability on both
   platforms. _First question:_ is Nitro the future or a trial to retire?
   That is Drew's call.
2. **Very large single files.** `Orchestrator.ts` 19k, `ClaudeAdapterV2.ts`
   17k, `ProjectionStore.ts` 12k, `CodexAdapterV2.ts` 10k,
   `GitVcsDriverCore.ts` 10k; on clients `ThreadFeed.tsx` 5.2k,
   `composerDraftStore.ts` 5k, `ChatComposer.tsx` 4.7k, `ChatView.tsx` 4.7k,
   `Sidebar.tsx` 4k. Splitting them is about focus and review cost, not
   bundle size. _Keep:_ behaviour identical; prove with existing tests.
3. **Web settings.** 264 files and 77k lines for 28 pages, the largest folder
   in the web app. _Keep:_ every setting reachable.
4. **Heavy viewers and libraries on web.** Office (`@betteroffice/*`), PDF
   (`pdfjs-dist`), EPUB, SQLite (`sql.js`), HEIC and TIFF, Mermaid with
   KaTeX and `speech-rule-engine`, TipTap (15 packages), Clerk, and 9.9 MB of
   locale catalogs. Most are already lazy or in workers; measure the initial
   bundle before changing anything. _Keep:_ every file type previews.
5. **Desktop starts everything at boot.** `main.ts` composes every layer,
   including preview (65 files), snap-shot (41) and browser-cookie import.
   Lazy layers could shorten start-up. _Keep:_ every desktop feature; measure
   with `vp run profile:startup`.
6. **Integration breadth.** Ten providers, eight source-control hosts, two
   issue trackers, devices over four host types. Each is cheap at rest if it
   stays behind its registry. Look for any that load eagerly.
7. **Measure first.** Use `report:server`, `report:client`, `report:wire`,
   `profile:startup` and `mobile:metrics` for a baseline before any change, and
   compare after. "Lighter and faster" needs numbers on both sides.

---

## Checkpoint for the next agent

- **Verified state (8 December 2026):** the 12-stage Understory look is done
  and committed locally on `understory` (`docs/design-book/IMPLEMENTATION.md`
  is the record). Nothing is pushed. The real-app proof is
  `scripts/scenarios/understory-look.e2e.ts`.
- **Standing rules from Drew:** look-only rebrand, never refeature; never
  remove a capability in this slimming work without his sign-off; a sentence
  ending in "?" is a question, not an instruction; no tests that raise macOS
  dialogs; commit locally with the noreply author; no pushes or PRs unless
  asked; no worktrees unless asked.
- **Repo rules to remember:** never kill processes by pattern; never touch
  `~/.t3/userdata`; never set `VITE_HTTP_URL` or `VITE_WS_URL`; run
  `vp run check:changed`, not repo-wide checks.
- **Next action:** agree with Drew which lead in Stage 12 to measure first,
  take a baseline with the metrics scripts, then write a staged plan in the
  same form as `docs/design-book/IMPLEMENTATION.md`.
