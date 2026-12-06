# Notice

## Unofficial fork

Understory is an unofficial fork based on the T3 Code source code, published by Recluse Studio at [github.com/recluse-studio/understory](https://github.com/recluse-studio/understory).

Understory is **not** affiliated with, endorsed by, sponsored by, or maintained by T3 Tools, Inc. It is not an official version of T3 Code. The only official T3 Code websites and distributions are the ones listed in upstream's [TRADEMARK.md](./TRADEMARK.md#official-channels).

Do not report Understory problems to the T3 Code maintainers. Use [Understory's issues](https://github.com/recluse-studio/understory/issues) instead.

## Source and license

- Upstream project: [github.com/pingdotgg/t3code](https://github.com/pingdotgg/t3code)
- License: MIT, in [LICENSE](./LICENSE). The upstream copyright notice, "Copyright (c) 2026 T3 Tools Inc.", is kept as the license requires. Recluse Studio's changes are under the same license.
- Git history: Understory keeps the full upstream history, so every upstream commit keeps its original author.

## Trademarks

"T3 Code", "T3 Connect", "T3 Tools", the T3 wordmark, logos, application icons, and the domains `t3.codes` and `app.t3.codes` belong to T3 Tools, Inc. The MIT License does not license them. [TRADEMARK.md](./TRADEMARK.md) is upstream's trademark and branding policy, kept here unchanged because it describes T3's rights.

Understory follows that policy:

- It uses its own name and its own icon, the Recluse Studio spider with a U, everywhere the app presents itself to a person.
- It removes T3's logo, wordmark, application icons, and the icon background artwork from the app.
- It mentions T3 Code only to state facts: that Understory derives from T3 Code, and which services T3 Tools, Inc. operates.

The names that still contain "T3" or "t3" are code identifiers kept to make upstream merges practical, not branding: package names (`@t3tools/*`), the `t3` command, the `~/.t3` data folder that the interface calls the "T3 home", `T3CODE_*` environment variables, app bundle identifiers, source file and component names, and code comments. Two more places keep the T3 name on purpose:

- **Agent-facing text.** Instructions and MCP tool descriptions that only agents read still say "T3 Code". Changing that text needs a model evaluation run first.
- **Upstream's marketing site.** `apps/marketing` is T3 Code's own website, left unchanged so upstream changes merge cleanly. Understory does not build or deploy it.

The Recluse Studio name, the Understory name, and the Recluse spider artwork belong to Recluse Studio. They are not covered by the MIT License either.

## Services operated by T3 Tools, Inc.

Understory still calls some services that T3 Tools, Inc. runs. Using them means dealing with T3 Tools, Inc. under its own terms and [privacy policy](https://t3.codes/privacy-policy):

| Feature                      | Service                                                 | How to avoid it                                               |
| ---------------------------- | ------------------------------------------------------- | ------------------------------------------------------------- |
| T3 Connect remote access     | T3's relay and account sign-in                          | Connect over your local network or Tailscale instead          |
| Usage analytics              | T3's analytics endpoint (`ingest.t3.codes`)             | Set `T3CODE_TELEMETRY_ENABLED=false`, or set `DO_NOT_TRACK=1` |
| Feedback reports you approve | Sent to the T3 team through the same analytics endpoint | Turning analytics off also stops these                        |

Some links in the app and documentation still point to `t3.codes`, for example download pages and install scripts. Those deliver official T3 Code, not Understory.

## Warranty

As the MIT License states, the software is provided "as is", without warranty of any kind. Neither T3 Tools, Inc. nor Recluse Studio is responsible for how you use Understory with your agents, repositories, or accounts.
