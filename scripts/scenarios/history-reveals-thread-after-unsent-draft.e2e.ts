import { expect } from "e2e";
import * as Effect from "effect/Effect";
import * as Stream from "effect/Stream";

import { UNDRSTRY_HOME } from "../e2e.config.ts";
import { rpcClient, runPromise, test, WEB } from "./undrstry.ts";

test(
  "Going back from an unsent draft reveals the reopened thread in the sidebar",
  WEB,
  async ({ undrstry, app, browser, screen }) => {
    const project = await undrstry.project("first-project");
    await undrstry.project("other-project");
    await runPromise(
      Effect.gen(function* () {
        const client = yield* rpcClient(UNDRSTRY_HOME, app.baseUrl);
        yield* client.subscribeServerConfig({}).pipe(
          Stream.filter((event) => {
            const providers =
              event.type === "snapshot"
                ? event.config.providers
                : event.type === "providerStatuses"
                  ? event.payload.providers
                  : [];
            return providers.some(
              (provider) =>
                provider.instanceId === "devReplay" &&
                provider.models.some((model) => model.slug === "multi-turn"),
            );
          }),
          Stream.runHead,
        );
      }).pipe(Effect.scoped, Effect.timeout("30 seconds")),
    );
    const thread = await undrstry.thread({
      project,
      title: "First project conversation",
      messages: ["Resume earlier work"],
    });
    await undrstry.open(thread);

    const threadRow = browser.locator(`[data-sidebar-row$=":${thread.threadId}"]`);
    await threadRow.waitFor({ timeout: 120_000 });
    await screen.getByRole("link", "Understory home").click();
    await browser.locator("[data-draft-project-trigger]").waitFor();

    await screen.getByRole("combobox", "Projects", { exact: true }).click();
    await screen.getByRole("option", "other-project", { exact: true }).click();
    await screen.getByRole("combobox", "Projects: other-project").waitFor();
    await threadRow.waitFor({ state: "hidden" });

    await browser.back();
    await screen.getByText("Resume earlier work", { exact: true }).waitFor();
    await app.screenshot("thread-reopened-from-history");
    await expect(threadRow).toBeVisible();
  },
);
