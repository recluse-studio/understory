import type { UnderstoryIconName } from "./understoryIcons.ts";

// Agent prose is set in the serif on mobile as on web (design book): Iowan Old Style ships with iOS;
// Android has no Iowan, so it takes its system serif.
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

// Woodland Look.wash(strength): translucent bone (#ecebe6) washes over #0b0b0e ground.
export const UNDERSTORY_WASH = {
  slot: "rgba(236, 235, 230, 0.03)",
  resting: "rgba(236, 235, 230, 0.035)",
  input: "rgba(236, 235, 230, 0.06)",
  hover: "rgba(236, 235, 230, 0.07)",
  focus: "rgba(236, 235, 230, 0.1)",
  active: "rgba(236, 235, 230, 0.11)",
  selected: "rgba(236, 235, 230, 0.13)",
  waiting: "rgba(236, 235, 230, 0.14)",
  open: "rgba(236, 235, 230, 0.16)",
  working: "rgba(236, 235, 230, 0.2)",
} as const;
