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
    expect(declaration("--font-mono")).toBe('"IBM Plex Mono", monospace');
    expect(declaration("--font-prose")).toMatch(/^"Bodoni 72", /);
    expect(declaration("--text-min")).toBe("12px");
    for (const size of ["5xs", "4xs", "3xs", "2xs", "xs", "sm"]) {
      expect(declaration(`--text-${size}`)).toContain("max(var(--text-min),");
    }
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

  it("no hue classes outside content", () => {
    // Colour that is the content itself: workflow lanes and telemetry chart series.
    const content = new Set([
      "workflows/WorkflowRunFeed.tsx",
      "settings/ResourceTelemetryDiagnostics.tsx",
    ]);
    const hue =
      /\b(?:text|bg|border|ring|fill|stroke|from|via|to|outline|decoration|divide|accent|caret|shadow)-(?:red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-\d/;
    const components = new URL("./components/", import.meta.url);
    const coloured = NodeFS.readdirSync(components, { recursive: true })
      .map(String)
      .filter((path) => /\.tsx?$/.test(path) && !/\.test\.tsx?$/.test(path) && !content.has(path))
      .filter((path) => hue.test(NodeFS.readFileSync(new URL(path, components), "utf8")));
    expect(coloured).toEqual([]);
  });
});
