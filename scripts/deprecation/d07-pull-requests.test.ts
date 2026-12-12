// @effect-diagnostics-next-line nodeBuiltinImport:off
import * as NodeFS from "node:fs";
// @effect-diagnostics-next-line nodeBuiltinImport:off
import * as NodePath from "node:path";
import { describe, expect, it } from "vite-plus/test";
import { WS_METHODS } from "@undrstrytools/contracts";

const REPO_ROOT = NodePath.resolve(import.meta.dirname, "../..");

const RETIRED_PATHS = [
  "apps/server/src/pullRequest",
  "apps/server/src/orchestration-v2/PullRequestSyncReactor.ts",
  "apps/server/src/orchestration-v2/PullRequestWatchReactor.ts",
  "apps/server/src/orchestration-v2/pullRequestWatch.ts",
  "apps/server/src/orchestration-v2/ThreadPullRequestService.ts",
  "apps/server/src/mcp/toolkits/pullRequests",
  "apps/web/src/components/pullRequest",
  "apps/web/src/routes/_chat.pull-requests.tsx",
  "apps/web/src/components/PullRequestThreadDialog.tsx",
  "apps/web/src/components/PullRequestContextDetails.tsx",
  "apps/mobile/src/features/pull-requests",
  "apps/mobile-nitro/src/features/pull-requests",
] as const;

const KEPT_PATHS = [
  "apps/web/src/components/DiffPanel.tsx",
  "packages/source-control-github",
] as const;

describe("D07: Pull Requests workbench is retired while local Diff and GitHub stay", () => {
  it("removes all retired pull request directories and files", () => {
    const remaining = RETIRED_PATHS.filter((relPath) =>
      NodeFS.existsSync(NodePath.join(REPO_ROOT, relPath)),
    );
    expect(remaining).toEqual([]);
  });

  it("removes all pullRequests.* methods from WS_METHODS", () => {
    const prMethods = Object.values(WS_METHODS).filter(
      (method) => typeof method === "string" && method.startsWith("pullRequests."),
    );
    expect(prMethods).toEqual([]);
  });

  it("keeps local DiffPanel and source-control-github intact", () => {
    for (const relPath of KEPT_PATHS) {
      expect(NodeFS.existsSync(NodePath.join(REPO_ROOT, relPath))).toBe(true);
    }
  });
});
