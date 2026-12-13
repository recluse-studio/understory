// @effect-diagnostics-next-line nodeBuiltinImport:off
import * as NodeFS from "node:fs";
// @effect-diagnostics-next-line nodeBuiltinImport:off
import * as NodePath from "node:path";

import { WS_METHODS } from "@undrstrytools/contracts";
import { describe, expect, it } from "vite-plus/test";

const REPO_ROOT = NodePath.resolve(import.meta.dirname, "../..");

const RETIRED_PATHS = [
  "apps/desktop/src/updates",
  "apps/desktop/src/ipc/methods/updates.ts",
  "apps/server/src/desktopUpdate",
  "apps/server/src/cloud/selfUpdate.ts",
  "apps/server/src/cli/update.ts",
  "apps/server/src/cli/serviceLauncher.ts",
  "apps/server/src/cli/servicePreflight.ts",
  "apps/mobile/src/features/updates",
] as const;

const RETIRED_RPCS = [
  "serverCommitDesktopUpdate",
  "serverGetNpmRelease",
  "serverUpdateServer",
  "serverUpdateServerWithProgress",
] as const;

describe("D09: automatic upstream updater and nightly channel deprecation", () => {
  it("auto-updater and nightly channel are retired", () => {
    for (const relPath of RETIRED_PATHS) {
      expect(
        NodeFS.existsSync(NodePath.join(REPO_ROOT, relPath)),
        `${relPath} should be deleted`,
      ).toBe(false);
    }

    const wsMethodKeys = Object.keys(WS_METHODS);
    for (const rpc of RETIRED_RPCS) {
      expect(wsMethodKeys).not.toContain(rpc);
    }

    const desktopPkg = JSON.parse(
      NodeFS.readFileSync(NodePath.join(REPO_ROOT, "apps/desktop/package.json"), "utf8"),
    ) as {
      dependencies?: Record<string, string>;
      devDependencies?: Record<string, string>;
    };
    expect(desktopPkg.dependencies?.["electron-updater"]).toBeUndefined();
    expect(desktopPkg.devDependencies?.["electron-updater"]).toBeUndefined();
  });
});
