# Undrstry Connect troubleshooting

This page applies to older builds with Undrstry Connect. For self-hosted Understory, see [direct pairing](./remote-access.md#pair-over-a-lan-or-private-network) and [connection troubleshooting](./remote-access.md#troubleshooting).

An Undrstry Connect connection passes through four stages.

1. **This device** reaches Undrstry Connect over the internet.
2. **Undrstry Connect** verifies your sign-in and host link.
3. **The host's tunnel** (`cloudflared`) forwards the request to the host.
4. **Understory on the host** answers.

When a connection fails, open **Settings → Environments**, select the environment, and choose **Details**—the first failed stage identifies the cause below. On the host itself, run `undrstry connect status` or check **Settings → Sharing & access**.

## The host's tunnel is offline

Undrstry Connect could not reach the host's tunnel (host is asleep/offline, Understory isn't running, or outbound port 7844 is blocked).

1. Confirm the host is awake and running Understory.
2. Run `undrstry connect status` on the host.
3. If the host was offline for 7+ days on an older version, start and update Understory on the host to recreate its tunnel.

## Port 7844 is blocked on the host

`cloudflared` connects outbound to Cloudflare on **TCP and UDP port 7844** (normal web traffic still works when 7844 is blocked).

- **Tailscale exit node**: Run `tailscale set --exit-node=` on the host or allow outbound 7844 on the exit node.
- **Work VPN / firewall**: Allow outbound TCP/UDP 7844, or bypass Undrstry Connect by adding a direct Tailscale route ([Reach one machine several ways](./remote-access.md#reach-one-machine-several-ways)).

## The tunnel works, but Understory does not answer

The tunnel is up, but Understory didn't respond on `127.0.0.1` (crashed, starting up, port changed, or `UNDRSTRYCODE_HOST` bound only a non-loopback IP).

Restart Understory on the host (`undrstry service restart` for a background service) and run `undrstry connect status`.

## The Undrstry Connect address does not resolve or answer

The host's Undrstry Connect address failed DNS, TLS, connection, or timed out.

1. Confirm the host is online and run `undrstry connect status`.
2. If only the host fails, check DNS/VPN/proxy (stale DNS caches clear in ~30 minutes).
3. If the address no longer points to this host, re-link it: toggle **Undrstry Connect** off and on in **Settings → Sharing & access**, or run `undrstry connect link` and restart the server.

## This device can't reach Undrstry Connect

The issue is on the client device's network:

1. Check for captive portals or dead Wi-Fi.
2. Temporarily disable VPNs, firewalls, ad blockers, or DNS filters (on iPhone, test turning off Wi-Fi **Connectivity Assist**).
3. Try another network or add a direct Tailscale route ([Reach one machine several ways](./remote-access.md#reach-one-machine-several-ways)).

## Sign-in, account, or link problems

- **Different account**: Sign in to the same Undrstry Connect account on both sides (on host: `undrstry connect logout && undrstry connect`).
- **Undrstry Connect disabled on host**: Turn on **Settings → Sharing & access → Undrstry Connect** or run `undrstry connect`.
- **Link not yet applied**: Restart Understory on the host (`undrstry service restart` or restart desktop app).
- **Expired session**: Sign out of Undrstry Connect and sign back in.
- **Waiting for device approval**: Approve the displayed code from an existing device or run `undrstry auth connect-device approve <code>` on the host.
- **Machine limit reached**: Deregister an unused host, then restart the host.

## The clock is off

Undrstry Connect uses short-lived signed proofs. Enable automatic date and time on both the host and client device, then retry.

## The host runs an older Understory

Update Understory on the host machine ([Updating Understory](./updating.md)).

## Undrstry Connect returned an error

| Error                                            | Fix                                                                                                                           |
| ------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| `environment_link_limit_exceeded` / tunnel limit | Deregister an unused host or link a paid Undrstry Chat account, then restart the host.                                        |
| `auth_invalid` / `invalid_bearer`                | Run `undrstry connect login` (or `undrstry connect logout && undrstry connect`), then restart the server.                     |
| Expired or invalid link proof                    | Sync system clock, update Understory, and restart.                                                                            |
| HTTP 403 (unrecognized)                          | If device approval is on, update the client and approve it; otherwise check proxies/firewalls and save any Cloudflare Ray ID. |
| HTTP 408, 429, or 5xx                            | Temporary—wait a few minutes for automatic retry.                                                                             |

After fixing a permanent error, restart the host (`undrstry service restart` or restart `undrstry serve`). If Understory stops when SSH disconnects, see [background-service troubleshooting](./background-service.md#troubleshooting).

## Report a problem

Open an issue on [GitHub](https://github.com/pingdotgg/undrstrycode/issues) with:

- **Copy diagnostics** from the environment's **Details**
- Output of `undrstry connect status` on the host
- Trace ID (if shown)
- `~/.undrstry/userdata/logs/relay-client.ndjson` (tunnel tokens are already stripped)
