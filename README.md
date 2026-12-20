<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/readme/logo-dark.png" />
    <source media="(prefers-color-scheme: light)" srcset="./assets/readme/logo-light.png" />
    <img src="./assets/readme/logo-light.png" width="140" height="140" alt="Understory: the Recluse Studio spider with a U" />
  </picture>
</p>

<h1 align="center">Understory</h1>

<p align="center"><b>A calm place to supervise many local AI coding agents, where only the thing waiting on you moves.</b></p>

<p align="center">
  <a href="https://github.com/recluse-studio/understory/releases/latest/download/Understory-mac-arm64.dmg"><img alt="Download for macOS, Apple Silicon" src="https://img.shields.io/badge/Download-macOS%20Apple%20Silicon-2f5d50?style=for-the-badge&logo=apple&logoColor=white" /></a>
  <a href="https://github.com/recluse-studio/understory/releases/latest/download/Understory-mac-x64.dmg"><img alt="Download for macOS, Intel" src="https://img.shields.io/badge/Download-macOS%20Intel-2f5d50?style=for-the-badge&logo=apple&logoColor=white" /></a>
  <br />
  <a href="https://github.com/recluse-studio/understory/releases/latest/download/Understory-linux-x86_64.AppImage"><img alt="Download for Linux, x86_64" src="https://img.shields.io/badge/Download-Linux%20x86__64-3d4a45?style=for-the-badge&logo=linux&logoColor=white" /></a>
  <a href="https://github.com/recluse-studio/understory/releases/latest/download/Understory-windows-x64.exe"><img alt="Download for Windows, x64" src="https://img.shields.io/badge/Download-Windows%20x64-3d4a45?style=for-the-badge&logo=windows&logoColor=white" /></a>
</p>

<p align="center">
  <a href="https://github.com/recluse-studio/understory/releases/latest">All downloads</a> ·
  <a href="./docs/user/README.md">User guide</a> ·
  <a href="#build-from-source">Build from source</a>
</p>

## Attribution

Understory is an unofficial fork based on the T3 Code source code. It is not affiliated with or endorsed by T3 Tools, Inc. The original code is shared under the MIT License, Copyright (c) 2026 T3 Tools Inc.; see [LICENSE](./LICENSE).

<p align="center">
  <img src="./assets/readme/screenshot-threads.png" width="960" alt="Understory showing several agent threads in the sidebar, with finished work marked Done and settled" />
</p>

Understory runs a server on the computer that holds your code and agent CLIs. Desktop, web, and phone clients connect to that server, so you can start threads, review work, and answer approvals from one place.

It is for people who already use coding agents and want to watch several of them without living in each agent's own interface. Understory does not resell model tokens. You bring the agents and subscriptions you already have.

The macOS downloads are signed with a Developer ID certificate issued to Andrew Wiberg and notarized by Apple. On Linux, run `chmod +x Understory-linux-x86_64.AppImage`, then open it. The Windows download is unsigned for now, so SmartScreen may warn; choose **More info**, then **Run anyway**.

## A calm kind of attention

Understory follows Recluse Studio's Poise approach to calm computing. The screen stays quiet while work goes on, and it asks for you only when it needs you.

- **Only the thing waiting on you moves.** When an agent needs an answer or an approval, its row breathes gently. Nothing else competes for your eye.
- **Routine work finishes quietly.** Threads that finish on their own settle into the sidebar and are marked Done, without banners or celebration.
- **Failures show quietly and are never hidden.** A stopped or failed thread keeps a quiet, visible mark, so you can find it when you look without being interrupted.
- **Status stays at the edge.** Progress and state sit in the sidebar and the edges of the window, out of the way of the work itself.

<p align="center">
  <img src="./assets/readme/screenshot-approval.png" width="960" alt="A thread waiting for approval to write a file, with its row marked in the sidebar" />
</p>

<p align="center"><sub>A thread waiting on your approval. The row that needs you is the one that asks.</sub></p>

