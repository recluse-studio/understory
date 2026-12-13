import { expect, it } from "vite-plus/test";

import { render } from "../../../test/render";
import { StatBlock } from "./DiagnosticsSettings";

it("includes the diagnostic label in the details button's accessible name", async () => {
  await using screen = await render(
    <StatBlock label="Memory" value="1 GB" tooltip="Total memory" />,
  );

  await expect.element(screen.getByRole("button")).toHaveAccessibleName("Memory details");
});
