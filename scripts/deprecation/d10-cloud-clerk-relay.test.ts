// @effect-diagnostics-next-line nodeBuiltinImport:off
import * as NodeFS from "node:fs";
// @effect-diagnostics-next-line nodeBuiltinImport:off
import * as NodePath from "node:path";
import { describe, expect, it } from "vite-plus/test";

import { WS_METHODS } from "@undrstrytools/contracts";

const REPO_ROOT = NodePath.resolve(import.meta.dirname, "../..");

const RETIRED_PATHS = [
  "infra/relay",
  ".github/workflows/deploy-relay.yml",
  ".github/workflows/relay-preview.yml",
  ".github/workflows/relay-preview-cleanup.yml",
  ".github/workflows/web-preview.yml",
  "apps/server/src/cloud",
  "apps/server/src/relay",
  "apps/server/src/cli/connect.ts",
  "apps/server/src/cli/connectRequest.ts",
  "apps/web/src/hostedPairing.ts",
  "apps/web/src/cloud",
  "apps/web/src/components/cloud",
  "apps/web/src/components/clerk",
  "apps/web/src/components/HostedEmptyState.tsx",
  "apps/web/src/routes/welcome.tsx",
  "apps/web/src/routes/connect.tsx",
  "apps/web/src/routes/connect-agent.tsx",
  "apps/web/src/routes/approve-agent.tsx",
  "apps/desktop/src/app/DesktopClerk.ts",
  "apps/mobile/src/features/cloud",
  "apps/mobile-nitro/Modules/UndrstryClerk",
];

const PACKAGE_JSON_PATHS = [
  "package.json",
  "apps/desktop/package.json",
  "apps/mobile/package.json",
  "apps/server/package.json",
  "apps/web/package.json",
  "packages/client-runtime/package.json",
  "packages/contracts/package.json",
  "packages/shared/package.json",
];

describe("D10: Connect Cloud, Clerk, hosted mode, and relay worker are retired", () => {
  it("removes infra/relay, cloud/relay/clerk directories, cloud.* RPCs, and @clerk/* deps while keeping local/tailscale/ssh intact", () => {
    for (const rel of RETIRED_PATHS) {
      expect(NodeFS.existsSync(NodePath.join(REPO_ROOT, rel)), `${rel} should be deleted`).toBe(
        false,
      );
    }

    const wsMethodKeys = Object.keys(WS_METHODS);
    expect(wsMethodKeys.filter((k) => k.startsWith("cloud"))).toEqual([]);

    for (const rel of PACKAGE_JSON_PATHS) {
      const fullPath = NodePath.join(REPO_ROOT, rel);
      if (!NodeFS.existsSync(fullPath)) continue;
      const pkg = JSON.parse(NodeFS.readFileSync(fullPath, "utf8")) as {
        dependencies?: Record<string, string>;
        devDependencies?: Record<string, string>;
      };
      const allDeps = { ...pkg.dependencies, ...pkg.devDependencies };
      const clerkDeps = Object.keys(allDeps).filter((d) => d.startsWith("@clerk/"));
      expect(clerkDeps, `${rel} should have no @clerk/* deps`).toEqual([]);
    }

    expect(NodeFS.existsSync(NodePath.join(REPO_ROOT, "apps/server/src/cli/pair.ts"))).toBe(true);
    expect(NodeFS.existsSync(NodePath.join(REPO_ROOT, "packages/tailscale"))).toBe(true);
    expect(NodeFS.existsSync(NodePath.join(REPO_ROOT, "packages/ssh"))).toBe(true);
  });
});
