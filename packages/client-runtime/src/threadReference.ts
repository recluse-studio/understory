import type { ComposerContextClipboardFragment, ScopedThreadRef } from "@undrstrytools/contracts";
import { threadContextRecord } from "@undrstrytools/shared/composerContextReferences";
import { threadLinkHref } from "@undrstrytools/shared/threadLinks";

import { mFallback, msg } from "@undrstrytools/shared/en";
import type { M } from "@undrstrytools/shared/en";

export interface ThreadReferenceCopyTarget {
  /** Portable reference without a host address or credentials. */
  readonly value: string;
  /** What a toast or palette row shows for the copy. */
  readonly description: string;
  /** Undrstry's clipboard format, which pastes a thread back into a composer as a chip. */
  readonly fragment: ComposerContextClipboardFragment;
  readonly clipboardTarget: string;
  readonly successTitle: string;
  readonly failureTitle: string;
}

export function resolveThreadReferenceCopyTarget(
  { threadRef, title }: { readonly threadRef: ScopedThreadRef; readonly title: string },
  resolve: M = mFallback,
): ThreadReferenceCopyTarget {
  const record = threadContextRecord(threadRef, title);
  return {
    value: threadLinkHref(threadRef),
    description: record.title,
    fragment: { version: 1, source: { environmentId: threadRef.environmentId }, records: [record] },
    clipboardTarget: "thread",
    successTitle: resolve(msg("Thread copied")),
    failureTitle: resolve(msg("Failed to copy thread")),
  };
}
