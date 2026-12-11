import * as NodeURL from "node:url";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, it } from "@effect/vitest";
import * as Effect from "effect/Effect";
import * as FileSystem from "effect/FileSystem";
import * as Path from "effect/Path";

it.layer(NodeServices.layer)("D04: Jira is retired while Linear remains registered", (it) => {
  it.effect("removes packages/issue-tracker-jira and Jira registration while keeping Linear", () =>
    Effect.gen(function* () {
      const fs = yield* FileSystem.FileSystem;
      const path = yield* Path.Path;
      const repoRoot = path.resolve(path.dirname(NodeURL.fileURLToPath(import.meta.url)), "../..");

      // #30 Jira integration is removed
      assert.isFalse(yield* fs.exists(path.join(repoRoot, "packages/issue-tracker-jira")));

      const serverPackageJson = yield* fs.readFileString(
        path.join(repoRoot, "apps/server/package.json"),
      );
      assert.notInclude(serverPackageJson, "@undrstrytools/issue-tracker-jira");

      const issuePresentation = yield* fs.readFileString(
        path.join(repoRoot, "apps/web/src/components/issue/issuePresentation.tsx"),
      );
      assert.notInclude(issuePresentation, "JiraIcon");
      assert.notInclude(issuePresentation, "jira:");

      const registry = yield* fs.readFileString(
        path.join(repoRoot, "apps/server/src/issue/IssueTrackerRegistry.ts"),
      );
      assert.notInclude(registry, "issue-tracker-jira");
      assert.notInclude(registry, "Jira");

      // #29 Linear and #28 Issues workbench remain intact
      assert.isTrue(yield* fs.exists(path.join(repoRoot, "packages/issue-tracker-linear")));
      assert.include(serverPackageJson, "@undrstrytools/issue-tracker-linear");
      assert.include(issuePresentation, "LinearIcon");
      assert.include(registry, "issue-tracker-linear");
    }),
  );
});
