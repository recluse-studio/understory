# Self-hosted connections

Understory pairs directly with the computer running the server. Builds need no hosted account, relay deployment or sign-in keys. Older copies of the root environment file may contain settings for the retired services. Those settings are unnecessary for pairing.

## Public application configuration

Start with the [development guide](./00_development.md#first-checkout). Open the complete one-use pairing URL on the client you want to connect. For another machine, follow [remote access](../user/remote-access.md) to use a reachable address, Tailscale HTTPS or desktop-managed SSH.

Keep pairing links out of logs and shared screenshots. If a link was consumed or expired, create a fresh one on the host.

## Mobile alerts

Both phone clients can react to activity while connected to a server. [Mobile notifications](../user/mobile-notifications.md) explains the separate alert and activity settings. Local alerts need no cloud messaging configuration. They cannot wake a disconnected client through hosted push.

## Desktop passkeys

Websites opened in the in-app browser can use passkeys when the macOS signing profile permits them. See [Apple signing and notarization](./03_release.md#apple-signing-and-notarization-macos) for the build settings.
