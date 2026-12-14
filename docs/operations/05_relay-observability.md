# Mobile diagnostics

Self-hosted builds use local startup logs and can send connection traces to an explicitly configured destination. The retired relay no longer collects crash reports or stores source maps from mobile releases.

## Mobile crashes and errors

Open **Settings → Diagnostics → Startup crashes** in the React Native app. Store and TestFlight builds can retain up to seven days of startup errors. Copy a report to include the version, build number and component stack. Check the error text for private values before sharing it.

## Connection traces

Use [the root environment example](../../.env.example) to configure mobile tracing at build time. Specify an HTTPS ingest URL, a dataset and a write-only ingest token. These values ship with the client, so never use a token with read or administrative access.

In a configured build, use **Settings → Diagnostics → Connection diagnostics** to turn tracing off or back on. If that section is missing, check the [build settings](../../apps/mobile/app.config.ts) and [configuration validation](../../apps/mobile/src/features/observability/tracing.ts). For local server and desktop traces, see [Observability](./04_observability.md).
