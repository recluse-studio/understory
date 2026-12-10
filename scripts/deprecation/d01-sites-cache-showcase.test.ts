import * as NodeURL from "node:url";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, it } from "@effect/vitest";
import * as Effect from "effect/Effect";
import * as FileSystem from "effect/FileSystem";
import * as Path from "effect/Path";

it.layer(NodeServices.layer)(
  "D01: public sites, task cache, and mobile showcase are retired",
  (it) => {
    it.effect(
      "removes apps/marketing, apps/docs, infra/task-cache, .task-cache.json, and mobile showcase",
      () =>
        Effect.gen(function* () {
          const fs = yield* FileSystem.FileSystem;
          const path = yield* Path.Path;
          const repoRoot = path.resolve(
            path.dirname(NodeURL.fileURLToPath(import.meta.url)),
            "../..",
          );

          assert.isFalse(yield* fs.exists(path.join(repoRoot, "apps/marketing")));
          assert.isFalse(yield* fs.exists(path.join(repoRoot, "apps/docs")));
          assert.isFalse(yield* fs.exists(path.join(repoRoot, "infra/task-cache")));
          assert.isFalse(yield* fs.exists(path.join(repoRoot, ".task-cache.json")));
          assert.isFalse(
            yield* fs.exists(path.join(repoRoot, "apps/mobile/src/features/showcase")),
          );
          assert.isFalse(
            yield* fs.exists(
              path.join(repoRoot, ".github/workflows/mobile-showcase-screenshots.yml"),
            ),
          );

          const rootPkg = yield* fs.readFileString(path.join(repoRoot, "package.json"));
          assert.notInclude(rootPkg, "@undrstrytools/marketing");
          assert.notInclude(rootPkg, "@undrstrytools/docs");
          assert.notInclude(rootPkg, "screenshots:mobile");

          const viteConfig = yield* fs.readFileString(path.join(repoRoot, "vite.config.ts"));
          assert.notInclude(viteConfig, "infra/task-cache");
          assert.notInclude(viteConfig, "apps/marketing");

          const mobileApp = yield* fs.readFileString(
            path.join(repoRoot, "apps/mobile/src/App.tsx"),
          );
          assert.notInclude(mobileApp, "features/showcase");
          assert.notInclude(mobileApp, "EXPO_PUBLIC_SHOWCASE");

          // Local repo documentation remains intact.
          assert.isTrue(yield* fs.exists(path.join(repoRoot, "docs/internals/01_architecture.md")));
        }),
    );
  },
);
