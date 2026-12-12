import { assert, it } from "@effect/vitest";
import * as Effect from "effect/Effect";
import * as FileSystem from "effect/FileSystem";
import * as Path from "effect/Path";
import * as NodeServices from "@effect/platform-node/NodeServices";

it.layer(NodeServices.layer)("D05: ACP Registry, fx, Kiro, and Replay retirement", (it) => {
  it.effect("ACP Registry, fx, Kiro, and Replay are retired while 7 providers stay", () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem;
      const path = yield* Path.Path;
      const repoRoot = path.resolve(import.meta.dirname, "../..");

      const deletedPaths = [
        "packages/provider-fx",
        "packages/provider-kiro",
        "packages/provider-acp-registry",
        "packages/contracts/src/acpRegistry.ts",
        "apps/web/src/components/DevReplayHost.tsx",
        "apps/web/src/components/settings/AcpSessionManagementSection.tsx",
        "apps/web/src/components/settings/AcpRegistrySearchStep.tsx",
        "apps/web/src/components/settings/AcpRegistryIcon.tsx",
        "apps/server/scripts/dev-replay-agent.ts",
        "apps/server/scripts/dev-replay",
        "scripts/scenarios",
        "scripts/prove-scenario.ts",
      ];

      for (const rel of deletedPaths) {
        assert.isFalse(yield* fs.exists(path.join(repoRoot, rel)), `expected ${rel} to be deleted`);
      }

      const rpc = yield* fs.readFileString(path.join(repoRoot, "packages/contracts/src/rpc.ts"));
      assert.notInclude(rpc, "AcpRegistry");

      const builtInDrivers = yield* fs.readFileString(
        path.join(repoRoot, "apps/server/src/provider/builtInDrivers.ts"),
      );
      assert.notInclude(builtInDrivers, "FxDriver");
      assert.notInclude(builtInDrivers, "KiroDriver");
      assert.notInclude(builtInDrivers, "AcpRegistryDriver");

      // All 7 kept providers remain registered
      for (const driver of [
        "CodexDriver",
        "ClaudeDriver",
        "CursorDriver",
        "OpenCodeDriver",
        "AntigravityDriver",
        "PiDriver",
        "MuseDriver",
      ]) {
        assert.include(builtInDrivers, driver, `expected ${driver} to remain registered`);
      }

      const serverPackageJson = yield* fs.readFileString(
        path.join(repoRoot, "apps/server/package.json"),
      );
      assert.notInclude(serverPackageJson, "@undrstrytools/provider-fx");
      assert.notInclude(serverPackageJson, "@undrstrytools/provider-kiro");
      assert.notInclude(serverPackageJson, "@undrstrytools/provider-acp-registry");
    }),
  );
});
