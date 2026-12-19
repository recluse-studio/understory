import { EnvironmentId, ThreadId } from "@undrstrytools/contracts";
import {
  decodeComposerContextFragment,
  encodeComposerContextFragment,
} from "@undrstrytools/shared/composerContextClipboard";
import { threadLinkContextReferences } from "@undrstrytools/shared/composerContextReferences";
import { describe, expect, it } from "vite-plus/test";

import { resolveThreadReferenceCopyTarget } from "./threadReference.ts";

const thread = {
  threadRef: { environmentId: EnvironmentId.make("env-1"), threadId: ThreadId.make("thread-1") },
  title: "Fix the login flow",
};

describe("resolveThreadReferenceCopyTarget", () => {
  it("copies a thread chip that pastes back as the same thread on its machine", () => {
    const target = resolveThreadReferenceCopyTarget(thread);

    expect(target).toMatchObject({
      description: "Fix the login flow",
      successTitle: "Thread copied",
    });
    const pasted = decodeComposerContextFragment(encodeComposerContextFragment(target.fragment));
    expect(pasted).toEqual({
      version: 1,
      source: { environmentId: "env-1" },
      records: [
        expect.objectContaining({
          kind: "thread",
          environmentId: "env-1",
          threadId: "thread-1",
          title: "Fix the login flow",
        }),
      ],
    });
    expect(target.value).toBe("undrstry-thread://v2/env-1/thread-1");
    expect(threadLinkContextReferences(target.value, pasted!.records, () => undefined)).toEqual({
      text: `[Fix the login flow](undrstry-context://v1/thread/${pasted!.records[0]!.contextId})`,
      records: pasted!.records,
    });
  });
});
