# Install Understory

Understory runs coding agents on your computer (or server) and lets you control them from the desktop app, web app, or mobile app. Install Understory on the machine where your agents will run first.

## Requirements

You need at least one installed, authenticated coding agent (provider) before starting a thread. You can launch Understory first and set up providers from the [Welcome page](./welcome-page.md) or **Settings → Providers**.

## Command line

Build Understory from the source checkout using the [installation guide](../../README.md#install). The web app runs on that computer. Open the pairing URL printed at startup.

If you already have the `undrstry` command from an Understory build, run it on the computer that hosts your projects.

| Task                          | Command                                                                       |
| ----------------------------- | ----------------------------------------------------------------------------- |
| Start server and open web app | `undrstry` (or `undrstry ./my-project`)                                       |
| Start server without browser  | `undrstry serve`                                                              |
| Set up remote access          | `undrstry up` ([Remote access](./remote-access.md))                           |
| Run in the background         | `undrstry service install` ([Background service](./background-service.md))    |
| Reclaim database space        | `undrstry doctor` ([Details](./background-service.md#reclaim-database-space)) |
| Uninstall                     | `undrstry uninstall`                                                          |

If `undrstry` reports a server is already running, connect with `undrstry pair` or pass a separate `--base-dir`. Run `undrstry --help` for all commands.

## Desktop app

Use the [desktop build instructions](../operations/00_development.md#desktop-artifacts) for your platform. The desktop app can run a local server and connect directly to other machines.

### The `undrstry` command

The desktop app bundles `undrstry` and sets it up on first launch (manage anytime under **Settings → About → undrstry command**). Use **Add to PATH** if needed, then open a new terminal.

- **Open a folder in the running desktop app**: Run `undrstry app` (or `undrstry app ../my-project`) from a terminal, or drag folders from your file manager onto the desktop sidebar.

## Mobile app

Pair an Understory build on iOS or Android with the computer running your agents. Open a fresh pairing link or scan its QR code. See [remote access](./remote-access.md).

## Providers

Open **Settings → Providers** (web or desktop), select the environment, and enable the providers you use. Installation and sign-in always happen on the **environment's machine**.

| Provider        | Install and authenticate                                                                                                                | Guide                                     |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------- |
| **Codex**       | **Set up** on the Welcome page installs [Codex CLI](https://developers.openai.com/codex/cli) and signs in, or run `codex login`.        | [Codex](./providers-codex.md)             |
| **Claude**      | **Set up** on the Welcome page installs [Claude Code](https://claude.com/product/claude-code) and signs in, or run `claude auth login`. | [Claude](./providers-claude.md)           |
| **Grok Build**  | Enable Grok Build and sign in in Settings, or set `CURSOR_API_KEY`.                                                                     | [Grok Build](./providers-grok.md)         |
| **Antigravity** | **Set up** on the Welcome page installs Google's CLI (or the managed runtime) and signs in with Google.                                 | [Antigravity](./providers-antigravity.md) |
| **OpenCode**    | Install [OpenCode](https://opencode.ai) and run `opencode auth login`.                                                                  | [OpenCode](./providers-opencode.md)       |
| **Pi**          | Install [Pi](./providers-pi.md) (Node.js 22.19+) and run `pi` → `/login`.                                                               | [Pi](./providers-pi.md)                   |
| **Muse Code**   | Install [Muse Code](https://dev.meta.ai/docs/muse-code) and run `muse login`.                                                           | [Muse Code](./providers-muse.md)          |

- **Binary path**: If a CLI isn't on the server's `PATH` (common with version managers), set **Binary path** in the provider's settings.
- **Updates**: Click **Update now** on outdated provider cards (supports Homebrew, mise `latest`, npm/pnpm/Yarn/Bun/Volta/Vite+, or the CLI's own updater; update Nix, Chocolatey, or pinned mise installs manually).
- **Multiple instances**: Add extra provider instances for separate accounts, API keys, or custom endpoints (mark secret env vars as sensitive).

### Provider check timeouts

If a working CLI times out during Understory's readiness check, increase its probe deadline (in milliseconds) in the server's environment (or systemd override / `service.env`) and restart:

```bash
UNDRSTRYCODE_CODEX_PROBE_TIMEOUT_MS=60000 UNDRSTRYCODE_CLAUDE_PROBE_TIMEOUT_MS=60000 undrstry serve
```

| Provider    | Environment variable                        |
| ----------- | ------------------------------------------- |
| Codex       | `UNDRSTRYCODE_CODEX_PROBE_TIMEOUT_MS`       |
| Claude      | `UNDRSTRYCODE_CLAUDE_PROBE_TIMEOUT_MS`      |
| Grok Build  | `UNDRSTRYCODE_CURSOR_PROBE_TIMEOUT_MS`      |
| Antigravity | `UNDRSTRYCODE_ANTIGRAVITY_PROBE_TIMEOUT_MS` |
| Pi          | `UNDRSTRYCODE_PI_PROBE_TIMEOUT_MS`          |
| Muse Code   | `UNDRSTRYCODE_MUSE_PROBE_TIMEOUT_MS`        |
| OpenCode    | `UNDRSTRYCODE_OPENCODE_PROBE_TIMEOUT_MS`    |

## Next steps

- [User guide index](./README.md): overview of how Understory works.
- [Working with threads](./thread-sidebar.md): start tasks and organize parallel work.
- [Permission modes](./permission-modes.md): control when agents ask before acting.
- [Remote access](./remote-access.md): connect from another device.
- [Updating Understory](./updating.md): keep apps, servers, and providers up to date.
