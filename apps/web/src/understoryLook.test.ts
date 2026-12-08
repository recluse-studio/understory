// @effect-diagnostics nodeBuiltinImport:off
import * as NodeFS from "node:fs";
import { describe, expect, it } from "vite-plus/test";

import { DEFAULT_CODE_FONT_STACK, DEFAULT_SANS_FONT_STACK } from "./appearanceFonts";

// Understory's look, checked against the design book (docs/design-book).
// Read from disk: the test build turns CSS ?raw imports into empty strings.
const indexCss = NodeFS.readFileSync(new URL("./index.css", import.meta.url), "utf8");

const declaration = (name: string): string | undefined =>
  indexCss
    .match(new RegExp(`${name}:\\s*([^;]+);`))?.[1]
    ?.replace(/\s+/g, " ")
    .trim();

const rule = (selector: string): string =>
  indexCss.match(new RegExp(`(?:^|\\n)${selector.replace(/[.*]/g, "\\$&")} \\{([^}]*)\\}`))?.[1] ??
  "";

describe("Understory look", () => {
  it("type: monospace for the interface, serif for prose", () => {
    expect(declaration("--font-sans")).toBe(DEFAULT_CODE_FONT_STACK);
    expect(DEFAULT_SANS_FONT_STACK).toBe(DEFAULT_CODE_FONT_STACK);
    expect(declaration("--font-prose")).toMatch(/^"Iowan Old Style", /);
    expect(rule(".chat-markdown")).toContain("font-family: var(--font-prose)");
  });

  it("calm motion", () => {
    expect(indexCss.split("\n").filter((line) => /\binfinite\b/.test(line))).toEqual([]);
    const sources = NodeFS.readdirSync(new URL("./", import.meta.url), { recursive: true })
      .map(String)
      .filter((path) => /\.tsx?$/.test(path) && !/\.test\.tsx?$/.test(path));
    const moving = sources.filter((path) =>
      /animate-(spin|ping|pulse)\b/.test(
        NodeFS.readFileSync(new URL(path, import.meta.url), "utf8"),
      ),
    );
    expect(moving).toEqual([]);
  });
});
