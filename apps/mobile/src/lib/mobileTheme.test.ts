import { describe, expect, it } from "vite-plus/test";
import { APPEARANCE_COLORS } from "@undrstrytools/shared/themePalettes";
import { readDefaultMobileThemeVariables } from "./mobileTheme.test-support";
import { getMobileThemeVariables, resolveMobileAppearance } from "./mobileTheme";

function relativeLuminance(hex: string): number {
  const channels = hex
    .slice(1)
    .match(/.{2}/g)!
    .map((channel) => Number.parseInt(channel, 16) / 255)
    .map((channel) => (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4));
  return 0.2126 * channels[0]! + 0.7152 * channels[1]! + 0.0722 * channels[2]!;
}

function contrastRatio(first: string, second: string): number {
  const firstLuminance = relativeLuminance(first);
  const secondLuminance = relativeLuminance(second);
  return (
    (Math.max(firstLuminance, secondLuminance) + 0.05) /
    (Math.min(firstLuminance, secondLuminance) + 0.05)
  );
}

describe("mobile appearance", () => {
  it.each(["light", "dark"] as const)(
    "ships the %s web colors in the static stylesheet with legible text on each layer",
    (mode) => {
      const variables = getMobileThemeVariables(mode);
      const colors = APPEARANCE_COLORS[mode];
      expect(readDefaultMobileThemeVariables(mode)).toEqual(variables);
      expect(variables["--color-screen"]).toBe(colors.canvas);
      expect(variables["--color-foreground"]).toBe(colors.text);
      expect(variables["--color-primary"]).toBe(colors.messageAction);
      for (const surface of [
        "--color-screen",
        "--color-sheet",
        "--color-grouped-card",
        "--color-card",
      ] as const) {
        for (const text of [
          "--color-foreground",
          "--color-foreground-secondary",
          "--color-foreground-muted",
        ] as const) {
          expect(contrastRatio(variables[text], variables[surface])).toBeGreaterThanOrEqual(4.5);
        }
      }
      expect(
        contrastRatio(variables["--color-primary"], variables["--color-primary-foreground"]),
      ).toBeGreaterThanOrEqual(4.5);
    },
  );

  it("reads the device only once when upgrading automatic preferences", () => {
    const mode = resolveMobileAppearance("system", () => "light");
    expect(mode).toBe("light");
    expect(
      resolveMobileAppearance(mode, () => {
        throw new Error("unexpected device read");
      }),
    ).toBe("light");
    expect(resolveMobileAppearance(undefined, () => null)).toBe("dark");
  });
});
