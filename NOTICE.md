# Notice

## Unofficial fork

Understory is an unofficial fork based on the Understory source code, published by Recluse Studio at [github.com/recluse-studio/understory](https://github.com/recluse-studio/understory).

Understory is **not** affiliated with, endorsed by, sponsored by, or maintained by Undrstry Tools, Inc. It is not an official version of Understory. The only official Understory websites and distributions are the ones listed in upstream's [TRADEMARK.md](./TRADEMARK.md#official-channels).

Do not report Understory problems to the Understory maintainers. Use [Understory's issues](https://github.com/recluse-studio/understory/issues) instead.

## Source and license

- Upstream project: [github.com/pingdotgg/undrstrycode](https://github.com/pingdotgg/undrstrycode)
- License: MIT, in [LICENSE](./LICENSE). The upstream copyright notice in [LICENSE](./LICENSE) is kept as the license requires. Recluse Studio's changes are under the same license.
- Git history: Understory keeps the full upstream history, so every upstream commit keeps its original author.

## Trademarks

"Understory", "Undrstry Connect", "Undrstry Tools", the Undrstry wordmark, logos, application icons, and the domains `undrstry.codes` and `app.undrstry.codes` belong to Undrstry Tools, Inc. The MIT License does not license them. [TRADEMARK.md](./TRADEMARK.md) is upstream's trademark and branding policy, kept here unchanged because it describes Undrstry's rights.

Understory follows that policy:

- It uses its own name and its own icon, the Recluse Studio spider with a U, everywhere the app presents itself to a person.
- It removes Undrstry's logo, wordmark, application icons, and the icon background artwork from the app.
- It mentions Understory only to state facts: that Understory derives from Understory, and which services Undrstry Tools, Inc. operates.

The names that still contain "Undrstry" or "undrstry" are code identifiers kept to make upstream merges practical, not branding: package names (`@undrstrytools/*`), the `undrstry` command, the `~/.undrstry` data folder that the interface calls the "Undrstry home", `UNDRSTRYCODE_*` environment variables, app bundle identifiers, source file and component names, and code comments. Two more places keep the Undrstry name on purpose:

- **Agent-facing text.** Instructions and MCP tool descriptions that only agents read still say "Understory". Changing that text needs a model evaluation run first.
- **Upstream's marketing site.** `apps/marketing` is Understory's own website, left unchanged so upstream changes merge cleanly. Understory does not build or deploy it.

The Recluse Studio name, the Understory name, and the Recluse spider artwork belong to Recluse Studio. They are not covered by the MIT License either.

## Services operated by Undrstry Tools, Inc.

Understory still calls some services that Undrstry Tools, Inc. runs. Using them means dealing with Undrstry Tools, Inc. under its own terms and [privacy policy](https://undrstry.codes/privacy-policy):

| Feature                        | Service                                                       | How to avoid it                                                     |
| ------------------------------ | ------------------------------------------------------------- | ------------------------------------------------------------------- |
| Undrstry Connect remote access | Undrstry's relay and account sign-in                          | Connect over your local network or Tailscale instead                |
| Usage analytics                | Undrstry's analytics endpoint (`ingest.undrstry.codes`)       | Set `UNDRSTRYCODE_TELEMETRY_ENABLED=false`, or set `DO_NOT_TRACK=1` |
| Feedback reports you approve   | Sent to the Undrstry team through the same analytics endpoint | Turning analytics off also stops these                              |

Some links in the app and documentation still point to `undrstry.codes`, for example download pages and install scripts. Those deliver official Understory, not Understory.

## Warranty

As the MIT License states, the software is provided "as is", without warranty of any kind. Neither Undrstry Tools, Inc. nor Recluse Studio is responsible for how you use Understory with your agents, repositories, or accounts.
