# Understory Surgical Deprecation Map

A flat, deduplicated inventory of every individually cuttable surface, integration, workbench, viewer, and optional subsystem in Understory, built directly from the codebase on `understory` (8 December 2026).

Use this map to pick items by ID (for example: _"cut A-01, P-04..P-10, SC-02..SC-08, WB-07, SYS-01..SYS-04"_). Every row is one real capability—no catch-all "Other features" or "Smaller pieces" buckets.

## How to read this map

- **Total cuttable items:** **97** across 11 groups.
- **Weight:** Tracked non-test code lines (`L`) and file counts (`f`) measured via `git ls-files`. Notable binary/JSON asset footprints are listed in `MB`.
- **Cut rating:**
  - **Clean** — self-contained package, app, route, or optional module; low blast radius.
  - **Moderate** — spans a few shared contracts/RPCs, settings pages, or client surfaces; straightforward multi-file removal.
  - **Deep** — woven into orchestration, core UI chrome, or shared state; cuttable, but needs deliberate refactoring.
- **Cross-cutting appendices:** [Appendix A](#appendix-a-mcp-toolkits-17) maps all 17 MCP toolkits and [Appendix B](#appendix-b-web-settings-pages-28) maps all 28 web settings pages back to their parent IDs so cutting a feature removes its trailing UI and tools too.

### What stays (the Core Spine)

Not listed as cuttable below: the `Orchestrator` → `EventSink` → `EffectWorker` command/event loop, SQLite state (`statev2.sqlite`), WebSocket RPC transport & local auth/pairing, basic project registration, core chat view + virtualized timeline + TipTap composer + markdown rendering, sidebar project/thread list, command palette, keybindings, and basic local Git status/branch switching.

---

## Summary by group

| Group                                                          | Scope                       |  Items | Heaviest items                                                                                                 |
| -------------------------------------------------------------- | --------------------------- | -----: | -------------------------------------------------------------------------------------------------------------- |
| [A](#group-a-clients-surfaces-and-infra)                       | Clients, surfaces & infra   |      8 | `apps/mobile` (438kL), `apps/mobile-nitro` (146kL), `apps/desktop` (53.6kL)                                    |
| [P](#group-p-ai-providers)                                     | AI providers                |     11 | Codex + schema (73.3kL), ACP + Registry (54.3kL), Claude (19.6kL), OpenCode (18kL)                             |
| [SC](#group-sc-source-control-hosts)                           | Source-control hosts        |      8 | GitHub (19.6kL), GitLab (9.5kL), Azure DevOps (6.0kL)                                                          |
| [INT](#group-int-issue-trackers-and-secret-providers)          | Issue trackers & secrets    |      4 | Issues workbench (11.2kL), Linear (7.4kL), Jira (1.6kL)                                                        |
| [NET](#group-net-remote-cloud-sharing-and-multi-machine)       | Remote, cloud & sharing     |      7 | Connect Cloud/Relay/Clerk (43.2kL), Peer Links/Map (11.2kL), SSH (4.9kL)                                       |
| [WB](#group-wb-in-app-workbenches-and-panels)                  | In-app workbenches          |     13 | Pull Requests (61.5kL), Browser Preview (42.4kL), Terminal (37.5kL), Diff (27.6kL), Devices (21.1kL + 11.5 MB) |
| [FV](#group-fv-heavy-file-viewers)                             | Heavy file viewers          |      9 | Office + encryption (9.8kL), EPUB + narration (1.8kL), Virtual tables/Large text (1.7kL)                       |
| [AUTO](#group-auto-automation-mcp-and-extensibility)           | Automation, MCP & sessions  |      6 | MCP Server/Gateway (23.0kL), Workflows (20.5kL), Scheduled Tasks (6.2kL)                                       |
| [VOICE](#group-voice-speech-voice-and-audio)                   | Voice, speech & audio       |      3 | Voice Dictation + TTS + native speech (20.3kL total)                                                           |
| [CHAT](#group-chat-optional-chat-thread-and-composer-features) | Optional chat & composer    |     14 | Checkpoints (3.5kL), Settle/Snooze (2.8kL), Find-in-Thread (2.7kL), Citations (2.2kL)                          |
| [SYS](#group-sys-platform-enterprise-upstream-and-polish)      | Platform, upstream & polish |     14 | i18n (15.6 MB JSON), Telemetry/Resource Mon (12.2kL), Themes/VSCode (9.4kL), Widgets (5.7kL)                   |
| **Total**                                                      |                             | **97** |                                                                                                                |

---

## Group A: Clients, surfaces and infra

| Cut | ID       | Feature                 | What you lose if cut                                                                                             | Weight                                    | Cut      | Primary touchpoints                                                                                          |
| :-: | -------- | ----------------------- | ---------------------------------------------------------------------------------------------------------------- | ----------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------ |
| [ ] | **A-01** | Mobile Nitro trial      | Experimental second iOS app built on Margelo Nitro UI (Android is mostly stubs)                                  | 588f · 146.2kL                            | Clean    | `apps/mobile-nitro/`, `.github/workflows/mobile-nitro-cd.yml`, mobile scripts `--app nitro`                  |
| [ ] | **A-02** | Mobile React Native app | Official iOS & Android Expo client + native modules                                                              | 1,452f · 438.4kL + 44.6 MB assets/modules | Clean    | `apps/mobile/`, `scripts/mobile-*`, `packages/shared/src/understoryMobile.ts`, mobile CI workflows           |
| [ ] | **A-03** | Desktop Electron app    | Native macOS/Windows/Linux Electron shell (forces local browser-only web UI)                                     | 204f · 53.6kL                             | Moderate | `apps/desktop/`, `apps/web/src/components/desktop/`, desktop CI & `dist:desktop:*`                           |
| [ ] | **A-04** | Marketing site          | Public marketing website                                                                                         | 42f · 7.8kL                               | Clean    | `apps/marketing/`                                                                                            |
| [ ] | **A-05** | Docs site               | Public docs site wrapper                                                                                         | 2f · 66L                                  | Clean    | `apps/docs/`                                                                                                 |
| [ ] | **A-06** | Hosted web mode         | Running `apps/web` as a hosted multi-user site (`app.undrstry.codes` landing/empty states) instead of local-only | ~2kL                                      | Moderate | `apps/web/src/hostedPairing.ts`, `HostedEmptyState.tsx`, `HostedPromptLinkLanding.tsx`, `routes/welcome.tsx` |
| [ ] | **A-07** | Connect Relay worker    | Self-hosted Cloudflare Worker for managed tunnels, accounts, and push                                            | 69f · 20.0kL                              | Clean    | `infra/relay/`, `.github/workflows/*relay*`                                                                  |
| [ ] | **A-08** | Remote build task cache | Cloudflare Worker for CI build caching                                                                           | 41f · 4.0kL                               | Clean    | `infra/task-cache/`, `.task-cache.json`                                                                      |

---

## Group P: AI providers

| Cut | ID       | Feature               | What you lose if cut                                                                   | Weight                    | Cut      | Primary touchpoints                                                                                                                            |
| :-: | -------- | --------------------- | -------------------------------------------------------------------------------------- | ------------------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| [ ] | **P-01** | Claude Code provider  | Driving Claude Code CLI sessions, skills, usage, history                               | 11f · 19.6kL              | Deep     | `apps/server/src/orchestration-v2/Adapters/Claude*`, `provider/Drivers/Claude*`, `claudeModelOptions.ts`, `claudeHistoryWorker.ts`             |
| [ ] | **P-02** | Codex provider        | Driving OpenAI Codex CLI + generated app-server protocol client                        | 19f · 73.3kL _(61kL gen)_ | Moderate | `Adapters/Codex*`, `provider/Drivers/Codex*`, `packages/effect-codex-app-server/`, `CodexSetupSection.tsx`                                     |
| [ ] | **P-03** | Antigravity provider  | Driving Antigravity agent sessions, skills, usage                                      | 5f · 3.7kL                | Clean    | `Adapters/AntigravityAdapterV2.ts`, `provider/Drivers/Antigravity*`, `antigravityUsageReader.ts`                                               |
| [ ] | **P-04** | OpenCode provider     | Driving OpenCode CLI                                                                   | 25f · 18.0kL              | Clean    | `packages/provider-opencode/`, `builtInDrivers.ts`, `packages/contracts` provider enum                                                         |
| [ ] | **P-05** | Cursor provider       | Driving Cursor agent CLI                                                               | 27f · 11.4kL              | Clean    | `packages/provider-cursor/`, `builtInDrivers.ts`, `packages/contracts`                                                                         |
| [ ] | **P-06** | Pi provider           | Driving Pi agent CLI                                                                   | 13f · 8.1kL               | Clean    | `packages/provider-pi/`, `builtInDrivers.ts`, `packages/contracts`                                                                             |
| [ ] | **P-07** | Muse provider         | Driving Muse Code CLI                                                                  | 16f · 4.8kL               | Clean    | `packages/provider-muse/`, `builtInDrivers.ts`, `packages/contracts`                                                                           |
| [ ] | **P-08** | fx provider           | Driving fx agent CLI                                                                   | 10f · 1.9kL               | Clean    | `packages/provider-fx/`, `builtInDrivers.ts`, `packages/contracts`                                                                             |
| [ ] | **P-09** | Kiro provider         | Driving Kiro agent CLI                                                                 | 8f · 1.5kL                | Clean    | `packages/provider-kiro/`, `builtInDrivers.ts`, `packages/contracts`                                                                           |
| [ ] | **P-10** | ACP & ACP Registry    | Generic Agent Client Protocol + dynamic registry of external ACP agents + stdio bridge | 48f · 54.3kL _(26kL gen)_ | Clean    | `packages/provider-acp/`, `packages/provider-acp-registry/`, `packages/effect-acp/`, `AcpMcpStdioBridge.ts`, `AcpSessionManagementSection.tsx` |
| [ ] | **P-11** | Replay (dev) provider | Free recorded-transcript playback used by `scripts/scenarios/` E2E tests               | ~1.5kL                    | Moderate | `apps/web/src/components/DevReplayHost.tsx`, server replay driver _(cutting breaks `scenarios:prove`)_                                         |

---

## Group SC: Source-control hosts

Cutting individual hosts removes their API/PR/auth packages while leaving the rest intact. Cutting **all** of them also lets you strip `packages/source-control-core`, `packages/source-control-definitions`, `apps/server/src/sourceControl/`, and `WB-01`.

| Cut | ID        | Feature              | What you lose if cut                      | Weight       | Cut   | Primary touchpoints                        |
| :-: | --------- | -------------------- | ----------------------------------------- | ------------ | ----- | ------------------------------------------ |
| [ ] | **SC-01** | GitHub host          | GitHub PRs, reviews, auth, repo discovery | 41f · 19.6kL | Clean | `packages/source-control-github/`          |
| [ ] | **SC-02** | GitLab host          | GitLab MRs, reviews, auth                 | 14f · 9.5kL  | Clean | `packages/source-control-gitlab/`          |
| [ ] | **SC-03** | Azure DevOps host    | Azure DevOps PRs, auth                    | 15f · 6.0kL  | Clean | `packages/source-control-azure-devops/`    |
| [ ] | **SC-04** | Forgejo host         | Forgejo / Gitea PRs, auth                 | 12f · 4.2kL  | Clean | `packages/source-control-forgejo/`         |
| [ ] | **SC-05** | TanStack Source host | TanStack Source PRs, auth                 | 14f · 3.8kL  | Clean | `packages/source-control-tanstack-source/` |
| [ ] | **SC-06** | Bitbucket host       | Bitbucket PRs, auth                       | 9f · 3.8kL   | Clean | `packages/source-control-bitbucket/`       |
| [ ] | **SC-07** | GitCafe host         | GitCafe PRs, auth                         | 10f · 3.7kL  | Clean | `packages/source-control-gitcafe/`         |
| [ ] | **SC-08** | Cursor Origin host   | Cursor Origin PRs, auth                   | 7f · 2.5kL   | Clean | `packages/source-control-cursor-origin/`   |

---

## Group INT: Issue trackers and secret providers

| Cut | ID         | Feature                          | What you lose if cut                                                          | Weight                            | Cut   | Primary touchpoints                                                                                                                                               |
| :-: | ---------- | -------------------------------- | ----------------------------------------------------------------------------- | --------------------------------- | ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [ ] | **INT-01** | Issues workbench (whole feature) | Issue lists, detail views, thread-to-issue linking, issue MCP tools (11 RPCs) | 47f · 11.2kL _(+ trackers below)_ | Clean | `apps/server/src/issue/`, `ThreadIssueService.ts`, `mcp/toolkits/issues/`, `web/components/issue/`, `routes/_chat.issues.tsx`, `mobile*/features/issues/`         |
| [ ] | **INT-02** | Linear integration               | Syncing & linking Linear issues                                               | 7f · 7.4kL                        | Clean | `packages/issue-tracker-linear/`                                                                                                                                  |
| [ ] | **INT-03** | Jira integration                 | Syncing & linking Jira issues                                                 | 4f · 1.6kL                        | Clean | `packages/issue-tracker-jira/`                                                                                                                                    |
| [ ] | **INT-04** | 1Password secret provider        | Resolving secrets from 1Password vaults (and secret-provider plugin layer)    | 6f · 0.4kL                        | Clean | `packages/secret-provider-onepassword/`, `secret-provider-core/`, `secret-provider-definitions/`, `apps/server/src/secrets/`, `routes/_chat.settings.secrets.tsx` |

---

## Group NET: Remote, cloud, sharing and multi-machine

| Cut | ID         | Feature                                              | What you lose if cut                                                                                        | Weight                                | Cut      | Primary touchpoints                                                                                                                                                        |
| :-: | ---------- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- | ------------------------------------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [ ] | **NET-01** | Undrstry/T3 Connect Cloud + Clerk                    | Cloud accounts, Clerk sign-in, managed relay tunnels, host enrollment                                       | 167f · 43.2kL _(incl. `infra/relay`)_ | Moderate | `apps/server/src/{cloud,relay}/`, `web/components/{cloud,clerk}/`, `web/cloud/`, `DesktopClerk.ts`, `mobile/features/cloud/`, `UndrstryClerk`, `client-runtime/src/relay/` |
| [ ] | **NET-02** | Peer Links, Environments Map & Cross-Machine Handoff | Linking multiple servers, interactive Environments Map UI (5.2kL), moving threads across machines (14 RPCs) | 16f · 11.2kL                          | Moderate | `apps/server/src/peer/`, `EnvironmentsMap*.tsx`, `LinkedEnvironmentsSettings.tsx`, `ThreadHandoffDialog.tsx`, `routes/_chat.linked.*`                                      |
| [ ] | **NET-03** | Guest Read-Only Share Links                          | Generating HMAC-signed public read-only links to a thread                                                   | 9f · 2.6kL                            | Clean    | `apps/server/src/guest/`, `apps/web/src/components/guest/`, `routes/guest.tsx`, `guestShare.*` RPC                                                                         |
| [ ] | **NET-04** | SSH Remote Server                                    | Launching & tunneling a remote Understory server over SSH                                                   | 9f · 4.9kL                            | Clean    | `packages/ssh/`, `apps/desktop/src/ssh/`, `apps/server/src/cli/sshHelper.ts`                                                                                               |
| [ ] | **NET-05** | Tailscale Integration                                | Auto-discovering/exposing server endpoints on a Tailnet                                                     | 3f · 1.1kL                            | Clean    | `packages/tailscale/`, `apps/desktop/src/backend/tailscaleEndpointProvider.ts`                                                                                             |
| [ ] | **NET-06** | WSL Backend (Desktop)                                | Running the Understory server inside Windows Subsystem for Linux from Electron                              | 4f · 1.9kL                            | Clean    | `apps/desktop/src/wsl/`                                                                                                                                                    |
| [ ] | **NET-07** | Prompt Links                                         | Shareable URLs that open a prefilled new thread (`copyPromptLink`)                                          | 13f · 2.3kL                           | Clean    | `packages/shared/src/promptLinks*`, `web/components/promptLinks/`, `mobile*/features/prompt-links/`                                                                        |

---

## Group WB: In-app workbenches and panels

| Cut | ID        | Feature                                            | What you lose if cut                                                                                                                           | Weight                                      | Cut      | Primary touchpoints                                                                                                                                                                                |
| :-: | --------- | -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [ ] | **WB-01** | Pull Requests workbench, stacks & AI review guides | PR list/detail, code review UI, stacked PRs, AI review guides, PR sync/watch reactors (35 RPCs)                                                | 225f · 61.5kL                               | Moderate | `apps/server/src/pullRequest/`, `PullRequest*Reactor`, `mcp/toolkits/pullRequests/`, `web/components/pullRequest/`, `routes/_chat.pull-requests.tsx`, `mobile*/features/pull-requests/`            |
| [ ] | **WB-02** | Diff & Code Review panel                           | In-app diff viewer (`@pierre/diffs` worker pool), inline diff comments, review file tree                                                       | 80f · 27.6kL                                | Moderate | `apps/server/src/review/`, `web/components/DiffPanel.tsx`, `web/components/diffs/`, `mobile*/features/{review,diffs}/`, `undrstry-review-diff`, `UndrstryReviewDiff`                               |
| [ ] | **WB-03** | Built-in Terminal                                  | Interactive PTY terminal drawer (Ghostty WASM on web, `libghostty-vt` native on mobile)                                                        | 92f · 37.5kL + 33.6 MB assets/modules       | Moderate | `apps/server/src/terminal/`, `ThreadTerminalDrawer.tsx`, `web/terminal/ghostty/`, `mobile*/features/terminal/`, `undrstry-terminal`, `UndrstryTerminal`, `native/libghostty-vt/`                   |
| [ ] | **WB-04** | Embedded Browser Preview (core)                    | Headless Playwright server browser + Electron webviews, CDP relay, loopback tunnel, DOM element picker, annotations, screen recording (9 RPCs) | 156f · 42.4kL                               | Moderate | `apps/server/src/preview/`, `mcp/toolkits/{preview,previewControls}/`, `web/components/preview/`, `web/browser/`, `desktop/src/preview/`, `mobile*/features/browser/`, `undrstry-preview-tunnel`   |
| [ ] | **WB-05** | Browser Preview: Cookie & Password Import          | Importing cookies/auth from Chrome/Brave/Arc into the embedded preview browser                                                                 | 11f · 2.3kL                                 | Clean    | `apps/desktop/src/preview/BrowserImport/`, `native/browser-secret/`, `scripts/build-browser-secret.mjs`                                                                                            |
| [ ] | **WB-06** | Browser Preview: Virtual Passkeys (WebAuthn)       | Touch ID / virtual WebAuthn passkey ceremonies inside the embedded preview browser                                                             | 5f · 0.6kL                                  | Clean    | `apps/desktop/src/preview/Passkey*.ts`                                                                                                                                                             |
| [ ] | **WB-07** | Device Streaming (iOS/Android simulators & phones) | Streaming & controlling simulators/devices over local, SSH, EAS, Simlock + 3D iPhone/iPad frames (10 RPCs)                                     | 78f · 21.1kL + **11.5 MB** `.glb` 3D models | Clean    | `apps/server/src/device/`, `mcp/toolkits/device/`, `web/components/device/` (incl. `models/*.glb`), `client-runtime/src/device/`, `mobile*/features/devices/`, `routes/_chat.settings.devices.tsx` |
| [ ] | **WB-08** | Desktop Snap-shot screen capture                   | Global shortcut screen/region capture into composer across macOS, GNOME, Hyprland (Rust), KDE (C++)                                            | 49f · 11.7kL                                | Clean    | `apps/desktop/src/snapShot/`, `apps/desktop/gnome-extension/`, `native/hyprland-snap-shot/`, `native/kde-snap-shot/`, `web/components/desktop/SnapShot*`, `routes/_chat.settings.snap-shot.tsx`    |
| [ ] | **WB-09** | File Browser & Editor (core)                       | Right-panel project file tree, file picker, in-app code editor, file save                                                                      | ~18kL _(excl. heavy viewers in Group FV)_   | Moderate | `apps/web/src/components/files/{FileBrowserPanel,FilePreviewPanel,FileExplorerPane,fileSave*}.*`, `mobile*/features/files/`                                                                        |
| [ ] | **WB-10** | Side Chat & Linked Thread pane                     | Opening a second thread side-by-side in the right panel                                                                                        | 4f · 0.8kL                                  | Clean    | `SideThreadPane.tsx`, `LinkedThreadPane.tsx`, `LinkedThreadPage.tsx`, `useSideChat.ts`                                                                                                             |
| [ ] | **WB-11** | Usage & Cost Analytics                             | Token/cost scanning, provider usage charts, subscription limit polling                                                                         | 49f · 15.8kL                                | Clean    | `apps/server/src/usage/`, `web/components/usage/`, `routes/_chat.usage.tsx`, `mobile*/features/usage/`                                                                                             |
| [ ] | **WB-12** | Git Worktrees, Task Folders & Setup Scripts        | Isolated per-thread git worktrees, `undrstry.json` setup scripts, task folders                                                                 | ~10kL                                       | Deep     | `apps/server/src/worktreesDirectory.ts`, `workspace/TaskFolders.ts`, `mcp/toolkits/worktree/`, `Worktree*.tsx`, `ProjectScriptsControl.tsx`, `routes/_chat.settings.worktrees.tsx`                 |
| [ ] | **WB-13** | Inline HTML Render (agent widgets)                 | Headless-Chrome server-side HTML rendering for agent responses (`html` MCP toolkit)                                                            | 5f · 1.8kL                                  | Clean    | `apps/server/src/htmlRender/`, `apps/server/src/mcp/toolkits/html/`, `packages/shared/src/htmlRender*`                                                                                             |

---

## Group FV: Heavy file viewers

All nine live inside `apps/web/src/components/files/` and can be removed independently while keeping the core code/text file browser (`WB-09`).

| Cut | ID        | Feature                               | What you lose if cut                                                                                | Weight      | Cut   | Primary touchpoints                                                                                                                                                                                                 |
| :-: | --------- | ------------------------------------- | --------------------------------------------------------------------------------------------------- | ----------- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [ ] | **FV-01** | Office documents viewer               | Rendering `.docx`, `.xlsx`, `.pptx`, ODF + password-encrypted Office files (`@betteroffice/*` deps) | 36f · 9.8kL | Clean | `files/office/`, `officeArchive.ts`, `OfficeViewer.tsx`, `OpenXmlOfficeViewer.tsx`, `officeEncryption.ts`, `openDocumentEncryption.ts`, `officeEncryptedStreams.ts`, `officePreview*`, `extendedDocumentPreview.ts` |
| [ ] | **FV-02** | EPUB reader & narration               | Reading `.epub` books inside the file panel + EPUB audio narration                                  | 6f · 1.8kL  | Clean | `files/epubPreview.ts`, `EpubViewer.tsx`, `EpubNarration.tsx`, `epubMedia.ts`, `epubSource.ts`, `EpubMediaDialog.tsx`                                                                                               |
| [ ] | **FV-03** | PDF viewer                            | In-app PDF rendering (`pdfjs-dist` dep)                                                             | 4f · 1.0kL  | Clean | `files/PdfViewer.tsx`, `pdfLayout.ts`, `pdfDocument.ts`, `pdfViewer.css`                                                                                                                                            |
| [ ] | **FV-04** | Disk image / ISO viewer               | Inspecting `.iso` / disk image archives in the file panel                                           | 1f · 0.7kL  | Clean | `files/diskImage.ts`                                                                                                                                                                                                |
| [ ] | **FV-05** | Binary / Hex & SQLite viewer          | Hex viewer & in-browser SQLite DB browser (`sql.js` dep)                                            | 4f · 1.0kL  | Clean | `files/BinaryViewer.tsx`, `BinaryFilePreview.tsx`, `binaryPreview.worker.ts`, `binaryPreviewProtocol.ts`                                                                                                            |
| [ ] | **FV-06** | Jupyter Notebook viewer               | Rendering `.ipynb` notebook cells                                                                   | 1f · 0.3kL  | Clean | `files/NotebookPreview.tsx`                                                                                                                                                                                         |
| [ ] | **FV-07** | Font viewer                           | Previewing `.ttf`/`.otf`/`.woff` font files                                                         | 2f · 0.1kL  | Clean | `files/FontViewer.tsx`, `FontFilePreview.tsx`                                                                                                                                                                       |
| [ ] | **FV-08** | Audio player & HEIC/TIFF decoder      | In-panel audio playback + worker decoding for HEIC/TIFF images                                      | 4f · 0.6kL  | Clean | `files/AudioPreview.tsx`, `InlineAudioPreview.tsx`, `imageDecode.worker.ts`, `decodeImagePreview.ts`                                                                                                                |
| [ ] | **FV-09** | Virtual CSV table & Large-text worker | Virtualized spreadsheet grid for CSV/TSV + chunked multi-MB text file worker                        | 5f · 1.7kL  | Clean | `files/VirtualTablePreview.tsx`, `DelimitedTablePreview.tsx`, `LargeTextViewer.tsx`, `largeText.worker.ts`, `LargeFilePreview.tsx`                                                                                  |

---

## Group AUTO: Automation, MCP and extensibility

| Cut | ID          | Feature                               | What you lose if cut                                                                                                                   | Weight       | Cut      | Primary touchpoints                                                                                                                                                                               |
| :-: | ----------- | ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------ | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [ ] | **AUTO-01** | Workflows                             | Durable multi-step agent workflow engine, inbox, run feed, editor, CLI & skill (10 RPCs)                                               | 48f · 20.5kL | Clean    | `apps/server/src/workflows/`, `mcp/toolkits/workflow/`, `cli/workflow.ts`, `web/components/workflows/`, `routes/_chat.workflows.tsx`, `mobile*/features/workflows/`, `skills/undrstry-workflows/` |
| [ ] | **AUTO-02** | Scheduled Tasks & Webhooks            | Cron-like recurring agent runs and inbound webhook triggers (8 RPCs)                                                                   | 12f · 6.2kL  | Clean    | `apps/server/src/scheduledTasks/`, `apps/server/src/scheduling/`, `ScheduledTasksSettings.tsx`, `routes/_chat.settings.scheduled-tasks.tsx`                                                       |
| [ ] | **AUTO-03** | MCP Server, Gateway & OAuth           | Understory's `/mcp` server, upstream MCP server proxy, OAuth, and 17 built-in toolkits (see [Appendix A](#appendix-a-mcp-toolkits-17)) | 67f · 23.0kL | Moderate | `apps/server/src/mcp/`, `mcpServerSecrets.ts`, `auth/McpOAuth*`, `web/components/mcp/`, `McpSignInCard.tsx` _(individual toolkits are clean cuts)_                                                |
| [ ] | **AUTO-04** | MCP Apps                              | Rendering interactive HTML micro-apps returned by MCP tools in sandboxed iframes (4 RPCs)                                              | 6f · 2.4kL   | Clean    | `apps/server/src/mcpApps/`, `client-runtime/src/mcpApps/`, `web/components/chat/McpAppFrame.tsx`, `mcpAppDocumentLink.ts`                                                                         |
| [ ] | **AUTO-05** | Provider CLI Auto-Installer & Updater | Detecting, installing, and updating agent CLIs from inside Understory                                                                  | ~4kL         | Clean    | `ProviderInstallationGate`, `VendorCliInstallation`, `ProviderUpdatesAction.tsx`, `ProviderUpdateLaunchNotification.logic.ts`                                                                     |
| [ ] | **AUTO-06** | Agent Session Scanner & Importer      | Scanning `~/.claude`, `~/.codex`, etc. to import prior CLI threads into Understory                                                     | 4f · 3.6kL   | Clean    | `apps/server/src/project/AgentSession*`, `ThreadImportService.ts`, `claudeHistoryWorker.ts`, `agentSessions.*` RPC                                                                                |

---

## Group VOICE: Speech, voice and audio

| Cut | ID           | Feature                      | What you lose if cut                                                                              | Weight                           | Cut   | Primary touchpoints                                                                                                                                                                                                                                                    |
| :-: | ------------ | ---------------------------- | ------------------------------------------------------------------------------------------------- | -------------------------------- | ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [ ] | **VOICE-01** | Voice Dictation (STT)        | Microphone dictation into composer via local/Apple speech & native audio capture                  | ~16kL _(share of 20.3kL speech)_ | Clean | `apps/server/src/speech/`, `packages/audio-cpp/`, `native/apple-speech/`, `apps/desktop/src/speech/`, `apps/web/src/speech/`, `VoiceInput*`, `VoiceSettingsPanel.tsx`, `routes/_chat.settings.voice.tsx`, `client-runtime/src/voice-input/`, `mobile*/features/voice*` |
| [ ] | **VOICE-02** | Read-Aloud TTS & Math Speech | Text-to-speech playback of assistant replies including KaTeX/math `speech-rule-engine`            | ~4kL _(share of 20.3kL speech)_  | Clean | `ReadAloudBar.tsx`, `ReadAloudButton.tsx`, `ReadAloudSettingsSection.tsx`, `mobile/features/read-aloud/`, `speech-rule-engine` dep                                                                                                                                     |
| [ ] | **VOICE-03** | Mobile Native Voice Modules  | Native iOS/Android speech transcription bridges (also dies if `A-01`/`A-02` or `VOICE-01` is cut) | 75f · 5.9kL                      | Clean | `apps/mobile/modules/undrstry-voice-transcription/`, `apps/mobile-nitro/Modules/UndrstryVoice/`                                                                                                                                                                        |

---

## Group CHAT: Optional chat, thread and composer features

| Cut | ID          | Feature                                 | What you lose if cut                                                             | Weight                      | Cut      | Primary touchpoints                                                                                                        |
| :-: | ----------- | --------------------------------------- | -------------------------------------------------------------------------------- | --------------------------- | -------- | -------------------------------------------------------------------------------------------------------------------------- |
| [ ] | **CHAT-01** | Turn Checkpoints & Git-Ref Rollback     | Automatic hidden git-ref snapshots per turn + diff/rewind rollback               | 8f · 3.5kL                  | Moderate | `apps/server/src/checkpointing/`, `orchestration-v2/Checkpoint*`, `vcs/gitRefs.ts`                                         |
| [ ] | **CHAT-02** | Context Handoff & Idle Compaction       | Handing thread summary to a new thread + automatic idle compaction (Claude beta) | 3f · 1.0kL                  | Clean    | `orchestration-v2/ContextHandoff*`, `IdleCompactionService.ts`, `HandoffRequestCard.tsx`                                   |
| [ ] | **CHAT-03** | Thread Forking                          | Forking a thread mid-conversation into a sibling branch                          | 1f · 0.2kL _(+ UI hook)_    | Clean    | `orchestration-v2/ThreadForkService.ts`                                                                                    |
| [ ] | **CHAT-04** | Multi-Model Send                        | Sending one prompt simultaneously to multiple models/providers                   | 1f · 0.3kL                  | Clean    | `apps/web/src/components/chat/useMultipleModelSend.ts`                                                                     |
| [ ] | **CHAT-05** | Composer Draft Stash                    | Saving/restoring multiple stashed drafts per thread                              | 3f · 1.4kL                  | Clean    | `ComposerStashBadge.tsx`, `ComposerStashMenu.tsx`, `useComposerStash.ts`                                                   |
| [ ] | **CHAT-06** | Queued Runs & Held Send                 | Queuing follow-up prompts while a turn runs and editing queued messages          | 4f · 1.6kL                  | Moderate | `QueuedRunsControl.tsx`, `useQueuedRunEdit.ts`, `queuedMessageEdit.ts`, `orchestration-v2/QueuedRunOrder.ts`               |
| [ ] | **CHAT-07** | Settle & Snooze                         | Marking threads settled, snoozing with custom timers, older-settled shelf        | 12f · 2.8kL                 | Moderate | `ThreadSettlementService.ts`, `Sidebar.snooze.ts`, `CustomSnoozeDialog.tsx`, `settleAndAdvance.ts`, `olderSettledShelf.ts` |
| [ ] | **CHAT-08** | Saved Sidebar Views                     | Custom saved filter views in the sidebar                                         | 8f · 0.8kL                  | Clean    | `SavedViewsMenu.tsx`                                                                                                       |
| [ ] | **CHAT-09** | Timeline Minimap                        | Scrubbable minimap scrollbar beside the chat timeline                            | 3f · 0.6kL                  | Clean    | `TimelineMinimap.tsx`, `timelineMinimapItems.ts`, `timelineMinimapWheel.ts`                                                |
| [ ] | **CHAT-10** | Find-in-Thread                          | `Cmd+F` in-thread search bar with highlight overlays                             | 12f · 2.7kL                 | Clean    | `ThreadFindBar.tsx`, `ThreadFindProvider.tsx`, `threadFind*.ts`, `useThreadFind*.ts`                                       |
| [ ] | **CHAT-11** | Assistant Citations & Selection Toolbar | Highlighting assistant prose to cite or attach inline comments                   | 8f · 2.2kL                  | Clean    | `AssistantCitation*.tsx`, `AssistantSelectionToolbar.tsx`, `citationProcedure.ts`, `useAssistantCitationTarget.ts`         |
| [ ] | **CHAT-12** | Mermaid Diagrams & KaTeX Math           | Rendering Mermaid diagrams (`pele`) and LaTeX math equations in chat             | 5f · 0.8kL _(+ heavy deps)_ | Clean    | `MermaidDiagram.tsx`, `MarkdownMermaidCodeBlock.tsx`, `MermaidViewer.tsx`, KaTeX in `ChatMarkdown.tsx`                     |
| [ ] | **CHAT-13** | Markdown Image Galleries                | Lightbox gallery navigation across images in markdown replies                    | 1f · ~0.3kL                 | Clean    | `markdownImageGallery.ts`, `web/components/media/`                                                                         |
| [ ] | **CHAT-14** | Subagent Bar & Proposed Plan Cards      | Live subagent activity strip and structured plan approval cards                  | 10f · 1.1kL                 | Moderate | `ProviderSubagentBar.tsx`, `SubagentTooltipContent.tsx`, `ProposedPlanCard.tsx`                                            |

---

## Group SYS: Platform, enterprise, upstream-specific and polish

| Cut | ID         | Feature                                             | What you lose if cut                                                                                                       | Weight                                        | Cut      | Primary touchpoints                                                                                                                                                                             |
| :-: | ---------- | --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [ ] | **SYS-01** | Upstream Bug Triage                                 | Clones `pingdotgg` repo to draft upstream bug reports                                                                      | 9f · 1.2kL                                    | Clean    | `apps/server/src/triage/`, `cli/triage.ts`, `mobile*/features/triage/`                                                                                                                          |
| [ ] | **SYS-02** | Upstream Feedback Submission                        | Scrubbed feedback + trace bundle submission to upstream                                                                    | 9f · 1.4kL                                    | Clean    | `apps/server/src/feedback/`, `cli/feedback.ts`, `mcp/toolkits/feedback/`, `FeedbackRequestCard.tsx`, `ComposerFeedback.tsx`                                                                     |
| [ ] | **SYS-03** | GitHub Star Prompt                                  | In-app nudge asking users to star the repo on GitHub                                                                       | 1f · 0.3kL                                    | Clean    | `apps/web/src/components/GitHubStarPrompt.tsx`                                                                                                                                                  |
| [ ] | **SYS-04** | Mobile App Store Showcase Mode                      | Automated App Store marketing screenshot harness inside mobile app                                                         | 9f · 1.0kL                                    | Clean    | `apps/mobile/src/features/showcase/`, `.github/workflows/mobile-showcase-screenshots.yml`                                                                                                       |
| [ ] | **SYS-05** | Enterprise Managed Policy                           | Machine-wide IT admin policy enforcement (halts server if policy fails)                                                    | 8f · 2.3kL                                    | Clean    | `apps/server/src/policy/`, `cli/policy.ts`, `web/components/ManagedPolicy.tsx`                                                                                                                  |
| [ ] | **SYS-06** | Telemetry, OTLP Tracing & Rust Resource Monitor     | Product analytics, OTLP export, `trace` CLI, event-loop/heap & Rust CPU/RAM telemetry                                      | 33f · 12.2kL                                  | Moderate | `apps/server/src/{telemetry,observability,resourceTelemetry,diagnostics}/`, `desktop/src/telemetry/`, `native/resource-monitor/`, `ResourceTelemetryDiagnostics.tsx`, `DiagnosticsSettings.tsx` |
| [ ] | **SYS-07** | Internationalization (11 Locales)                   | Non-English translations via `gt-react` (cutting keeps English-only strings)                                               | **15.6 MB** JSON (9.9 MB web + 5.7 MB mobile) | Moderate | `apps/web/src/i18n/translations/`, `apps/mobile/src/i18n/translations/`, `apps/desktop/src/i18n/`, `apps/marketing/src/i18n/`                                                                   |
| [ ] | **SYS-08** | Custom Theme Editor & VS Code / OpenVSX Import      | Visual theme editor, custom CSS themes, importing themes from VS Code / OpenVSX (keeping built-in Understory dark + light) | 17f · 9.4kL                                   | Clean    | `web/src/{openVsxThemes,vscodeThemeImport}.ts`, `ThemeEditorPanel.tsx`, `ThemeSettings.tsx`, `environmentTheme.ts`, `cli/theme.ts`, `mcp/toolkits/theme/`                                       |
| [ ] | **SYS-09** | Auto-Updater, Nightly Channels & Service Launcher   | Self-updating server/desktop binaries, snapshot+rollback trial launcher, nightly channel                                   | 13f · 5.1kL                                   | Moderate | `desktop/src/updates/`, `server/src/{desktopUpdate,serviceLauncher.ts,updateHandoff.ts,cloud/selfUpdate.ts}`, `cli/update.ts`, `ServerUpdateAction.tsx`, `mobile/features/updates/`             |
| [ ] | **SYS-10** | Milestones Event Feed                               | Internal milestone pub/sub stream for MCP polling                                                                          | 3f · 0.7kL                                    | Clean    | `apps/server/src/milestones/`                                                                                                                                                                   |
| [ ] | **SYS-11** | Mobile Widgets & iOS Live Activities                | Home-screen subscription usage widget + Dynamic Island / Live Activity agent status                                        | 36f · 5.7kL                                   | Clean    | `apps/mobile/src/{widgets,features/agent-awareness}/`, `undrstry-widget-expiry`, `undrstry-subscription-widget`, `ReactNitroWidgets`                                                            |
| [ ] | **SYS-12** | Mobile OS Share Extensions                          | iOS/Android Share Sheet extension to send content into Understory                                                          | 9f · 2.1kL                                    | Clean    | `apps/mobile/src/features/sharing/`, `mobile-nitro/src/features/sharing/`, `ReactNitroShare`                                                                                                    |
| [ ] | **SYS-13** | OS Notifications, Dock Badge & Background Announcer | Native OS completion notifications, dock badge counts, screen-reader background announcements                              | 4f · 0.8kL                                    | Clean    | `ThreadNotificationCoordinator.tsx`, `BackgroundThreadAnnouncer.tsx`, `undrstry-agent-notifications`                                                                                            |
| [ ] | **SYS-14** | Quit-Hold Overlay & History Swipe Navigation        | Hold-Cmd-Q confirmation overlay + trackpad swipe history navigation                                                        | 3f · 0.5kL                                    | Clean    | `QuitHoldOverlay.tsx`, `apps/desktop/src/window/QuitHold.ts`, `HistorySwipeNavigation.tsx`                                                                                                      |

---

## Appendix A: MCP Toolkits (17)

Every built-in MCP toolkit in `apps/server/src/mcp/toolkits/` maps to a parent feature above and can also be removed individually:

| Toolkit           |  Lines | Parent ID        |
| ----------------- | -----: | ---------------- |
| `pullRequests`    | 2,464L | `WB-01`          |
| `project`         | 1,016L | Core / `AUTO-03` |
| `thread`          |   727L | Core / `AUTO-03` |
| `issues`          |   721L | `INT-01`         |
| `orchestrator`    |   689L | Core / `AUTO-03` |
| `device`          |   603L | `WB-07`          |
| `preview`         |   565L | `WB-04`          |
| `environment`     |   527L | `NET-02` / Core  |
| `html`            |   227L | `WB-13`          |
| `attachment`      |   219L | Core / `AUTO-03` |
| `workflow`        |   215L | `AUTO-01`        |
| `theme`           |   157L | `SYS-08`         |
| `worktree`        |   149L | `WB-12`          |
| `previewControls` |    95L | `WB-04`          |
| `feedback`        |    81L | `SYS-02`         |
| `message`         |    55L | Core / `AUTO-03` |
| `toolSearch`      |    53L | `AUTO-03`        |

---

## Appendix B: Web Settings Pages (28)

Every route under `apps/web/src/routes/_chat.settings.*.tsx` (backed by 198 files / 77.2kL in `components/settings/`), mapped to its parent ID:

| Settings Page  | Parent ID             | Settings Page          | Parent ID            |
| -------------- | --------------------- | ---------------------- | -------------------- |
| `about`        | Core                  | `labs`                 | Core / feature flags |
| `access`       | Core / `NET-01`       | `maintenance`          | Core / `SYS-09`      |
| `appearance`   | Core / `SYS-08`       | `open-source-licenses` | Core (legal)         |
| `archived`     | Core / `CHAT-07`      | `projects`             | Core                 |
| `beta`         | `SYS-09` / beta flags | `providers`            | Group `P`            |
| `browser`      | `WB-04`               | `scheduled-tasks`      | `AUTO-02`            |
| `chat`         | Core / Group `CHAT`   | `secrets`              | `INT-04`             |
| `connections`  | `NET-01` / `NET-02`   | `snap-shot`            | `WB-08`              |
| `devices`      | `WB-07`               | `source-control`       | Group `SC`           |
| `diagnostics`  | `SYS-06`              | `storage`              | Core                 |
| `diffs`        | `WB-02`               | `threads`              | Core / Group `CHAT`  |
| `general`      | Core / `SYS-07`       | `tools`                | `AUTO-03`            |
| `integrations` | Group `INT` / `SC`    | `voice`                | Group `VOICE`        |
| `keybindings`  | Core                  | `worktrees`            | `WB-12`              |

---

## Appendix C: Highest-payoff clean cuts (quick shortlist)

If you want maximum weight removed with minimal surgery, these are the biggest clean wins by code/asset mass:

1. **Zero-value upstream leftovers (`SYS-01`, `SYS-02`, `SYS-03`, `SYS-04`, `A-04`, `A-05`, `A-08`)** — ~16kL of upstream bug triage, feedback submission, GitHub star prompt, App Store showcase harness, marketing site, docs stub, and CI task cache.
2. **Duplicate mobile client (`A-01`)** — **146.2kL** gone in one cut if Nitro is dropped (or **438.4kL + 44.6 MB** if cutting `A-02` React Native instead).
3. **Unused AI providers (`P-04`..`P-10`)** — up to **100kL** across OpenCode, Cursor, Pi, Muse, fx, Kiro, and ACP/Registry (all clean packages).
4. **Unused Source-Control hosts (`SC-02`..`SC-08`)** — **33.6kL** across 7 non-GitHub forges (or **+81kL** more if cutting `WB-01` PR workbench + `SC-01` GitHub too).
5. **Device Streaming (`WB-07`)** — **21.1kL + 11.5 MB** of 3D iPhone/iPad `.glb` models.
6. **Non-English i18n (`SYS-07`)** — **15.6 MB** of translation JSON catalogs across web and mobile.
7. **Desktop Snap-shot (`WB-08`)** — **11.7kL** across Electron, GNOME extension, Rust Hyprland, and C++ KDE.
8. **Exotic File Viewers (`FV-01`..`FV-08`)** — **15.1kL** + heavy Office/PDF/EPUB/SQLite/HEIC dependencies (keep code/markdown/images).
9. **Workflows + Scheduled Tasks (`AUTO-01`, `AUTO-02`)** — **26.7kL** of durable DAGs, cron schedules, and webhook triggers.
10. **Voice/Speech (`VOICE-01`..`VOICE-03`)** — **20.3kL** + native `apple-speech` & `audio-cpp` + mobile transcription modules.
