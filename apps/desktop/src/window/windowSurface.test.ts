import { describe, expect, it } from "vite-plus/test";

import { windowSurfaceOptions } from "./windowSurface.ts";

describe("window surface per platform", () => {
  it("lets the operating system's material show through on macOS and Windows, and stays opaque on Linux", () => {
    expect(windowSurfaceOptions("darwin", true)).toEqual({
      backgroundColor: "#00000000",
      vibrancy: "under-window",
      visualEffectState: "active",
    });
    expect(windowSurfaceOptions("win32", true)).toEqual({
      backgroundColor: "#00000000",
      backgroundMaterial: "acrylic",
    });
    expect(windowSurfaceOptions("linux", true)).toEqual({ backgroundColor: "#070709" });
    expect(windowSurfaceOptions("linux", false)).toEqual({ backgroundColor: "#ffffff" });
  });
});