<p align="center">
  <img src="./assets/readme/screenshot-question.png" width="960" alt="An agent asking a question in a thread, with other threads listed quietly in the sidebar" />
</p>

<p align="center"><sub>An agent asking a question. Other threads stay quiet in the sidebar.</sub></p>

## What it does

- **Many agents, one place.** Supervise threads from several agents and projects side by side.
- **Your own agents.** Built-in providers are Claude Code, Codex, Grok Build, OpenCode, Google Antigravity, Pi, and Muse Code. Claude Code and Codex are enabled by default; turn on the others in **Settings → Providers**.
- **Desktop, web, and phone.** Use the Electron desktop app on macOS, Windows, and Linux, the web app served by the Understory server, or a phone client paired with a running server.
- **Work from anywhere you can reach the host.** Other devices pair over a local network, Tailscale, or desktop-managed SSH. See [remote access](./docs/user/remote-access.md).
- **Approvals you control.** Choose how much an agent may do on its own. See [permission modes](./docs/user/permission-modes.md).

The host has to stay awake while other devices use it. For unattended machines, see [background service](./docs/user/background-service.md). Setup steps for providers are in [Install Understory](./docs/user/install.md#providers).

Understory is published by Recluse Studio at [github.com/recluse-studio/understory](https://github.com/recluse-studio/understory). Report problems in [this repository's issues](https://github.com/recluse-studio/understory/issues).

## Build from source

Install [Vite+](https://viteplus.dev/guide/). The `vp` command provides the Node version pinned in `package.json`:

```sh
curl -fsSL https://vite.plus | bash
# Windows PowerShell: irm https://vite.plus/ps1 | iex
```

Clone the repository. On Windows, enable long paths so `.repos/` checks out cleanly:

```sh
git clone https://github.com/recluse-studio/understory.git
cd understory
```

```powershell
git clone -c core.longpaths=true https://github.com/recluse-studio/understory.git
cd understory
```

From the repository root:

```sh
vp i
vp run dev
```

Open the pairing URL that the dev runner prints. The bare origin does not authenticate a new browser.

Useful variants:

- `vp run dev:desktop` starts the Electron app
- `vp run dev:server` and `vp run dev:web` start one side
- `vp run dev --share` exposes the web port over Tailscale and prints a pairing URL

To run agent turns, install and sign in to a provider on the host, for example [Claude Code](https://claude.com/product/claude-code) (`claude auth login`) or [Codex CLI](https://developers.openai.com/codex/cli) (`codex login`). You can [exercise approvals and questions without model credits](./docs/operations/00_development.md#approvals-and-questions-without-model-credits). The [development guide](./docs/operations/00_development.md) covers ports, test data, and desktop artifacts. Mobile builds are documented in [apps/mobile](./apps/mobile/README.md) and [apps/mobile-nitro](./apps/mobile-nitro/README.md).

Some internal names still use `undrstry` for compatibility with existing installs: `@undrstrytools/*` packages, the `undrstry` command, the `~/.undrstry` data folder, and `UNDRSTRYCODE_*` environment variables.

The server can send product usage events. Disable them with `UNDRSTRYCODE_TELEMETRY_ENABLED=false` or `DO_NOT_TRACK=1`. See [product usage data](./docs/user/telemetry.md).

## Documentation

- [User guide](./docs/user/README.md)
- [Remote access from a phone or another machine](./docs/user/remote-access.md)
- [Permission modes](./docs/user/permission-modes.md)
- [Source control](./docs/user/source-control.md)
- [Connect outside agents over MCP](./docs/user/outside-agents.md)
- [Architecture overview](./docs/internals/01_architecture.md)

[All docs](./docs/README.md) has the full list.

## License

The source code and documentation in this repository are licensed under the [MIT License](./LICENSE). [LICENSE](./LICENSE) keeps the original copyright notice and adds Recluse Studio's notice for Understory's changes. Include that copyright notice and permission notice with copies or substantial portions of the software.

The MIT License does not grant rights to names, logos, or other branding. The Recluse Studio name, the Understory name, and the Recluse spider artwork belong to Recluse Studio.
