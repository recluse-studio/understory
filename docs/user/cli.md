# CLI reference (`undrstry`)

The `undrstry` command runs and manages Understory servers, background services, remote access, threads, workflows, and diagnostics. Run `undrstry --help` or `undrstry <command> --help` for full flags.

See [Install Understory](./install.md#command-line) to set up the command on the host.

## Running and connecting

| Command                              | Description                                                                                                  |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| `undrstry [path]` / `undrstry start` | Start a foreground server and open the web app (optionally in a project directory).                          |
| `undrstry serve`                     | Start the server without opening a browser (`--lan`, `--tailscale-serve`, `--host`, `--port`, `--base-dir`). |
| `undrstry app [path]`                | Open a directory as a project/thread in the running desktop app.                                             |
| `undrstry up`                        | Configure direct access. Use `--lan` for paired devices or `--no-lan` for local access only.                 |
| `undrstry status`                    | Show how other devices can reach this host (`--json`).                                                       |
| `undrstry pair`                      | Generate a one-time pairing URL / QR code (`--tailscale`, `--scope <scope>`).                                |

## Background service

| Command                                   | Description                                                                                                                                         |
| ----------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `undrstry service`                        | Manage the background service (`install`, `status`, `restart`, `uninstall`, `protect [--undo]`). See [Background service](./background-service.md). |
| `undrstry install` / `undrstry uninstall` | Install or remove the `undrstry` launcher and background service (keeps `~/.undrstry/userdata`).                                                    |

## Threads, projects, and workflows

| Command             | Description                                                                                                                                                                                                         |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `undrstry thread`   | Script threads on the host (`start`, `send`, `show`, `list`; supports `--wait`, `--json`, `--worktree`, `--provider`, `--model`, `--option`). See [Host scripts](./outside-agents.md#host-scripts-undrstry-thread). |
| `undrstry project`  | Manage projects on the host (e.g. `undrstry project add <path> --track <folder>`).                                                                                                                                  |
| `undrstry workflow` | Start and steer durable workflows (`start`, `list`, `show`, `resume`, `cancel`, `questions`, `signal`, `withdraw`, `hooks`, `store`). See [Workflows](./workflows.md).                                              |

## Environments and authentication

| Command                | Description                                                                                                                                                                                 |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `undrstry environment` | Name this environment on every device (`undrstry environment name "Big Box"`, `--reset`), or link peer environments (`link <addr> --pairing-code <code> --access <mode>`, `--from <file>`). |
| `undrstry auth`        | Manage pairing codes and client sessions with `pairing create`, `session list`, `session issue` and `session revoke`.                                                                       |

## Diagnostics and maintenance

| Command                  | Description                                                                                                |
| ------------------------ | ---------------------------------------------------------------------------------------------------------- |
| `undrstry doctor`        | Inspect database size and reclaim disk space (`--dry-run`, `--fix`).                                       |
| `undrstry browser setup` | One-time Linux host setup (AppArmor sandbox profile, libraries, fonts) for the headless preview browser.   |
| `undrstry trace summary` | Summarize local server trace latency and errors (`--since 30m`, `--limit 50`).                             |
| `undrstry triage`        | Launch Claude Code, Codex, or Antigravity in your terminal with the Undrstry triage playbook.              |
| `undrstry feedback`      | Send or inspect agent feedback reports (`list [--json]`, `--kind`, `--subject`, `--expected`, `--actual`). |
