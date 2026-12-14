// @effect-diagnostics nodeBuiltinImport:off - Tests exercise root env file precedence directly.
import * as NodeFS from "node:fs";
import * as NodeOS from "node:os";
import * as NodePath from "node:path";
import { afterEach, describe, expect, it } from "vite-plus/test";

import { loadRepoEnv } from "./public-config.ts";

const temporaryDirectories: string[] = [];

afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) {
    NodeFS.rmSync(directory, { recursive: true, force: true });
  }
});

describe("loadRepoEnv", () => {
  it("applies process, root local, and root precedence in that order", () => {
    const repoRoot = makeTemporaryDirectory();
    NodeFS.writeFileSync(
      NodePath.join(repoRoot, ".env"),
      "APP_VARIANT=development\nUNDRSTRYCODE_MOBILE_OTLP_TRACES_URL=https://root.example.test\n",
    );
    NodeFS.writeFileSync(
      NodePath.join(repoRoot, ".env.local"),
      "APP_VARIANT=preview\nEXPO_PUBLIC_OTLP_TRACES_URL=https://local.example.test\n",
    );

    expect(loadRepoEnv({ baseEnv: {}, repoRoot })).toMatchObject({
      APP_VARIANT: "preview",
      UNDRSTRYCODE_MOBILE_OTLP_TRACES_URL: "https://local.example.test",
    });
    expect(
      loadRepoEnv({
        baseEnv: {
          APP_VARIANT: "production",
          UNDRSTRYCODE_MOBILE_OTLP_TRACES_URL: "https://ci.example.test",
          EXPO_PUBLIC_OTLP_TRACES_DATASET: "fixture",
        },
        repoRoot,
      }),
    ).toMatchObject({
      APP_VARIANT: "production",
      EXPO_PUBLIC_OTLP_TRACES_URL: "https://ci.example.test",
      UNDRSTRYCODE_MOBILE_OTLP_TRACES_DATASET: "fixture",
    });
  });
});

function makeTemporaryDirectory() {
  const directory = NodeFS.mkdtempSync(
    NodePath.join(NodeOS.tmpdir(), "undrstrycode-public-config-"),
  );
  temporaryDirectories.push(directory);
  return directory;
}
