<p align="center">
  <img src="./assets/understory/understory-spider-master.png" width="128" height="128" alt="Understory: the Recluse Studio spider with a U" />
</p>

<h1 align="center">Understory</h1>

<p align="center">A Recluse Studio app for supervising coding agents on your own machines.</p>

Understory runs a server on the computer that holds your code and agent CLIs. Desktop, web, and phone clients connect to that server so you can start threads, review work, and answer approvals from one place.

It is for people who already use coding agents and want to watch several of them without living in each agent's own interface. Understory does not resell model tokens. You bring the agents and subscriptions you already have.

Understory is published by Recluse Studio at [github.com/recluse-studio/understory](https://github.com/recluse-studio/understory). Report problems in [this repository's issues](https://github.com/recluse-studio/understory/issues).

## Calm attention

Understory follows Recluse Studio's Poise approach to calm computing. Status stays at the edge of the screen until you choose to look at it. Waiting indicators settle instead of looping forever. The interface is in English. The app icon is the Recluse Studio spider with a U.

## Agents

Understory drives agents installed on the host. Built-in providers are:

- Claude Code
- Codex
- Grok Build
- OpenCode
- Google Antigravity
- Pi
- Muse Code

Claude Code and Codex are enabled by default. The others can be turned on in **Settings → Providers**. You need at least one installed, signed-in agent before a thread can run. Setup steps are in [Install Understory](./docs/user/install.md#providers).

## Platforms

- **Desktop.** Electron app for macOS, Windows, and Linux. It can run a local server and connect to other machines.
- **Web.** Served by the Understory server on the host.
- **Phone.** A React Native client and a separate Nitro client for iOS and Android, built from source and paired with a running server.

The host has to stay awake while other devices use it. For unattended machines, see [background service](./docs/user/background-service.md).

Other devices pair over a reachable local network, Tailscale, or desktop-managed SSH. See [remote access](./docs/user/remote-access.md).

There are no app store listings. Desktop installers are published as GitHub Releases after a version tag is pushed.

<p align="center">
  <a href="https://github.com/recluse-studio/understory/releases/latest/download/Understory-mac-arm64.dmg">
    <img alt="Download Understory for macOS Apple Silicon" src="https://img.shields.io/badge/macOS-Apple%20Silicon-2f5d50" />
  </a>
  <a href="https://github.com/recluse-studio/understory/releases/latest/download/Understory-mac-x64.dmg">
    <img alt="Download Understory for macOS Intel" src="https://img.shields.io/badge/macOS-Intel-2f5d50" />
  </a>
  <a href="https://github.com/recluse-studio/understory/releases/latest/download/Understory-linux-x86_64.AppImage">
    <img alt="Download Understory for Linux AppImage" src="https://img.shields.io/badge/Linux-AppImage-2f5d50" />
  </a>
  <a href="https://github.com/recluse-studio/understory/releases/latest/download/Understory-windows-x64.exe">
    <img alt="Download Understory for Windows" src="https://img.shields.io/badge/Windows-x64-2f5d50" />
  </a>
</p>

These buttons use the stable download names:

- macOS Apple Silicon: [Understory-mac-arm64.dmg](https://github.com/recluse-studio/understory/releases/latest/download/Understory-mac-arm64.dmg)
- macOS Intel: [Understory-mac-x64.dmg](https://github.com/recluse-studio/understory/releases/latest/download/Understory-mac-x64.dmg)
- Linux x86_64: [Understory-linux-x86_64.AppImage](https://github.com/recluse-studio/understory/releases/latest/download/Understory-linux-x86_64.AppImage)
- Windows x64: [Understory-windows-x64.exe](https://github.com/recluse-studio/understory/releases/latest/download/Understory-windows-x64.exe)

Those links work only after a release exists. Until then, build from source.

On Linux, `chmod +x Understory-linux-x86_64.AppImage`, then run it. Windows builds are unsigned for now, so SmartScreen may warn.

## Install from source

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
