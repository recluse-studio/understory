import * as NodeURL from "node:url";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, it } from "@effect/vitest";
import * as Effect from "effect/Effect";
import * as FileSystem from "effect/FileSystem";
import * as Path from "effect/Path";

it.layer(NodeServices.layer)("D03: guest share links and prompt links are retired", (it) => {
  it.effect(
    "removes public read-only guest share links and shareable prompt links while keeping auth pairing",
    () =>
      Effect.gen(function* () {
        const fs = yield* FileSystem.FileSystem;
        const path = yield* Path.Path;
        const repoRoot = path.resolve(
          path.dirname(NodeURL.fileURLToPath(import.meta.url)),
          "../..",
        );

        // #34 Public read-only share links
        assert.isFalse(yield* fs.exists(path.join(repoRoot, "apps/server/src/guest")));
        assert.isFalse(
          yield* fs.exists(
            path.join(repoRoot, "apps/server/src/orchestration-v2/GuestShareDecider.ts"),
          ),
        );
        assert.isFalse(yield* fs.exists(path.join(repoRoot, "apps/web/src/components/guest")));
        assert.isFalse(yield* fs.exists(path.join(repoRoot, "apps/web/src/routes/guest.tsx")));
        assert.isFalse(yield* fs.exists(path.join(repoRoot, "apps/web/src/guestPage.ts")));
        assert.isFalse(
          yield* fs.exists(path.join(repoRoot, "packages/contracts/src/guestShare.ts")),
        );
        assert.isFalse(
          yield* fs.exists(path.join(repoRoot, "packages/contracts/src/guestStream.ts")),
        );
        assert.isFalse(
          yield* fs.exists(path.join(repoRoot, "packages/client-runtime/src/state/guestShare.ts")),
        );
        assert.isFalse(
          yield* fs.exists(
            path.join(repoRoot, "apps/mobile/src/features/threads/ThreadGuestShareSheet.tsx"),
          ),
        );
        assert.isFalse(
          yield* fs.exists(
            path.join(repoRoot, "apps/mobile-nitro/src/features/thread/ThreadGuestShareScreen.tsx"),
          ),
        );

        const rpcContracts = yield* fs.readFileString(
          path.join(repoRoot, "packages/contracts/src/rpc.ts"),
        );
        assert.notInclude(rpcContracts, "guestShare.create");
        assert.notInclude(rpcContracts, "guestShare");

        // #38 Shareable prompt links
        assert.isFalse(yield* fs.exists(path.join(repoRoot, "packages/shared/src/promptLinks.ts")));
        assert.isFalse(
          yield* fs.exists(path.join(repoRoot, "packages/shared/src/promptLinksCopy.ts")),
        );
        assert.isFalse(
          yield* fs.exists(path.join(repoRoot, "packages/client-runtime/src/promptLinks.ts")),
        );
        assert.isFalse(
          yield* fs.exists(path.join(repoRoot, "apps/web/src/components/promptLinks")),
        );
        assert.isFalse(
          yield* fs.exists(path.join(repoRoot, "apps/mobile/src/features/prompt-links")),
        );
        assert.isFalse(
          yield* fs.exists(path.join(repoRoot, "apps/mobile-nitro/src/features/prompt-links")),
        );

        // Kept features remain intact
        assert.isTrue(yield* fs.exists(path.join(repoRoot, "apps/web/src/routes/pair.tsx")));
        assert.isTrue(yield* fs.exists(path.join(repoRoot, "apps/server/src/cli/pair.ts")));
        assert.isTrue(
          yield* fs.exists(path.join(repoRoot, "apps/desktop/src/preview/GuestInput.ts")),
        );
      }),
  );
});
