import { UNDERSTORY_LUCIDE_REPLACEMENTS } from "@undrstrytools/shared/understoryIcons";
import { SquarePen } from "lucide-react";
import * as stock from "lucide-react/dist/esm/lucide-react.js";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vite-plus/test";

import * as served from "./lucide.ts";

it("lucide-react serves the Understory icons", () => {
  const markup = renderToStaticMarkup(createElement(SquarePen));
  expect(markup).toContain('<path d="M12 5V19M5 12H19"');
  expect(markup).toContain("lucide-square-pen");

  const replaced = new Set<string>(Object.keys(UNDERSTORY_LUCIDE_REPLACEMENTS));
  for (const [name, component] of Object.entries(stock)) {
    const displayName = (component as { displayName?: string } | null)?.displayName;
    if (displayName && replaced.has(displayName)) {
      const replacement = served[name as keyof typeof served] as typeof served.SquarePen;
      expect(replacement, name).not.toBe(component);
      const classOf = (icon: typeof served.SquarePen) =>
        renderToStaticMarkup(createElement(icon)).match(/class="([^"]*)"/)?.[1];
      expect(classOf(replacement), name).toBe(classOf(component as typeof served.SquarePen));
    }
  }
});
