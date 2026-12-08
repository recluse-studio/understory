// Not `transparent: true`: Electron's transparent windows lose resizing and the shadow on some platforms.
export function windowSurfaceOptions(platform: NodeJS.Platform, shouldUseDarkColors: boolean) {
  switch (platform) {
    case "darwin":
      return {
        backgroundColor: "#00000000",
        vibrancy: "under-window",
        visualEffectState: "active",
      } as const;
    case "win32":
      return { backgroundColor: "#00000000", backgroundMaterial: "acrylic" } as const;
    default:
      return { backgroundColor: shouldUseDarkColors ? "#070709" : "#ffffff" } as const;
  }
}
