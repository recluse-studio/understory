import { expect } from "e2e";

import { test, WEB } from "./undrstry.ts";

test(
  "A seeded thread opens by its link and shows its history",
  WEB,
  async ({ undrstry, app, screen }) => {
    const project = await undrstry.project("demo");
    const thread = await undrstry.thread({
      project,
      title: "Earlier work",
      messages: ["first", "second"],
    });
    await undrstry.open(thread);

    await expect(screen.getByText("second fixture turn complete", { exact: false })).toBeVisible();
    await app.screenshot("thread");
  },
);
