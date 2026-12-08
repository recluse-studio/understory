// @effect-diagnostics nodeBuiltinImport:off
import * as NodeFS from "node:fs";
import { expect, it } from "vite-plus/test";

import { UNDERSTORY_ICONS, UNDERSTORY_LUCIDE_REPLACEMENTS } from "./understoryIcons.ts";

// The book's icons.js is the authority; its shapes must arrive here unchanged.
const bookIcons = (): Record<string, readonly [string, string]> => {
  const source = NodeFS.readFileSync(
    new URL("../../../docs/design-book/icons.js", import.meta.url),
    "utf8",
  );
  const table = source.match(/const F = '([^']*)';\nconst ICONS = (\{[\s\S]*?\n\});/);
  if (!table) throw new Error("icons.js no longer has its ICONS table");
  return new Function("F", `return ${table[2]};`)(table[1]);
};

const parse = (svg: string) =>
  [...svg.matchAll(/<(path|circle|ellipse|rect)\b([^>]*?)\/?>/g)].map(([, tag, attrs]) => [
    tag,
    Object.fromEntries(
      [...attrs!.matchAll(/([\w-]+)="([^"]*)"/g)].map(([, key, value]) => [
        key!.replace(/-([a-z])/g, (_, letter: string) => letter.toUpperCase()),
        value,
      ]),
    ),
  ]);

it("carries every mapped icon exactly as the design book draws it", () => {
  const book = bookIcons();
  for (const [name, node] of Object.entries(UNDERSTORY_ICONS)) {
    expect(book[name], name).toBeDefined();
    expect(node, name).toEqual(parse(book[name]![1]));
  }
  for (const target of Object.values(UNDERSTORY_LUCIDE_REPLACEMENTS)) {
    expect(UNDERSTORY_ICONS).toHaveProperty(target);
  }
});
