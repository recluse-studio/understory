import { describe, expect, it } from "vite-plus/test";

import { deriveLayout, deriveWorkspacePaneLayout, nativeInspectorColumnWidth } from "./layout";

describe("native workspace sizing", () => {
  it.each([
    { width: 669, height: 951, hasHinge: true, nativeWorkspace: true, overlay: true },
    { width: 681, height: 951, hasHinge: false, nativeWorkspace: true, overlay: false },
  ])(
    "overlays only a native unfolded portrait Duo sidebar: %j",
    ({ overlay, nativeWorkspace, ...size }) => {
      const nativeMetrics = {
        ...size,
        horizontalSizeClass: "regular" as const,
        verticalBarEdge: "none" as const,
        safeArea: { top: 24, bottom: 20, left: 0, right: 0 },
        reservedRegions: [],
      };
      const layout = deriveLayout({ ...size, nativeMetrics, nativeWorkspace });
      expect(layout.variant === "medium").toBe(overlay);
      expect(layout.listPaneWidth).toBe(overlay ? 350 : size.width === 951 ? 304 : 280);
      for (const primarySidebarPreferredVisible of [true, false]) {
        expect(
          deriveWorkspacePaneLayout({
            layout,
            viewportWidth: size.width,
            primarySidebarPreferredVisible,
            auxiliaryPanePreferredVisible: false,
          }).contentPaneWidth,
        ).toBe(
          !overlay && primarySidebarPreferredVisible
            ? size.width - (layout.listPaneWidth ?? 0)
            : size.width,
        );
      }
    },
  );

  it.each([
    { width: 681, horizontalSizeClass: "regular" as const, split: true },
    { width: 680, horizontalSizeClass: "regular" as const, split: false },
    { width: 715, horizontalSizeClass: "compact" as const, split: false },
  ])("respects UIKit collapse and native column minimums: %j", ({ split, ...size }) => {
    const nativeMetrics = {
      ...size,
      height: 800,
      verticalBarEdge: "none" as const,
      safeArea: { top: 32, bottom: 20, left: 0, right: 0 },
      reservedRegions: [],
    };
    expect(
      deriveLayout({ ...nativeMetrics, nativeMetrics, nativeWorkspace: true }).usesSplitView,
    ).toBe(split);
  });
});

describe("width classes", () => {
  it.each([
    { width: 680, height: 900, variant: "compact" },
    { width: 681, height: 900, variant: "expanded" },
    { width: 720, height: 900, variant: "expanded" },
    { width: 900, height: 599, variant: "compact" },
  ] as const)("classes a window without native columns by size: %j", ({ variant, ...size }) => {
    expect(deriveLayout(size).variant).toBe(variant);
  });
});

describe("deriveWorkspacePaneLayout", () => {
  it.each([
    { width: 999, height: 834, docked: false },
    { width: 1_000, height: 1_376, docked: true },
  ])(
    "folds the inspector first without hiding the sidebar ($width wide)",
    ({ width, height, docked }) => {
      const layout = deriveLayout({ width, height });
      for (const primarySidebarPreferredVisible of [true, false]) {
        const panes = deriveWorkspacePaneLayout({
          layout,
          viewportWidth: width,
          primarySidebarPreferredVisible,
          auxiliaryPanePreferredVisible: true,
        });
        expect(panes.primarySidebarVisible).toBe(primarySidebarPreferredVisible);
        expect(panes.auxiliaryPaneVisible).toBe(docked);
        if (docked) {
          const inspector = nativeInspectorColumnWidth({
            viewportWidth: width,
            horizontalSafeArea: 0,
            sidebarWidth: width - panes.contentPaneWidth,
            fraction: 0.4,
          });
          expect(inspector).toBe(panes.auxiliaryPaneWidth);
          expect(panes.contentPaneWidth - inspector).toBeGreaterThanOrEqual(320);
        }
      }
    },
  );
});
