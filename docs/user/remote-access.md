# Remote access

Keep Understory running on the computer that hosts your projects. Pair your browser, phone or another desktop directly with that computer. Closing the desktop app’s last window stops its local server. For unattended access, use the [background service](./background-service.md).

## Pair over a LAN or private network

1. On the host, open **Settings → Sharing & access** and turn on **Network access** if needed. Understory restarts when you change this setting.
2. Under **Authorized clients**, choose **Create link**. Give the device a name and choose the permissions it needs.
3. Choose an address the other device can reach. Use the LAN address on a trusted local network or [Tailscale HTTPS](#tailscale-https) on your tailnet. A loopback address works only on the host itself.
4. Scan the QR code or open the full link on the other device. Both HTTP and HTTPS links open the selected server directly. The browser removes the one-time code from the address as it pairs.

For a command-line host, run `undrstry up --lan` for the background service or `undrstry serve --lan` in a terminal. Run `undrstry pair` on that host to get a link and QR code.

Create a fresh link for each device. If you shared an unused link by mistake, revoke it in **Sharing & access**. If someone already used it, revoke the resulting client session there. Sessions expire after 30 days of inactivity.

If a saved computer asks you to **Pair directly**, create a new link on that same computer. Pairing adds the new route to the saved computer. To forget a computer instead, open its menu in **Settings → Environments** and choose **Remove**.

### Name your environments

Environments use their machine’s name. To rename one on every device, choose **Rename…** from its menu in **Settings → Environments** or run `undrstry environment name "Big Box"` on the host.

### Reach one machine several ways

Open **Settings → Environments** and choose **Add route** on the existing machine. You can reach the same projects and threads over a LAN, Tailscale or [desktop-managed SSH](#desktop-managed-ssh). After a disconnection, the app tries the available routes and catches up on changes when it reconnects.

### Tailscale HTTPS

Join both devices to a tailnet with [MagicDNS and HTTPS certificates](https://tailscale.com/docs/how-to/set-up-https-certificates) enabled (on Linux, grant [operator permission](https://tailscale.com/docs/reference/troubleshooting/linux/linux-operator-permission)).

- **Desktop**: Enable **Settings → Sharing & access → Tailscale HTTPS**.
- **CLI**: Run `undrstry serve --tailscale-serve` or `undrstry pair --tailscale` (use `--tailscale-serve-port` if 443 is taken; remove with `tailscale serve --https=443 --set-path=/ off`).

### Balance new threads across machines

On web and desktop with 2+ connected machines, enable **Settings → Environments → Load balancing** (per client) to auto-select a host for new threads in shared projects. Set each machine to **Prefer**, **Normal**, **Less often**, or **Manual only**.

### Machines that are often offline

Understory learns which machines stay online. A machine that is online less than 22 hours on most days, such as a laptop, counts as often offline after two days of use. While another machine is connected or connecting, mobile loads without waiting for it and does not report it as failing to connect. Load balancing picks it only when no other machine can take the thread, also while it is online. There is no setting.

## Desktop-managed SSH

In the desktop app, open **Settings → Environments → Add environment → SSH** and enter a host or SSH alias (e.g. `user@example.com`). Understory starts or reuses a server on the Linux or Apple Silicon macOS host and manages port forwarding. A matching `undrstry` command on the remote `PATH` takes precedence over downloading an archive.

If the host cannot reach the archive, put the matching Understory build on its `PATH` or set `UNDRSTRYCODE_RELEASE_BASE_URL` to a reachable mirror before starting the desktop app.

- Provider CLIs must be on a non-interactive login shell's `PATH` (check with `ssh user@example.com 'sh -lc "command -v claude codex"'`).
- For 2FA/Duo hosts on macOS/Linux, enable SSH `ControlMaster` in `~/.ssh/config` and open a terminal SSH session first.
- Revoke unused SSH sessions in **Settings → Sharing & access** or `undrstry auth session revoke <id>`.

## Browser on a remote environment

Browser tabs belong to the host environment so you and your agents share them from any device.

- **Streaming & local loading**: Web and mobile stream tabs from the host. In the desktop app, tabs you open for a remote environment load locally while routing `localhost` requests to the host over the **preview tunnel** (so element picker and annotations work locally).
- **Port forwarding (desktop)**: Forward any remote host port to your local `localhost` via the thread's **Servers** list or **Forwarded ports** in the command palette (`Cmd/Ctrl-click` forwards and opens in your browser).
- **Open on this device (mobile)**: Tap **Open on this device** on a streamed `localhost` tab or long-press a `localhost` link in chat for native touch scrolling.
- **Disable preview tunnel**: Turn off **Settings → Sharing & access → Preview tunnel** on the host to disable port forwarding and **Open on this device** (streamed tabs continue working).
- **Take control**: Click **Take control** before typing into an agent's tab, and release control when done.
- **Local servers**: Understory lists listening ports from your terminals and agents as `http://localhost:<port>` (set a script's **Preview URL** for HTTPS or subpaths). Disable discovery with `UNDRSTRYCODE_PORT_DISCOVERY=0`.

### Browser host setup

The first server browser tab downloads ~120 MB headless Chromium (shared with [HTML renders](./html-renders.md)). On Ubuntu 23.10+ or minimal Linux containers, run the one-time setup command on the host:

```sh
sudo undrstry browser setup
```

This installs an AppArmor profile for Chrome's sandbox plus missing libraries and fonts. Never run the Understory server as root (Chrome's sandbox rejects root); if sandboxing is impossible on your host, set `UNDRSTRYCODE_SERVER_BROWSER_SANDBOX=0` in the server environment and restart.

## Link another environment

Link two Understory machines (beta) so agents on one can launch, message, delegate to, and manage threads on the other.

1. Enable **Settings → Labs → Linked environments** on **both** machines (or `"linkedEnvironmentsEnabled": true` in `userdata/settings.json`).
2. On the source machine, open **Settings → Environments → Linked environments → Link** (or drag from one machine's `+` to another on the Environments map, or run `undrstry environment link <address> --pairing-code <code> --access <mode>`). Use **Link several…** or `--from <file>` for batch linking.
3. Links are one-way (tick **Also link … back** for two-way) and do not chain. Links expire after 30 days of inactivity and can be revoked in **Settings → Sharing & access** or **Forget**.

- **Access boundary**: Agents never get more permissions on the target than the link's access level or their own thread mode. Below Full access, linked agents can only modify threads they started and skip project setup scripts.
- **Delegation**: Agents can target a linked machine with `delegate_task`, or ask you to link an unlinked machine via an in-thread approval card.

### Read a linked machine's threads

Open a delegated task or thread link on a linked machine to follow it live (read-only) in the right panel without pairing your client directly. Click **Connect to interact** to pair and take action (one-click if the link has Full access and you can manage access). Files, images, and HTML renders stay on the remote machine until you connect directly.

### Continue a thread on another machine

A thread can move to a linked machine with its conversation and its code: commits you have not pushed, uncommitted edits and new files. Choose **Continue on another machine** from the thread's menu or the command palette (the thread's long-press menu on mobile), then pick the machine. The thread has to be idle.

You can also tell the agent to move it, for example "I need to wrap up, move this to my VPS". The agent can only ask: a card in the thread lets you pick the machine and confirm, or decline. Once you accept, the agent finishes its reply, then the thread moves and picks up where it said it would. Sending a message before then cancels the move.

If you choose a machine this app is connected to and it still needs a link, you can set up that link from the move card. If the project is missing, choose **Add project and move** to clone it on the destination as part of the move.

The thread continues there in a new worktree of the project with the same repository, and the copy here becomes read-only with a way to open it there. Ignored files such as `.env` stay behind, and a move larger than 50 MB asks you to push the branch first. A long conversation arrives with its most recent messages. Submodules are checked out on the other machine from their remotes according to its worktree submodule setting (a move with uncommitted submodule or parent gitlink changes is refused if that setting is **Skip**—commit the parent gitlink change or choose another submodule setting on the other machine), so commit and push any changes inside a submodule first; run `git submodule init -- <path>` there if you later run Git submodule commands in the moved worktree.

If the other machine's branch has commits this one lacks, the move is refused and nothing changes on either side. Repositories with Git LFS files stay on the source machine, and a thread whose folder is not a Git repository with at least one commit cannot move.

Over a link with less than full access, the thread arrives limited the way that link's delegated work is: it runs at most in the link's mode, and its agent cannot change your other threads there or use that machine's links. Moving it from an app that is also connected to the other machine lifts this. Otherwise open the thread there and choose **Make it a normal thread**.

## Manage or revoke access

Manage pairing links and active client sessions in **Settings → Sharing & access** or via `undrstry auth --help`.

- To restrict access, pass `--scope` once for each permission you want to grant with `undrstry pair`, `undrstry auth pairing create` or `undrstry auth session issue`. Revoke the old session and pair again to change permissions.
- Treat pairing URLs and codes as passwords—never paste them into logs or screenshots.

## Desktop app as a remote only

Switch off **Settings → Environments → Local environment** in the desktop app to run with no local server or incoming connections while continuing to drive remote hosts (if a local background service uses the same Undrstry home, **Open in** still works locally).

## Troubleshooting

If pairing fails, check that the host is awake and that the receiving device can reach the selected address. A used or expired link requires a new one. For a saved connection, open **Settings → Environments**, select the machine and choose **Details** to find the failed check. See [Outside agents](./outside-agents.md) for MCP connections.
