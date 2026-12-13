// @effect-diagnostics-next-line nodeBuiltinImport:off
import * as NodeFS from "node:fs";
// @effect-diagnostics-next-line nodeBuiltinImport:off
import * as NodePath from "node:path";

import { describe, expect, it } from "vite-plus/test";

const REPO_ROOT = NodePath.resolve(import.meta.dirname, "../..");

const RETIRED_PATHS = [
  "apps/web/src/openVsxThemes.ts",
  "apps/web/src/vscodeThemeImport.ts",
  "apps/web/src/components/settings/ThemeEditorPanel.tsx",
  "apps/server/src/environmentTheme.ts",
  "apps/server/src/cli/theme.ts",
  "apps/server/src/mcp/toolkits/theme",
] as const;

describe("D08: custom theme editor and VS Code / OpenVSX theme importer deprecation", () => {
  it("custom theme studio is retired while Understory dark/light themes remain", () => {
    for (const relPath of RETIRED_PATHS) {
      expect(
        NodeFS.existsSync(NodePath.join(REPO_ROOT, relPath)),
        `${relPath} should be deleted`,
      ).toBe(false);
    }

    const themePalettesPath = NodePath.join(REPO_ROOT, "packages/shared/src/themePalettes.ts");
    expect(NodeFS.existsSync(themePalettesPath), "themePalettes.ts must remain").toBe(true);
    const palettesSource = NodeFS.readFileSync(themePalettesPath, "utf8");
    expect(palettesSource).toContain("dark");
    expect(palettesSource).toContain("light");
  });
});
