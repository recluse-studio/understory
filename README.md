<p align="center">
  <img src="./assets/understory/understory-spider-master.png" width="128" height="128" alt="Understory: the Recluse Studio spider with a U" />
</p>

<h1 align="center">Understory</h1>

<p align="center">A Recluse Studio control plane for coding agents.</p>

> [!IMPORTANT]
> **Understory is an unofficial fork based on the Understory source code.** It is not affiliated with, endorsed by, sponsored by, or maintained by Undrstry Tools, Inc. "Understory", "Undrstry Connect", "Undrstry Tools", and the Undrstry logos are trademarks of Undrstry Tools, Inc. The official project lives at [github.com/pingdotgg/undrstrycode](https://github.com/pingdotgg/undrstrycode). Please send Understory bugs to [this repository](https://github.com/recluse-studio/understory/issues), not to the Understory maintainers. See [NOTICE.md](./NOTICE.md).

Understory runs coding agents on your machine and gives them one interface on desktop, web and phone. You can use agents you already have signed in, including Claude Code, Codex, OpenCode, Cursor, Antigravity, Pi and Muse Code.

## What Understory changes

- **Hosting.** The server runs on your computer and serves the web app. Pair other devices directly over a reachable network or use Tailscale or SSH for remote access.
- **Language.** The interface is in English. [Local formatting helpers](./docs/internals/14_i18n.md) handle messages and plurals.
- **Icon.** The app icon and in-app mark are the Recluse Studio spider with a U, built from the studio's spider master. No Undrstry logo, wordmark, or icon artwork is used, and the Undrstry blueprint and night-sky icon backgrounds are gone.
- **Notices.** This README, [NOTICE.md](./NOTICE.md), and the fork notes at the top of [CONTRIBUTING.md](./CONTRIBUTING.md) and [SECURITY.md](./SECURITY.md).

For compatibility with existing installs, the code keeps the `@undrstrytools/*` package names, the `undrstry` command, the `~/.undrstry` data folder, `UNDRSTRYCODE_*` environment variables and app bundle identifiers.

## Install

Understory does not publish release builds or app store listings yet. Build it from source.

1. Install [Vite+](https://viteplus.dev/guide/), which provides the pinned Node version:

   ```sh
   curl -fsSL https://vite.plus | bash
   ```

2. Clone and start the development build:

   ```sh
   git clone https://github.com/recluse-studio/understory.git
   cd understory
   vp i
   vp run dev
   ```

3. Open the pairing URL that the dev runner prints.

To run agent turns, install and sign in to a provider such as [Claude Code](https://claude.com/product/claude-code) (`claude auth login`) or [Codex CLI](https://developers.openai.com/codex/cli) (`codex login`). You can [exercise approvals and questions without model credits](./docs/operations/00_development.md#approvals-and-questions-without-model-credits) using local browser tests. The [development guide](./docs/operations/00_development.md) covers ports, test data and dev containers.

Do not install the `undrstry` npm package, run the `undrstry.codes` install scripts, or use the Understory app store listings to get Understory. Those install official Understory.

## Services that still belong to Undrstry

- **Usage analytics** go to Undrstry's analytics endpoint by default. Set `UNDRSTRYCODE_TELEMETRY_ENABLED=false` to turn them off.
- **Feedback reports** that you approve inside the app go to the Undrstry team.

[NOTICE.md](./NOTICE.md) has the details.

## Keeping up with upstream

The `main` branch follows `pingdotgg/undrstrycode` `main`. To pull in upstream changes:

```sh
git remote add upstream https://github.com/pingdotgg/undrstrycode.git
git fetch upstream
git merge upstream/main
```

Review upstream changes for the fork’s branding and self-hosted configuration. Edit English text in the source and run focused checks for the affected clients.

## Documentation

- [Remote access from a phone or another machine](./docs/user/remote-access.md)
- [Permission modes](./docs/user/permission-modes.md)
- [Source control](./docs/user/source-control.md)
- [Connect outside agents over MCP](./docs/user/outside-agents.md)
- [Architecture overview](./docs/internals/01_architecture.md)

[All docs](./docs/README.md) has the full list. Some documentation still describes official Understory downloads and services; for Understory, build from source as shown above.

## License

The source code is licensed under the [MIT License](./LICENSE). The original copyright notice of Undrstry Tools, Inc. is kept as the license requires, alongside the Recluse Studio notice for Understory's changes.

The MIT License covers source code only. It grants no rights to Undrstry Tools, Inc.'s trademarks; see upstream's [TRADEMARK.md](./TRADEMARK.md). The Recluse Studio name, the Understory name, and the Recluse spider artwork are Recluse Studio's.
