# Understory — Feature Deprecation Checklist (1–97)

Check `[x]` next to any feature you do not need. When you are done, save this file and tell me—everything you checked goes straight into our deprecation plan.

**What stays (not on this list):** The core app—local server, SQLite thread history, chat view, composer, markdown replies, sidebar, command palette, default keybindings, and basic local git status/branches.

**How to read each item:**

- **Size** shows how much code or asset weight the feature carries (higher = bigger win if cut).
- **Clean / Moderate / Deep** shows how isolated it is to remove.
- **If removed** tells you what breaks, what else automatically goes with it, and what still works.

---

## Apps & Sites (1–8)

- [ ] **1. Mobile Nitro trial** · `146k lines` · _Clean_
      An experimental second iOS app built with Nitro UI alongside the main mobile app.
      _If removed:_ Drops the duplicate iOS trial app and ends double-maintenance. The main mobile app (#2), desktop, and web are unaffected.

- [ ] **2. Mobile app (React Native)** · `438k lines + 45 MB` · _Clean_
      The full iOS and Android Expo app for controlling Understory from your phone.
      _If removed:_ Also removes App Store showcase mode (#87). If you cut #1 too, also removes mobile voice (#69), mobile widgets (#94), and mobile share extensions (#95). You can still open the web app in a mobile browser.

- [ ] **3. Desktop app (Electron)** · `54k lines` · _Moderate_
      The native macOS/Windows/Linux Electron window that bundles the server and OS integrations.
      _If removed:_ You run Understory from the terminal in a regular browser instead. Also removes desktop-only features: WSL (#37), cookie import (#43), virtual passkeys (#44), and Snap-shot (#46).

- [ ] **4. Marketing website** · `7.8k lines` · _Clean_
      The public promotional website (`apps/marketing`).
      _If removed:_ Zero impact on Understory itself.

- [ ] **5. Docs site package** · `66 lines` · _Clean_
      The public docs site wrapper (`apps/docs`). Does not delete local markdown docs in `docs/`.
      _If removed:_ Also removes the marketing website (#4), which depends on it. Zero impact on the app.

- [ ] **6. Hosted web app mode** · `2k lines` · _Moderate_
      Running the web UI as a public multi-user hosted site (`app.undrstry.codes`) with hosted onboarding and redirects.
      _If removed:_ Web UI becomes strictly local/self-hosted. You can still reach your own server over LAN, Tailscale, or SSH.

- [ ] **7. Connect Relay worker** · `20k lines` · _Clean_
      The Cloudflare Worker backend that powers Understory's managed cloud tunnels and push relays.
      _If removed:_ You cannot self-host the cloud relay. Zero impact on local, LAN, Tailscale, or SSH use.

- [ ] **8. Remote CI build cache worker** · `4k lines` · _Clean_
      A Cloudflare Worker used only by upstream's GitHub Actions for build caching.
      _If removed:_ Zero impact on the app or local builds.

---

## AI Providers (9–19)

_Keep at least one runnable provider (#9–#18) or Understory cannot run any agents._

- [ ] **9. Claude Code** · `20k lines` · _Deep_
      Anthropic's Claude Code CLI agent, including skills, history, and usage tracking.
      _If removed:_ You can no longer run Claude Code sessions. Also removes Claude idle compaction (#71).

- [ ] **10. OpenAI Codex** · `73k lines` · _Moderate_
      OpenAI's Codex CLI agent and its generated app-server protocol client.
      _If removed:_ You can no longer run Codex sessions or Codex setup/usage tracking.

- [ ] **11. Antigravity** · `3.7k lines` · _Clean_
      Antigravity agent driver, skills loader, and usage reader.
      _If removed:_ You can no longer run Antigravity sessions inside Understory.

- [ ] **12. OpenCode** · `18k lines` · _Clean_
      OpenCode CLI agent adapter.
      _If removed:_ You can no longer run OpenCode. Nothing else is affected.

- [ ] **13. Cursor CLI** · `11k lines` · _Clean_
      Cursor agent CLI adapter.
      _If removed:_ You can no longer run Cursor CLI agents. Nothing else is affected.

- [ ] **14. Pi** · `8.1k lines` · _Clean_
      Pi agent CLI adapter.
      _If removed:_ You can no longer run Pi. Nothing else is affected.

- [ ] **15. Muse Code** · `4.8k lines` · _Clean_
      Muse Code CLI adapter.
      _If removed:_ You can no longer run Muse Code. Nothing else is affected.

- [ ] **16. fx** · `1.9k lines` · _Clean_
      fx agent CLI adapter (runs on top of ACP #18).
      _If removed:_ You can no longer run fx. Nothing else is affected.

- [ ] **17. Kiro** · `1.5k lines` · _Clean_
      AWS Kiro CLI adapter (runs on top of ACP #18).
      _If removed:_ You can no longer run Kiro. Nothing else is affected.

- [ ] **18. ACP & ACP Registry** · `54k lines` · _Clean_
      Generic Agent Client Protocol layer and dynamic registry for loading third-party ACP agents.
      _If removed:_ Also removes fx (#16) and Kiro (#17), which depend on ACP. Drops 3 large packages and 12 registry RPCs.

- [ ] **19. Replay (dev test provider)** · `1.5k lines` · _Moderate_
      A free fake provider that replays recorded sessions for automated testing without API costs.
      _If removed:_ Breaks the real-app scenario test suite (`scenarios:prove`). Strongly recommended to keep if you want automated UI tests.

---

## Git Forges / Source-Control Hosts (20–27)

_Cutting a forge removes its API/PR integration only; normal local `git` commands still work with any remote. Cutting all 8 empties Pull Requests (#39)._

- [ ] **20. GitHub integration** · `20k lines` · _Clean_
      GitHub API login, PR fetching, reviews, checks, and repo lookup.
      _If removed:_ No in-app GitHub PRs or GitHub star prompt (#86). Local `git` and `gh` CLI in terminal still work.

- [ ] **21. GitLab integration** · `9.5k lines` · _Clean_
      GitLab API login and Merge Request integration.
      _If removed:_ No in-app GitLab MRs. Local `git` still works.

- [ ] **22. Azure DevOps integration** · `6k lines` · _Clean_
      Azure DevOps API login and PR integration.
      _If removed:_ No in-app Azure DevOps PRs. Local `git` still works.

- [ ] **23. Forgejo / Gitea integration** · `4.2k lines` · _Clean_
      Forgejo and Gitea PR integration.
      _If removed:_ No in-app Forgejo/Gitea PRs. Local `git` still works.

- [ ] **24. TanStack Source integration** · `3.8k lines` · _Clean_
      TanStack Source forge integration.
      _If removed:_ No in-app TanStack Source PRs.

- [ ] **25. Bitbucket integration** · `3.8k lines` · _Clean_
      Bitbucket API login and PR integration.
      _If removed:_ No in-app Bitbucket PRs. Local `git` still works.

- [ ] **26. GitCafe integration** · `3.7k lines` · _Clean_
      GitCafe PR integration.
      _If removed:_ No in-app GitCafe PRs.

- [ ] **27. Cursor Origin integration** · `2.5k lines` · _Clean_
      Cursor Origin forge integration.
      _If removed:_ No in-app Cursor Origin PRs.

---

## Issue Trackers & Secrets (28–31)

- [ ] **28. Issues workbench** · `11k lines` · _Clean_
      The dedicated Issues page, issue detail panel, thread-to-issue linking, and issue MCP tools.
      _If removed:_ Also removes Linear (#29) and Jira (#30) for 20k lines saved total. Nothing else breaks.

- [ ] **29. Linear integration** · `7.4k lines` · _Clean_
      Syncing and linking Linear issues.
      _If removed:_ Jira still works if kept; if you cut Jira (#30) too, the Issues workbench (#28) has no backends left and goes too.

- [ ] **30. Jira integration** · `1.6k lines` · _Clean_
      Syncing and linking Jira issues.
      _If removed:_ Linear still works if kept; if you cut Linear (#29) too, the Issues workbench (#28) goes too.

- [ ] **31. 1Password secret provider** · `0.4k lines` · _Clean_
      Pulling secrets from 1Password vaults for agents on request (`Settings > Secrets`).
      _If removed:_ Removes the 1Password vault plugin and approval cards. Does not affect Understory's own OS keychain login tokens.

---

## Remote Access, Cloud & Sharing (32–38)

- [ ] **32. Connect Cloud & Clerk accounts** · `23k lines` · _Moderate_
      Cloud sign-in via Clerk, host enrollment, and managed remote tunnels.
      _If removed:_ Drops Clerk across all clients. Makes hosted web mode (#6) and the relay worker (#7) unnecessary. Local, LAN, Tailscale (#36), and SSH (#35) still work.

- [ ] **33. Peer Links, Environments Map & Thread Handoff** · `11k lines` · _Moderate_
      Linking multiple Understory servers together, the 5k-line visual Environments Map, and moving threads between machines.
      _If removed:_ Understory talks to one server at a time; linked-thread views in side chat (#48) no longer apply.

- [ ] **34. Guest read-only share links** · `2.6k lines` · _Clean_
      Creating public read-only links to share a thread with someone else.
      _If removed:_ No public `/guest` share URLs. Authenticated use is unaffected.

- [ ] **35. SSH remote server launcher** · `4.9k lines` · _Clean_
      Automatically launching and tunneling an Understory server on a remote machine over SSH.
      _If removed:_ You can still manually SSH port-forward a remote server yourself.

- [ ] **36. Tailscale auto-discovery** · `1.1k lines` · _Clean_
      Automatically detecting and exposing your server on a Tailscale tailnet.
      _If removed:_ You can still connect to your Tailscale IP manually; only auto-detection is removed.

- [ ] **37. WSL backend (Windows)** · `1.9k lines` · _Clean_
      Running the server inside Windows Subsystem for Linux from the Desktop app.
      _If removed:_ Windows-only feature; zero impact on macOS or Linux.

- [ ] **38. Prompt links** · `2.3k lines` · _Clean_
      Shareable deep-link URLs that open Understory with a prefilled prompt.
      _If removed:_ Drops "Copy prompt link" and prefilled URL landing pages. Normal thread creation is unaffected.

---

## Built-in Workbenches & Panels (39–51)

- [ ] **39. Pull Requests workbench** · `61k lines` · _Moderate_
      Full in-app PR list, PR detail/code review, stacked PRs, AI review guides, viewed-file checkboxes, and background PR/CI watchers.
      _If removed:_ Huge cut (61k lines, 35 RPCs, largest MCP toolkit). Local diff viewing (#40) still works, and agents can still use `gh` in the terminal. Auto-removed if you cut all 8 forges (#20–#27).

- [ ] **40. Diff & Code Review panel** · `28k lines` · _Moderate_
      The right-panel Diff viewer for local changes and turn diffs, with inline review comments.
      _If removed:_ You inspect diffs in your IDE or git instead. Checkpoint rollback (#70) loses its inline diff preview.

- [ ] **41. Built-in Terminal (Ghostty)** · `38k lines + 34 MB` · _Moderate_
      The interactive terminal drawer inside Understory (Ghostty WASM on web, native libghostty on mobile).
      _If removed:_ You use your own terminal app instead. Agents can still run shell commands normally—this only removes the user-facing terminal drawer.

- [ ] **42. Embedded Browser Preview** · `42k lines` · _Moderate_
      The built-in browser panel (Playwright headless browser + Electron webviews), DOM element picker, drawing annotations, video recording, mini-player, and device toolbar.
      _If removed:_ Also removes cookie import (#43) and virtual passkeys (#44), and drops Playwright. You just preview localhost sites in your normal browser instead.

- [ ] **43. Browser Preview: Cookie & password import** · `2.3k lines` · _Clean_
      Importing logged-in cookies from Chrome, Brave, or Arc into the embedded preview browser.
      _If removed:_ Removes the `browser-secret` native build step and Keychain cookie reading. You just sign in manually inside the preview browser if you keep #42.

- [ ] **44. Browser Preview: Virtual passkeys** · `0.6k lines` · _Clean_
      macOS Touch ID / virtual WebAuthn passkeys inside the embedded preview browser.
      _If removed:_ Drops `electron-webauthn`; only affects passkey logins inside the embedded preview.

- [ ] **45. Device Streaming (iOS/Android simulators)** · `21k lines + 11.5 MB` · _Clean_
      Streaming and controlling phone simulators inside Understory (local, SSH, Expo EAS, Simlock) plus 11.5 MB of 3D iPhone/iPad frames.
      _If removed:_ Drops 21k lines and 11.5 MB of 3D `.glb` models. You still run Xcode Simulator or Android Emulator directly outside Understory.

- [ ] **46. Desktop Snap-shot screen capture** · `12k lines` · _Clean_
      Global hotkey region/screen capture straight into chat (macOS, GNOME extension, Rust Hyprland, C++ KDE).
      _If removed:_ You just use normal macOS `Cmd+Shift+4` and paste screenshots into the composer.

- [ ] **47. File Browser & in-app Code Editor** · `18k lines` · _Moderate_
      The right-panel project file tree, file picker, code viewer, and inline file editor.
      _If removed:_ Also removes all 9 specialized file viewers (#52–#60) for 35k lines saved total. Does NOT stop agents from reading/editing files or `@file` mentions.

- [ ] **48. Side Chat & Linked Thread pane** · `0.8k lines` · _Clean_
      Opening a second thread side-by-side in the right panel.
      _If removed:_ One thread visible at a time.

- [ ] **49. Usage & Cost Analytics** · `16k lines` · _Clean_
      The `/usage` dashboard, token/cost transcript scanner, charts, and subscription quota gauges.
      _If removed:_ Drops background transcript scanning and rate-limit polling. Mobile usage widget (#94) loses its data source if kept.

- [ ] **50. Git Worktrees, Task Folders & Setup Scripts** · `10k lines` · _Deep_
      Giving each thread its own isolated git worktree, multi-repo task folders, and `undrstry.json` setup scripts.
      _If removed:_ Deep cut touching thread launch and git tooling. All threads run directly in your main repo checkout instead of isolated worktrees.

- [ ] **51. Inline HTML Render (agent widgets)** · `1.8k lines` · _Clean_
      Using headless Chrome on the server to render custom HTML cards returned by agents (`html_preview` tool).
      _If removed:_ Standard markdown in chat is unaffected.

---

## Heavy File Viewers inside the File Browser (52–60)

_All 9 require File Browser (#47). Cutting any of them keeps normal code, markdown, and PNG/JPG previews—removed formats just fall back to download / open in macOS._

- [ ] **52. Office documents viewer (Word, Excel, PowerPoint, ODF)** · `9.8k lines` · _Clean_
      Renders `.docx`, `.xlsx`, `.pptx`, and password-encrypted Office files using 5 `@betteroffice/*` libraries.
      _If removed:_ Drops 9.8k lines and 5 heavy Office packages. Office files open in your OS app instead.

- [ ] **53. EPUB e-book reader & narration** · `1.8k lines` · _Clean_
      Reads `.epub` books with audio narration inside the file panel.
      _If removed:_ `.epub` files open externally.

- [ ] **54. PDF viewer** · `1k lines` · _Clean_
      Custom in-app PDF viewer powered by `pdfjs-dist`.
      _If removed:_ Drops `pdfjs-dist`; PDFs open in Preview or browser.

- [ ] **55. Disk image / ISO viewer** · `0.7k lines` · _Clean_
      Inspects `.iso` and raw disk images inside the file panel.
      _If removed:_ Single-file cut; disk images open externally.

- [ ] **56. Binary / Hex & SQLite viewer** · `1k lines` · _Clean_
      Hex dump viewer and in-browser SQLite table browser (`sql.js` WASM).
      _If removed:_ Drops `sql.js`; binary and `.sqlite` files show basic info + download.

- [ ] **57. Jupyter Notebook viewer** · `0.3k lines` · _Clean_
      Renders `.ipynb` cells and outputs.
      _If removed:_ `.ipynb` files display as plain JSON.

- [ ] **58. Font viewer** · `0.1k lines` · _Clean_
      Previews `.ttf` / `.otf` / `.woff` fonts.
      _If removed:_ Font files open externally.

- [ ] **59. Audio player & HEIC/TIFF decoder** · `0.6k lines` · _Clean_
      In-panel audio playback and special decoders for `.heic` and `.tiff` images.
      _If removed:_ Drops `heic-to` and `tiff` packages. PNG, JPG, WebP, and SVG still preview normally.

- [ ] **60. Virtual CSV table & Large-text worker** · `1.7k lines` · _Clean_
      Spreadsheet grid for CSV/TSV files and chunked viewer for multi-MB text files.
      _If removed:_ CSVs display as plain text and huge files open externally.

---

## Automation, MCP & Session Tools (61–66)

- [ ] **61. Workflows (multi-step agent pipelines)** · `20k lines` · _Clean_
      Durable multi-step workflow engine, inbox, run feed, editor, CLI, and workflow skill.
      _If removed:_ Ultra-clean 20k-line cut (already behind a flag). Interactive threads are completely unaffected.

- [ ] **62. Scheduled Tasks & Webhooks** · `6.2k lines` · _Clean_
      Cron-like recurring agent runs and inbound webhook triggers.
      _If removed:_ Removes the scheduler, webhook endpoint, and Settings > Scheduled Tasks.

- [ ] **63. Understory MCP Server & Upstream MCP Gateway** · `23k lines` · _Moderate_
      Understory's built-in `/mcp` server (17 toolkits letting agents control Understory) plus centralized proxying/OAuth for external MCP servers.
      _If removed:_ Also removes MCP Apps (#64), Inline HTML Render (#51), and Milestones (#93). Agents still use their own native CLI MCP configs normally—they just can't call Understory-specific MCP tools.

- [ ] **64. MCP Apps (interactive tool iframes)** · `2.4k lines` · _Clean_
      Sandboxed HTML micro-apps returned by MCP tools inside chat.
      _If removed:_ Normal text/JSON MCP tool results still work.

- [ ] **65. Provider CLI auto-installer & updater** · `4k lines` · _Clean_
      Installing and updating vendor CLIs (Claude, Codex, etc.) from inside Understory.
      _If removed:_ You install/update your CLIs yourself via `brew`/`npm`.

- [ ] **66. Agent Session Scanner & Importer** · `3.6k lines` · _Clean_
      Scanning `~/.claude`, `~/.codex`, etc. to import old terminal sessions into Understory.
      _If removed:_ You can't import prior CLI transcripts; existing Understory threads are untouched.

---

## Voice & Speech (67–69)

- [ ] **67. Voice Dictation (Speech-to-Text)** · `16k lines` · _Clean_
      Built-in mic dictation into the composer using server speech workers, Apple Speech Swift helper, and native C++ audio.
      _If removed:_ Also removes mobile voice modules (#69) and drops `apple-speech` and `audio-cpp`. macOS built-in dictation (tap Fn twice) still works in any text box.

- [ ] **68. Read-Aloud (Text-to-Speech)** · `4.3k lines` · _Clean_
      Reads assistant replies aloud, including spoken math via `speech-rule-engine`.
      _If removed:_ Drops `speech-rule-engine` and all read-aloud buttons/bars. Independent of #67.

- [ ] **69. Mobile native voice modules** · `5.9k lines` · _Clean_
      Native iOS/Android speech transcription bridges for the mobile apps.
      _If removed:_ Auto-removed if you cut Voice Dictation (#67) or both mobile apps (#1 & #2).

---

## Chat, Composer & Sidebar Conveniences (70–83)

- [ ] **70. Turn Checkpoints & Rollback** · `3.5k lines` · _Moderate_
      Automatically saves a hidden git snapshot after every agent turn so you can rewind edits with one click.
      _If removed:_ Less git overhead per turn, but you undo agent edits with normal git commands instead.

- [ ] **71. Context Handoff & Idle Compaction** · `1k lines` · _Clean_
      Handing a long thread's summary to a fresh thread, plus beta auto-compaction for idle Claude sessions.
      _If removed:_ You start new threads or run `/compact` manually.

- [ ] **72. Thread Forking** · `0.2k lines` · _Clean_
      Branching a conversation mid-thread into a separate copy.
      _If removed:_ Tiny cut; simplifies the thread action menu.

- [ ] **73. Multi-Model Simultaneous Send** · `0.3k lines` · _Clean_
      Sending the same prompt to multiple models/providers at once.
      _If removed:_ Composer always sends to one model at a time.

- [ ] **74. Composer Draft Stash** · `1.4k lines` · _Clean_
      Saving multiple stashed prompt drafts per thread.
      _If removed:_ Your current unsent draft still auto-saves; only the multi-stash drawer is removed.

- [ ] **75. Queued Runs & Held Send** · `1.6k lines` · _Moderate_
      Stacking up follow-up prompts while an agent is mid-turn and editing queued messages.
      _If removed:_ You wait for the current turn to finish (or interrupt it) before sending the next prompt.

- [ ] **76. Settle & Snooze** · `2.8k lines` · _Moderate_
      Inbox-zero workflow for settling threads, setting custom snooze timers, and browsing an older-settled shelf.
      _If removed:_ Threads just live in your normal active/archived sidebar list.

- [ ] **77. Saved Sidebar Views** · `0.8k lines` · _Clean_
      Saving custom filter presets in the sidebar header.
      _If removed:_ Standard project/thread sidebar stays intact.

- [ ] **78. Timeline Minimap** · `0.6k lines` · _Clean_
      The scrubbable minimap scrollbar beside long chat timelines.
      _If removed:_ Normal scrolling stays; removes extra scroll-tracking work.

- [ ] **79. Custom Find-in-Thread (`Cmd+F`)** · `3.2k lines` · _Clean_
      Custom in-thread search bar that searches off-screen virtualized messages.
      _If removed:_ Browser native `Cmd+F` only searches messages currently scrolled into view.

- [ ] **80. Assistant Citations & Selection Toolbar** · `2.2k lines` · _Clean_
      Highlighting assistant text to attach quoted citation chips or inline comments into the composer.
      _If removed:_ Normal copy/paste works as usual.

- [ ] **81. Mermaid Diagrams & KaTeX Math** · `0.8k lines` · _Clean_
      Rendering Mermaid diagrams (`pele`) and LaTeX math equations (`katex`) inside chat replies.
      _If removed:_ Drops both libraries; diagrams and equations show as plain code blocks. Math read-aloud (#68) loses math formatting if kept.

- [ ] **82. Markdown Image Galleries** · `0.9k lines` · _Clean_
      Lightbox carousel for browsing images inside replies.
      _If removed:_ Images still render inline in chat.

- [ ] **83. Subagent Bar & Proposed Plan Cards** · `1.1k lines` · _Moderate_
      Dedicated status strip for running subagents and structured Approve/Reject plan cards.
      _If removed:_ Subagent activity and plans fall back to plain work-log / markdown items.

---

## Upstream Leftovers, Enterprise & System Polish (84–97)

- [ ] **84. Upstream Bug Triage** · `1.2k lines` · _Clean_
      Clones pingdotgg's upstream repo to file bug reports against T3 Code.
      _If removed:_ Zero value in a personal fork; completely safe to cut.

- [ ] **85. Upstream Feedback Submission** · `1.4k lines` · _Clean_
      Packages scrubbed traces and user feedback to send to upstream maintainers.
      _If removed:_ Zero value in a personal fork; completely safe to cut.

- [ ] **86. GitHub Star Prompt** · `0.3k lines` · _Clean_
      In-app popup asking you to star the upstream repo on GitHub (also the sole user of `canvas-confetti`).
      _If removed:_ Drops the nag and `canvas-confetti`. Completely safe to cut.

- [ ] **87. Mobile App Store Showcase Mode** · `1k lines` · _Clean_
      Automated App Store promo screenshot harness inside the mobile app.
      _If removed:_ Upstream marketing tool; safe to cut even if keeping mobile (#2).

- [ ] **88. Enterprise Managed Policy** · `2.3k lines` · _Clean_
      IT admin policy enforcement that halts the server if machine-wide rules fail.
      _If removed:_ Enterprise MDM feature with no use on a personal machine.

- [ ] **89. Telemetry, OTLP Tracing & Rust Resource Monitor** · `12k lines` · _Moderate_
      Product analytics, OpenTelemetry tracing, `trace` CLI, live diagnostics charts, and the Rust `resource-monitor` binary.
      _If removed:_ Eliminates the Cargo/Rust build requirement on dev start and drops Settings > Diagnostics. Standard logs stay.

- [ ] **90. Non-English Translations (11 Locales)** · `2.2k lines + 15.6 MB` · _Moderate_
      11 translated UI catalogs (`gt-react` / `gt-i18n`) totaling 15.6 MB of committed JSON.
      _If removed:_ App stays English-only, drops 15.6 MB of JSON, and stops `i18n:check` friction on every copy change.

- [ ] **91. Custom Theme Editor & VS Code / OpenVSX Theme Importer** · `9.4k lines` · _Clean_
      Visual CSS theme editor, OpenVSX theme marketplace search, VS Code theme import, and theme CLI/MCP tools.
      _If removed:_ Keeps Understory's built-in dark and light themes; drops all custom theme import/editing plumbing.

- [ ] **92. Auto-Updater, Nightly Channel & Rollback Launcher** · `5.1k lines` · _Moderate_
      Self-updating desktop/server binaries from upstream releases, nightly channel switcher, and trial-start rollback launcher.
      _If removed:_ Prevents upstream auto-updates from clobbering your own local git build.

- [ ] **93. Milestones Event Feed** · `0.7k lines` · _Clean_
      Internal pub/sub buffer used only by MCP orchestrator polling.
      _If removed:_ Auto-removed if you cut the MCP server (#63).

- [ ] **94. Mobile Home-Screen Widgets & iOS Live Activities** · `5.7k lines` · _Clean_
      iOS home-screen usage widget and Dynamic Island live agent status.
      _If removed:_ Auto-removed if you cut both mobile apps (#1 & #2); cutting standalone simplifies iOS Xcode targets.

- [ ] **95. Mobile OS Share Extensions** · `2.1k lines` · _Clean_
      iOS/Android Share Sheet extension to share links or text into Understory.
      _If removed:_ Auto-removed if you cut both mobile apps (#1 & #2); cutting standalone removes an extra iOS app extension.

- [ ] **96. OS Notifications, Dock Badge & Background Announcer** · `0.8k lines` · _Clean_
      Native OS turn-completion popups, dock unread badge, and screen-reader background announcements.
      _If removed:_ No OS popups or dock badge when a background turn finishes.

- [ ] **97. Quit-Hold Overlay & Trackpad History Swipe** · `0.8k lines` · _Clean_
      Hold-Cmd-Q quit confirmation banner and two-finger trackpad back/forward swipe overlay.
      _If removed:_ `Cmd+Q` quits immediately and removes custom swipe navigation.
