import { describe, expect, it } from "vite-plus/test";
import { proseFontFamily } from "@undrstrytools/shared/understoryMobile";

import { getMobileThemeVariables } from "./mobileTheme";

describe("Understory on mobile", () => {
  it("draws the default dark theme on the Understory ground in reading ink, and sets prose in the serif", () => {
    const dark = getMobileThemeVariables("dark");
    expect(dark["--color-screen"]).toBe("#0b0b0e");
    expect(dark["--color-foreground"]).toBe("#c9c7c1");
    expect(proseFontFamily("ios")).toBe("Iowan Old Style");
    expect(proseFontFamily("android")).toBe("serif");
  });
});
