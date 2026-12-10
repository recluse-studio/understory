// @effect-diagnostics nodeBuiltinImport:off
import * as NodeFS from "node:fs";
import { describe, expect, it } from "vite-plus/test";

import {
  UNDRSTRY_CODE_DARK_THEME_COLORS,
  THEME_COLOR_ROLES,
  UNDERSTORY_DARK_SYNTAX,
} from "./themePalettes.ts";

// The design book's ROLES table is the authority for the default dark palette.
const bookRoles = (): Record<string, string> => {
  const book = NodeFS.readFileSync(
    new URL("../../../docs/design-book/book.js", import.meta.url),
    "utf8",
  );
  const table = book.match(/const ROLES = \[([\s\S]*?)\n {2}\];/)?.[1] ?? "";
  return Object.fromEntries(
    [...table.matchAll(/\["(\w+)", "([^"]+)"/g)].map((match) => [match[1]!, match[2]!]),
  );
};

const toHex = (color: string): string => {
  const value = color.trim().toLowerCase();
  if (value === "transparent") return "#00000000";
  const rgb = value.match(/^rgb\((\d+) (\d+) (\d+) \/ (\d+)%\)$/);
  if (!rgb) return value;
  const channels = [rgb[1], rgb[2], rgb[3]].map((channel) => Number(channel));
  channels.push(Math.round((Number(rgb[4]) / 100) * 255));
  return `#${channels.map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
};

// Chroma (max minus min channel), not HSL saturation, which inflates near-black and near-white.
const chroma = (hex: string): number => {
  const channels = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255);
  return Math.max(...channels) - Math.min(...channels);
};

// Roles where colour is the content: errors, warnings and find matches.
const CONTENT_ROLES = new Set([
  "error",
  "errorForeground",
  "errorSurface",
  "warning",
  "warningForeground",
  "warningSurface",
  "searchMatchBackground",
  "searchMatchActiveBackground",
]);

describe("default dark theme", () => {
  it("is Understory: the book's palette, with colour only where it is the content", () => {
    const book = bookRoles();
    expect(Object.keys(book).toSorted()).toEqual([...THEME_COLOR_ROLES].toSorted());

    const expected = Object.fromEntries(
      THEME_COLOR_ROLES.map((role) => [role, toHex(book[role]!)]),
    );
    const actual = Object.fromEntries(
      THEME_COLOR_ROLES.map((role) => [role, toHex(UNDRSTRY_CODE_DARK_THEME_COLORS[role])]),
    );
    expect(actual).toEqual(expected);

    const saturated = THEME_COLOR_ROLES.filter(
      (role) => !CONTENT_ROLES.has(role) && chroma(actual[role]!) >= 0.05,
    );
    expect(saturated).toEqual([]);
  });
});

describe("Understory syntax", () => {
  it("draws keywords in bone, strings in moss, numbers in lilac and comments in italic", () => {
    expect(UNDERSTORY_DARK_SYNTAX.keyword?.color).toBe("#ecebe6");
    expect(UNDERSTORY_DARK_SYNTAX.string?.color).toBe("#7fb58a");
    expect(UNDERSTORY_DARK_SYNTAX.number?.color).toBe("#b5a3e0");
    expect(UNDERSTORY_DARK_SYNTAX.comment?.font_style).toBe("italic");
  });
});
