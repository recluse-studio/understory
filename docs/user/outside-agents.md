# Outside agents

Connect an OAuth-capable MCP client directly to an Understory environment to read projects and threads, send messages and monitor activity.

## Quick setup

1. Open **Settings → Sharing & access** on the computer and copy its **MCP URL**. For a saved computer, open its menu in **Settings → Environments**.
2. Use an address your agent can reach. A loopback address works only on the same computer. For a remote agent, use a reachable HTTPS address.
3. Configure the client with that URL and approve its sign-in.

To also reach other machines through the same connection, enable **Settings → Labs → Linked environments** and [link them](./remote-access.md#link-another-environment).

### Client examples

- **Claude Code**:
  ```sh
  claude mcp add --transport http undrstry https://<environment-address>/mcp
  claude mcp login undrstry   # add --no-browser on headless hosts
  ```
- **Codex**:
  ```sh
  codex mcp add undrstry --url https://<environment-address>/mcp
  codex mcp login undrstry    # add --no-browser on headless hosts
  ```

For other clients, add the copied MCP URL and choose OAuth authentication.

## Approve access and permissions

Approve the first sign-in in an authorized browser or enter a one-time pairing code from **Settings → Sharing & access** on the host.

- **Read only**: Inspect projects, threads, providers, and models.
- **Supervised → Full access**: Also launch, message, and stop threads up to the granted permission mode. Managing [workflow runs](./workflows.md) or using approval-skipping agent modes requires **Full access**.
- Sign-ins last **30 days**; revoke anytime in **Settings → Sharing & access**.

## Available tools and limits

Tools that act as a running Understory thread (`delegate_task`, `create_threads`, `request_secret`, `html_render`, `preview_*`, `device_*`, `undrstry_worktree_handoff`) only work for agents running **inside** Understory.

- Use `undrstry_thread_launch` + `undrstry_thread_wait` / `undrstry_thread_read` to run and follow work.
- Pass `projectId` or `threadId` explicitly (or `allProjects: true` on `undrstry_thread_list`).
- **MCP Events (`io.modelcontextprotocol/events`)**: Bots can poll, stream, or subscribe via HTTPS webhooks (up to 1-hour leases; latest 1,000 milestones buffered in memory) for turn, approval and workflow events. For local webhook testing, set `UNDRSTRYCODE_MCP_WEBHOOK_ALLOWED_HOSTS=localhost,127.0.0.1` on the server.

## Host scripts (`undrstry thread`)

On the server machine itself, drive threads directly without OAuth:

```sh
id=$(undrstry thread start . "Find why the tests are slow")
undrstry thread send "$id" "Now fix it" --wait
undrstry thread show "$id"
undrstry thread list
```

- Pass `--worktree <base-branch>`, `--title` / `--generate-title`, `--provider <id> --model <slug>`, `--option id=value` (e.g. `reasoningEffort=high` for Codex, `effort=high` for Claude), or `-` to read the prompt from stdin.
- `--wait` prints the reply and exits `1` on failure/stop or `2` when waiting for user input. Add `--json` for structured output including the thread ID.
