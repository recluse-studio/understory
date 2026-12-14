# Development

## First checkout

Install [Vite+](https://viteplus.dev/guide/) (`vp` provides the pinned Node version from `package.json`):

```sh
curl -fsSL https://vite.plus | bash
# Windows PowerShell: irm https://vite.plus/ps1 | iex
```

On Windows, clone with long paths enabled so `.repos/` checks out cleanly:

```powershell
git clone -c core.longpaths=true https://github.com/recluse-studio/understory.git
```

From the repository root:

```sh
vp i
vp run dev
```

Open the pairing URL printed by the dev runner (the bare origin does not authenticate a new browser). Prefer a container? See [Dev container](./01_devcontainer.md).

## Forge mirror (optional)

Check `git remote get-url origin` before using a forge CLI. The fork lives at [recluse-studio/understory](https://github.com/recluse-studio/understory). If you use a mirror, check which repository the CLI targets before creating issues or pull requests. Keep the upstream project on a separate remote.

## Running dev servers

- `vp run dev` (server + web), `vp run dev:desktop` (Electron), `vp run dev:server`, `vp run dev:web`. See [apps/mobile/README.md](../../apps/mobile/README.md) for mobile.
- Pass flags directly after the task name (e.g. `vp run dev --home-dir /tmp/undrstrycode-dev`, `--browser`).
- **State and ports:** Linked worktrees default to `<worktree>/.undrstry/userdata` (outranking `UNDRSTRYCODE_HOME`) and seed on first start from a read-only snapshot of `~/.undrstry/userdata/statev2.sqlite` when it is at most 500 MiB (`--no-seed` or `UNDRSTRYCODE_DEV_SEED=0` skips; `vp run migrate-dev-db` refreshes manually). Plain clones and the main checkout default to `~/.undrstry/dev`. Never point a dev server at `~/.undrstry/userdata`. Read actual ports from `[dev-runner]` output (`UNDRSTRYCODE_PORT_OFFSET` / `UNDRSTRYCODE_DEV_INSTANCE` override).
- **Resource monitor:** First start builds `native/resource-monitor` via Cargo when missing; without Rust, dev starts without process telemetry.
- **Sharing:** `vp run dev --share` exposes the web port over Tailscale and prints a pairing URL. Add `--built` to serve `apps/web/dist` via `vp build --watch` (no HMR, faster over slow links). Never set `VITE_HTTP_URL` or `VITE_WS_URL` in dev—Vite proxies `/api` and `/ws` single-origin.
- **Startup profiling:** `vp run profile:startup` captures the first 20 s of Node processes under `.undrstry/startup-profiles/<timestamp>`.

### Approvals and questions without model credits

After `vp i`, run these browser tests from the repository root. They use local requests in headless Chromium. They need no dev server, provider login or model calls. If Chromium is missing, install the version used by this checkout with `node apps/web/node_modules/playwright/cli.js install --only-shell chromium`.

```sh
vp test run \
  apps/web/src/components/chat/MessagesTimeline.browser.test.tsx \
  apps/web/src/components/chat/ComposerPendingUserInputPanel.browser.test.tsx \
  apps/web/src/components/chat/ComposerPendingUserInputPanel.navigation.browser.test.tsx
```

The timeline test opens two pending approvals and checks that allowing or declining sends each decision to the right request. The input panel checks keyboard shortcuts with different controls in focus. The navigation test enters text, selects an option and verifies both answers and the current question after leaving and returning to chat.

To isolate the two state changes, append `-t 'keeps concurrent approvals actionable|retains answers, selections and question position'`. These tests cover client behavior. Live provider handshakes, network delivery and visual review require a separate app session.

### Reusable dev credential

Only use this on a hostname where you trust every service (browsers share cookies across ports on the same hostname). Generate one secret once and put it in the main checkout's gitignored `.env` (which `undrstry.json` links into worktrees):

```sh
openssl rand -hex 32
# Add to .env: UNDRSTRYCODE_DEV_AUTH_TOKEN=<value>
```

Restart `vp run dev --share` and open its printed pairing URL once per browser profile. Never commit or publish the token or startup URLs. Desktop and non-dev servers ignore it; see [environment auth](../internals/04_environment-auth.md#reusable-dev-credential).

## Checks

- `vp run check:changed` — CI's fast checks for your branch (format, lint, knip, affected typechecks, nearby tests, and React Compiler coverage).
- Focused iteration: `vp test run <files>`, `vp lint <files>`, `vp run --filter <pkg> typecheck`, `vp run knip:check`, `vp run lint:mobile`.
- `apps/web` uses real Chromium (`*.browser.test.{ts,tsx}`) for DOM/React tests (no jsdom) and Node for `*.test.ts`.
- Typechecking uses `effect-tsgo tsrs --noEmit` (`@effect/tsgo`). Run the package’s `vp run typecheck` from its directory on macOS, Linux or Windows.
- To verify release metadata or build the JavaScript used in desktop previews, see [local release checks](./03_release.md#local-release-checks).

## Desktop artifacts

Unsigned local builds write to `release/`:

```sh
vp run dist:desktop:dmg
vp run dist:desktop:linux
vp run dist:desktop:win
# Linux ARM64: vp run dist:desktop:artifact --platform linux --target AppImage --arch arm64
```

Run `vp run dist:desktop:artifact --help` for `--arch`, `--signed`, and `--keep-stage`.

### Linux AppImage prerequisites

Build on Linux (the browser-secret helper links against `libsecret`). Install Rust stable (`rustup`), C/C++ build tools, `libsecret` dev headers, `pkg-config`, ImageMagick, and Electron runtime libs (`gtk3`, `nss`, `alsa`, `gbm`):

```sh
# Ubuntu 24.04 / Debian 13 (on 22.04/Debian 12 use libgtk-3-0 and libasound2)
sudo apt-get install build-essential libsecret-1-dev pkg-config imagemagick libgtk-3-0t64 libnss3 libasound2t64 libgbm1

# Fedora
sudo dnf install gcc gcc-c++ make libsecret-devel pkgconf-pkg-config ImageMagick gtk3 nss alsa-lib mesa-libgbm

# Arch
sudo pacman -S base-devel libsecret pkgconf imagemagick gtk3 nss alsa-lib mesa
```

### macOS DMG prerequisites

Install Xcode Command Line Tools (`xcode-select --install`) and Rust. For cross-arch/universal builds:

```sh
rustup target add aarch64-apple-darwin x86_64-apple-darwin
```

### Windows installer prerequisites

Install Rust, Python 3, and Visual Studio Build Tools (**Desktop development with C++**, Windows SDK, MSVC build tools, Spectre-mitigated libraries), then add the Rust target:

```powershell
rustup target add x86_64-pc-windows-msvc   # or aarch64-pc-windows-msvc
```

The Windows packager builds the server and its native dependencies for the selected Windows architecture. See the [release runbook](./03_release.md) for the package layout, signing and macOS browser passkeys.
