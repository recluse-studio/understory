import { assert, it } from "@effect/vitest";
import * as Effect from "effect/Effect";
import * as FileSystem from "effect/FileSystem";
import * as Path from "effect/Path";
import * as NodeServices from "@effect/platform-node/NodeServices";

it.layer(NodeServices.layer)("D06: Six non-GitHub git forges retirement", (it) => {
  it.effect("six non-GitHub forges are retired while GitHub and Cursor Origin remain", () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem;
      const path = yield* Path.Path;
      const repoRoot = path.resolve(import.meta.dirname, "../..");

      const deletedPackages = [
        "packages/source-control-gitlab",
        "packages/source-control-azure-devops",
        "packages/source-control-forgejo",
        "packages/source-control-tanstack-source",
        "packages/source-control-bitbucket",
        "packages/source-control-gitcafe",
      ];

      for (const rel of deletedPackages) {
        assert.isFalse(yield* fs.exists(path.join(repoRoot, rel)), `expected ${rel} to be deleted`);
      }

      assert.isTrue(yield* fs.exists(path.join(repoRoot, "packages/source-control-github")));
      assert.isTrue(yield* fs.exists(path.join(repoRoot, "packages/source-control-cursor-origin")));
      assert.isTrue(yield* fs.exists(path.join(repoRoot, "packages/source-control-core")));

      const registrySource = yield* fs.readFileString(
        path.join(repoRoot, "packages/source-control-definitions/src/registry.ts"),
      );
      for (const retired of [
        "source-control-gitlab",
        "source-control-azure-devops",
        "source-control-forgejo",
        "source-control-tanstack-source",
        "source-control-bitbucket",
        "source-control-gitcafe",
      ]) {
        assert.notInclude(registrySource, retired);
      }
      assert.include(registrySource, "source-control-github");
      assert.include(registrySource, "source-control-cursor-origin");

      const serverPackageJson = yield* fs.readFileString(
        path.join(repoRoot, "apps/server/package.json"),
      );
      for (const pkg of [
        "@undrstrytools/source-control-gitlab",
        "@undrstrytools/source-control-azure-devops",
        "@undrstrytools/source-control-forgejo",
        "@undrstrytools/source-control-tanstack-source",
        "@undrstrytools/source-control-bitbucket",
        "@undrstrytools/source-control-gitcafe",
      ]) {
        assert.notInclude(serverPackageJson, pkg);
      }
    }),
  );
});
