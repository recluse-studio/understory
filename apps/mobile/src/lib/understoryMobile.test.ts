import { describe, expect, it } from "vite-plus/test";
import { proseFontFamily } from "@undrstrytools/shared/understoryMobile";

import { DEFAULT_MOBILE_THEME_ID } from "./mobileTheme";
import { getMobileThemeRuntimeVariables } from "./mobileThemeVariables";

describe("Understory on mobile", () => {
  it("draws the default dark theme on the Understory ground in bone ink, and sets prose in the serif", () => {
    const dark = getMobileThemeRuntimeVariables(DEFAULT_MOBILE_THEME_ID, "dark", "ios");
    expect(dark["--color-screen"]).toBe("#0b0b0e");
    expect(dark["--color-foreground"]).toBe("#ecebe6");
    expect(proseFontFamily("ios")).toBe("Iowan Old Style");
    expect(proseFontFamily("android")).toBe("serif");
  });
});
