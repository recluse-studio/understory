<p align="center">
  <img src="./assets/understory/understory-spider-master.png" width="128" height="128" alt="Understory: the Recluse Studio spider with a U" />
</p>

<h1 align="center">Understory</h1>

<p align="center">A Recluse Studio control plane for coding agents.</p>

> [!IMPORTANT]
> **Understory is an unofficial fork based on the Understory source code.** It is not affiliated with, endorsed by, sponsored by, or maintained by Undrstry Tools, Inc. "Understory", "Undrstry Connect", "Undrstry Tools", and the Undrstry logos are trademarks of Undrstry Tools, Inc. The official project lives at [github.com/pingdotgg/undrstrycode](https://github.com/pingdotgg/undrstrycode). Please send Understory bugs to [this repository](https://github.com/recluse-studio/understory/issues), not to the Understory maintainers. See [NOTICE.md](./NOTICE.md).

Understory runs the coding agents on your machine and gives them one interface on desktop, web, and phone. It works with the agents you are already signed in to, including Claude Code, Codex, OpenCode, Cursor, Grok, Antigravity, Kiro, Pi, Muse Code, fx, and any [ACP](./docs/user/providers-acp.md) agent.

## What Understory changes

Understory tracks upstream Understory closely. The changes so far are identity changes:

- **Name.** The app calls itself Understory wherever a person reads its name: window titles, menus, settings, notifications, command-line messages, user documentation, and every translated language.
- **Icon.** The app icon and in-app mark are the Recluse Studio spider with a U, built from the studio's spider master. No Undrstry logo, wordmark, or icon artwork is used, and the Undrstry blueprint and night-sky icon backgrounds are gone.
- **Notices.** This README, [NOTICE.md](./NOTICE.md), and the fork notes at the top of [CONTRIBUTING.md](./CONTRIBUTING.md) and [SECURITY.md](./SECURITY.md).

Internal names stay as upstream wrote them, so upstream changes merge cleanly. These include the `@undrstrytools/*` package names, the `undrstry` command, the `~/.undrstry` data folder (the "Undrstry home"), `UNDRSTRYCODE_*` environment variables, app bundle identifiers, and code comments. These are code identifiers, not branding.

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

You also need one agent installed and signed in, for example [Claude Code](https://claude.com/product/claude-code) (`claude auth login`) or [Codex CLI](https://developers.openai.com/codex/cli) (`codex login`). The [development runbook](./docs/operations/00_development.md) covers ports, test data, and dev containers.

Do not install the `undrstry` npm package, run the `undrstry.codes` install scripts, or use the Understory app store listings to get Understory. Those install official Understory.

## Services that still belong to Undrstry

Some features call services that Undrstry Tools, Inc. runs. Understory has not replaced them, so they behave as they do in Understory:

- **Undrstry Connect** remote access uses Undrstry's relay and account service, and Undrstry's terms apply.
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

When upstream adds new user-facing text that names Understory, rename it in the new strings and regenerate the translation catalogs with `vp run i18n:generate` in `apps/web`, `apps/mobile`, and `apps/desktop`.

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
