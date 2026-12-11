import * as NodeURL from "node:url";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, it } from "@effect/vitest";
import * as Effect from "effect/Effect";
import * as FileSystem from "effect/FileSystem";
import * as Path from "effect/Path";

it.layer(NodeServices.layer)(
  "D02: WSL, EPUB, Notebook viewer, and corporate policy are retired",
  (it) => {
    it.effect(
      "removes WSL, EPUB reader, Jupyter Notebook viewer, and corporate policy while keeping Office and PDF viewers",
      () =>
        Effect.gen(function* () {
          const fs = yield* FileSystem.FileSystem;
          const path = yield* Path.Path;
          const repoRoot = path.resolve(
            path.dirname(NodeURL.fileURLToPath(import.meta.url)),
            "../..",
          );

          // #37 Windows Subsystem for Linux (WSL)
          assert.isFalse(yield* fs.exists(path.join(repoRoot, "apps/desktop/src/wsl")));
          assert.isFalse(
            yield* fs.exists(path.join(repoRoot, "apps/desktop/src/ipc/methods/wsl.ts")),
          );
          assert.isFalse(
            yield* fs.exists(path.join(repoRoot, "apps/web/src/state/desktopWslState.ts")),
          );
          assert.isFalse(yield* fs.exists(path.join(repoRoot, "apps/web/src/wslPaths.ts")));

          const preload = yield* fs.readFileString(
            path.join(repoRoot, "apps/desktop/src/preload.ts"),
          );
          assert.notInclude(preload.toLowerCase(), "wsl");

          const ipcContracts = yield* fs.readFileString(
            path.join(repoRoot, "packages/contracts/src/ipc.ts"),
          );
          assert.notInclude(ipcContracts.toLowerCase(), "wsl");

          // #53 EPUB reader & audio narration
          assert.isFalse(yield* fs.exists(path.join(repoRoot, "apps/web/epub-preview.html")));
          assert.isFalse(yield* fs.exists(path.join(repoRoot, "apps/web/src/epubPreviewMain.tsx")));
          assert.isFalse(
            yield* fs.exists(path.join(repoRoot, "apps/web/src/components/files/EpubViewer.tsx")),
          );
          assert.isFalse(
            yield* fs.exists(
              path.join(repoRoot, "apps/web/src/components/files/EpubNarration.tsx"),
            ),
          );
          assert.isFalse(
            yield* fs.exists(path.join(repoRoot, "apps/web/src/components/files/epubPreview.ts")),
          );
          assert.isFalse(
            yield* fs.exists(
              path.join(repoRoot, "apps/mobile/src/features/files/EpubFilePreview.tsx"),
            ),
          );
          assert.isFalse(
            yield* fs.exists(
              path.join(repoRoot, "apps/mobile-nitro/src/features/files/EpubFilePreview.tsx"),
            ),
          );

          const webVite = yield* fs.readFileString(path.join(repoRoot, "apps/web/vite.config.ts"));
          assert.notInclude(webVite, "epub-preview.html");

          const knip = yield* fs.readFileString(path.join(repoRoot, "knip.jsonc"));
          assert.notInclude(knip, "epubPreviewMain");

          // #57 Jupyter Notebook viewer
          assert.isFalse(
            yield* fs.exists(
              path.join(repoRoot, "apps/web/src/components/files/NotebookPreview.tsx"),
            ),
          );
          assert.isFalse(
            yield* fs.exists(path.join(repoRoot, "packages/shared/src/notebookOutput.ts")),
          );

          const officeViewer = yield* fs.readFileString(
            path.join(repoRoot, "apps/web/src/components/files/OfficeViewer.tsx"),
          );
          assert.notInclude(officeViewer, "NotebookPreview");
          assert.notInclude(officeViewer, "EpubViewer");

          const filePreviewPanel = yield* fs.readFileString(
            path.join(repoRoot, "apps/web/src/components/files/FilePreviewPanel.tsx"),
          );
          assert.notInclude(filePreviewPanel, "NotebookPreview");
          assert.notInclude(filePreviewPanel, "EpubViewer");

          // #88 Corporate IT admin policy lock
          assert.isFalse(yield* fs.exists(path.join(repoRoot, "apps/server/src/policy")));
          assert.isFalse(yield* fs.exists(path.join(repoRoot, "apps/server/src/cli/policy.ts")));
          assert.isFalse(
            yield* fs.exists(path.join(repoRoot, "apps/desktop/src/app/DesktopManagedPolicy.ts")),
          );
          assert.isFalse(
            yield* fs.exists(path.join(repoRoot, "apps/web/src/components/ManagedPolicy.tsx")),
          );
          assert.isFalse(
            yield* fs.exists(path.join(repoRoot, "apps/web/src/state/managedPolicy.ts")),
          );
          assert.isFalse(
            yield* fs.exists(path.join(repoRoot, "packages/contracts/src/managedPolicy.ts")),
          );
          assert.isFalse(
            yield* fs.exists(path.join(repoRoot, "packages/shared/src/managedPolicyFile.ts")),
          );

          const binCli = yield* fs.readFileString(path.join(repoRoot, "apps/server/src/binCli.ts"));
          assert.notInclude(binCli, "cli/policy");
          assert.notInclude(binCli, "policyCommand");

          // Kept features remain intact
          assert.isTrue(
            yield* fs.exists(path.join(repoRoot, "apps/web/src/components/files/OfficeViewer.tsx")),
          );
          assert.isTrue(
            yield* fs.exists(path.join(repoRoot, "apps/web/src/components/files/PdfViewer.tsx")),
          );
          assert.isTrue(yield* fs.exists(path.join(repoRoot, "apps/desktop/src/main.ts")));
        }),
    );
  },
);
