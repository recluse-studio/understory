# CLI reference (`undrstry`)

The `undrstry` command runs and manages Understory servers, background services, remote access, threads, workflows, and diagnostics. Run `undrstry --help` or `undrstry <command> --help` for full flags.

See [Install Understory](./install.md#command-line) for installation (`curl -fsSL https://undrstry.codes/install.sh | sh`, `irm https://undrstry.codes/install.ps1 | iex`, or `npx undrstry@latest`).

## Running and connecting

| Command                              | Description                                                                                                                            |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| `undrstry [path]` / `undrstry start` | Start a foreground server and open the web app (optionally in a project directory).                                                    |
| `undrstry serve`                     | Start the server without opening a browser (`--lan`, `--tailscale-serve`, `--host`, `--port`, `--base-dir`).                           |
| `undrstry app [path]`                | Open a directory as a project/thread in the running desktop app.                                                                       |
| `undrstry up`                        | Interactive setup for remote access (Undrstry Connect and/or LAN) plus background service (`--connect`, `--lan`, `--no-lan`, `--yes`). |
| `undrstry connect`                   | Manage Undrstry Connect (`undrstry connect`, `--for <email>`, `request`, `status`, `login`, `logout`, `link`, `unlink`).               |
| `undrstry status`                    | Show how other devices can reach this host (`--json`).                                                                                 |
| `undrstry pair`                      | Generate a one-time pairing URL / QR code (`--tailscale`, `--scope <scope>`).                                                          |

## Background service and updates

| Command                                   | Description                                                                                                                                         |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `undrstry service`                        | Manage the background service (`install`, `status`, `restart`, `uninstall`, `protect [--undo]`). See [Background service](./background-service.md). |
| `undrstry update [version]`               | Update `undrstry` and the service (`--channel nightly`, `--allow-downgrade`, `--yes`).                                                              |
| `undrstry install` / `undrstry uninstall` | Install or remove the `undrstry` launcher and background service (keeps `~/.undrstry/userdata`).                                                    |

## Threads, projects, and workflows

| Command             | Description                                                                                                                                                                                                         |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `undrstry thread`   | Script threads on the host (`start`, `send`, `show`, `list`; supports `--wait`, `--json`, `--worktree`, `--provider`, `--model`, `--option`). See [Host scripts](./outside-agents.md#host-scripts-undrstry-thread). |
| `undrstry project`  | Manage projects on the host (e.g. `undrstry project add <path> --track <folder>`).                                                                                                                                  |
| `undrstry workflow` | Start and steer durable workflows (`start`, `list`, `show`, `resume`, `cancel`, `questions`, `signal`, `withdraw`, `hooks`, `store`). See [Workflows](./workflows.md).                                              |

## Environments, auth, themes, and policy

| Command                | Description                                                                                                                                                                                 |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `undrstry environment` | Name this environment on every device (`undrstry environment name "Big Box"`, `--reset`), or link peer environments (`link <addr> --pairing-code <code> --access <mode>`, `--from <file>`). |
| `undrstry auth`        | Manage pairing codes, sessions, and Undrstry Connect device approvals (`pairing create`, `session list/revoke/issue`, `connect-device list/approve/revoke`).                                |
| `undrstry theme`       | Manage server-published themes (`set <id>`, `clear`, `show`). See [Appearance](./appearance.md#environment-themes).                                                                         |
| `undrstry policy`      | Validate, inspect, and generate MDM/GPO templates for [managed policies](./managed-policy.md) (`check`, `show`, `settings`, `templates`).                                                   |

## Diagnostics and maintenance

| Command                  | Description                                                                                                |
| ------------------------ | ---------------------------------------------------------------------------------------------------------- |
| `undrstry doctor`        | Inspect database size and reclaim disk space (`--dry-run`, `--fix`).                                       |
| `undrstry browser setup` | One-time Linux host setup (AppArmor sandbox profile, libraries, fonts) for the headless preview browser.   |
| `undrstry trace summary` | Summarize local server trace latency and errors (`--since 30m`, `--limit 50`).                             |
| `undrstry triage`        | Launch Claude Code, Codex, or Antigravity in your terminal with the Undrstry triage playbook.              |
| `undrstry feedback`      | Send or inspect agent feedback reports (`list [--json]`, `--kind`, `--subject`, `--expected`, `--actual`). |
