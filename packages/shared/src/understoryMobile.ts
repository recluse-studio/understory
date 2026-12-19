import type { UnderstoryIconName } from "./understoryIcons.ts";

// Android uses its system serif when Iowan is unavailable.
export function proseFontFamily(platform: string): string {
  return platform === "ios" ? "Iowan Old Style" : "serif";
}

// The book shapes for the glyphs mobile draws itself in place of SF Symbols, paired as web pairs
// their Lucide counterparts (UNDERSTORY_LUCIDE_REPLACEMENTS). Glyphs the book has no shape for keep
// their Tabler artwork.
export const UNDERSTORY_APP_SYMBOLS = {
  "file.diff": "diff",
  "arrow.triangle.pull": "merge",
  "arrow.triangle.branch": "twig",
  "arrow.branch": "twig",
  "git.commit": "commit",
  "git.issue": "mushroom",
  robot: "spiderling",
} as const satisfies Record<string, UnderstoryIconName>;
