# Release Runbook

This fork builds from source. The [release workflow](../../.github/workflows/release.yml) still restricts publication to the upstream repository. The channel and signing notes below describe that workflow. Local checks require no release credentials and publish nothing.

## Local release checks

From the repository root after `vp i`, run `vp run release:smoke`. It copies workspace manifests to a temporary directory, applies a test version and checks the lockfile, nightly version and merged desktop release metadata.

To build the JavaScript used in a desktop preview and verify the Electron preload, run these commands in a POSIX shell.

```sh
UNDRSTRYCODE_SERVER_SOURCEMAP=1 vp run build:desktop:bundle
node apps/desktop/scripts/verify-preload-bundle.mjs
```

The desktop packager reads server source maps to catch native dependencies embedded in the JavaScript. The release and macOS preview jobs enable these maps explicitly. Ordinary server builds leave them off. The bundle contains the web client, server and Electron code. Creating a signed installer also requires platform-specific helpers and signing credentials.

From the root with the pinned Node version, `node apps/server/scripts/cli.ts build-exe` builds the standalone server for the current platform. Run `apps/server/dist-exe/undrstry --version` to confirm it starts. The archive also needs the client assets, resource monitor and external packages. The [archive builder](../../scripts/build-cli-archive.ts) stages these.

## Channels and triggers

- **Stable (`channel=stable` on `main`, or pushing a `vX.Y.Z` tag):** Manual dispatch promotes the **latest published nightly commit** (not `main` HEAD) using its base version unless overridden. Pushing a `vX.Y.Z` tag ships that exact commit. Finalization commits version bumps to `main` using `RELEASE_APP_ID` / `RELEASE_APP_PRIVATE_KEY`.
- **Nightly (scheduled every 30 min when new commits exist and >=6 h elapsed, or manual `channel=nightly` on `main`):** Publishes a GitHub prerelease and the `nightly` npm dist-tag. Does not bump versions on `main`.
  - Pause/resume automatic nightlies: `gh variable set PAUSE_NIGHTLY -b true -R pingdotgg/undrstrycode` / `gh variable delete PAUSE_NIGHTLY -R pingdotgg/undrstrycode`.
- **Preview (`channel=preview`, any branch—default dispatch channel):** Exercises build, signing, notarization, and smoke tests into a **draft** GitHub release and skips npm, AUR and announcements. **Never publish a preview draft or push a test tag**—there is no dry-run tag path (any non-nightly `v*` tag publishes stable), and published preview tags hide nightlies from the update feed. Rebase onto `main` before dispatching `preview`.
- **PR macOS previews:** Applying the `preview:mac` label triggers a two-workflow split (`desktop-macos-preview.yml` builds the untrusted JS bundle; `desktop-macos-preview-publish.yml` checks author trust against `main`'s `.github/VOUCHED.td`, packages/signs using `main`, and publishes to rolling `desktop-preview`). One-shot per commit; label is removed automatically.

## Critical release invariants

- Publish CLI archives and checksums with desktop installers before publishing the npm launcher. The launcher fetches a matching archive.
- The web client ships with the server. [Git deployments](../../apps/web/vercel.json) stay disabled.
- **Standalone CLI archives & Node pin:** `engines.node` in root `package.json` must stay exact (Node SEA builds reject mismatches). There is no macOS x64 CLI archive (SEA is unsupported there; x64 desktop uses Electron).
- **Smoke fixture:** `scripts/fixtures/desktop-launch` is intentionally an old SQLite snapshot to verify forward migrations on packaged builds—never regenerate it on schema changes.

## Update feed

The release workflow preserves metadata for older clients. Current Understory builds do not self-update. Older nightly installs check `releases.atom` (the 10 newest git tags), then the `update-feed` release's `nightly.json` pointer, then the GitHub API as fallback. **Never delete the `update-feed` release.**

- If `Check the update feed` fails because stray/preview tags pushed the newest nightly out of `releases.atom`, delete the unneeded tags (`git push origin :refs/tags/<tag>`—converting a release to draft keeps its tag).
- **To pull a bad nightly:** delete its release and tag, run `gh release delete-asset update-feed nightly.json` (so installs fall back until the next tick rewrites it), and move npm's `nightly` dist-tag back with `npm dist-tag add undrstry@<last-good> nightly`.

## Mobile releases

Production builds and over-the-air updates no longer upload source maps to a managed relay. Local crash logs and optional connection tracing remain separate.

- **iOS TestFlight / App Store:** Merges to `main` publish compatible OTAs and build TestFlight prereleases (`testflight` profile at `3.0.0`). To cut an App Store build, dispatch **Mobile EAS Production** (`mode=build`, `profile=production`, `platform=ios`, explicit version). Before shipping `3.0.0` to the App Store, advance `build.testflight.env.UNDRSTRYCODE_MOBILE_VERSION` in `apps/mobile/eas.json` to the next unreleased major.
- **Android APK mirror:** `.github/workflows/mobile-android-apk.yml` polls Google Play Alpha hourly and mirrors new Play-signed universal APKs to `android-beta-<build-number>` prereleases (`GOOGLE_PLAY_SERVICE_ACCOUNT_JSON`). Nightlies attach the latest internal-testing APK when available.

## Windows payload topology and update validation

Windows packages the server in `resources/server.asar` and its native modules in `resources/server.asar.unpacked`. The [desktop packager](../../scripts/build-desktop-artifact.ts) validates the archive, required executables and unpacked files. Keep the unpacked set small to bound installer file counts and blockmap sizes.

## One-time credentials setup

### npm OIDC trusted publishing

Configure `undrstry` on npm with GitHub Actions Trusted Publishing for `.github/workflows/release.yml` (the workflow publishes only the `undrstry` launcher tarball via `npm publish --provenance`). Set the publisher's environment to `production`, which `publish_cli` declares.

### Apple signing and notarization (macOS)

- **Secrets:** `CSC_LINK` (base64 `.p12`), `CSC_KEY_PASSWORD`, `APPLE_API_KEY` (raw `.p8`), `APPLE_API_KEY_ID`, `APPLE_API_ISSUER`, `MACOS_PROVISIONING_PROFILE` (base64 profile for `com.undrstrytools.undrstrycode`).
- Set `APPLE_TEAM_ID`. For local signed builds, see the team ID and provisioning profile settings in [the environment example](../../.env.example).
- Passkeys for sites opened in the in-app browser depend on the signing profile. The packager enables only the permitted Touch ID keychain group and browser credential entitlement. Regenerate the profile after adding capabilities.

### Azure Trusted Signing (Windows)

Set secrets `AZURE_TENANT_ID`, `AZURE_CLIENT_ID`, `AZURE_CLIENT_SECRET`, `AZURE_TRUSTED_SIGNING_ENDPOINT`, `AZURE_TRUSTED_SIGNING_ACCOUNT_NAME`, `AZURE_TRUSTED_SIGNING_CERTIFICATE_PROFILE_NAME`, and `AZURE_TRUSTED_SIGNING_PUBLISHER_NAME` with an Entra service principal granted Trusted Signing permissions.

## Ongoing stable release checklist

1. Verify the latest nightly (desktop launch, `npm view undrstry@<version> version`, CLI archive startup and database migration smoke test).
2. Dispatch **Release** on `main` with `channel=stable` (leave `version` blank unless overriding the nightly's base version).
3. Confirm `Resolve release commit` matches the verified nightly, then verify `release` and `publish_cli` both succeed.
4. Smoke-test the published artifacts.
