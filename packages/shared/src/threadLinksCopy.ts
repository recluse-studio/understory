import type { EnvironmentId, ScopedThreadRef } from "@undrstrytools/contracts";
import { mFallback, msg } from "./en.ts";
import type { M } from "./en.ts";

import {
  formatThreadLink,
  replaceThreadLinks,
  threadLinkCandidates,
  threadLinkLabelText,
  type ThreadLink,
} from "./threadLinks.ts";

/** @public */
export function unknownThreadLinkLabel(
  link: ThreadLink,
  messageEnvironmentId: EnvironmentId,
  resolve: M = mFallback,
): string {
  return link.environmentId === null || link.environmentId === messageEnvironmentId
    ? resolve(msg("Thread no longer available"))
    : resolve(msg("Thread on another machine"));
}

/**
 * Keep explicit links to other computers actionable so the client can offer direct pairing.
 */
export function relabelThreadLinks(
  markdown: string,
  messageEnvironmentId: EnvironmentId,
  title: (ref: ScopedThreadRef, label: string | undefined) => string | undefined,
  resolve: M = mFallback,
): string {
  return replaceThreadLinks(markdown, (written, label) => {
    // A title is plain text; the written label is Markdown, read as text so it is escaped once.
    const text = label === undefined ? undefined : threadLinkLabelText(label);
    for (const ref of threadLinkCandidates(written, messageEnvironmentId)) {
      const current = title(ref, text);
      if (current === undefined) continue;
      return formatThreadLink(
        { environmentId: written.environmentId, threadId: ref.threadId },
        current.trim() || text || ref.threadId,
      );
    }
    if (written.environmentId !== null && written.environmentId !== messageEnvironmentId) {
      const environment = written.environmentId;
      return formatThreadLink(written, text?.trim() || resolve(msg`Thread on ${{ environment }}`));
    }
    if (label !== undefined && written.environmentId === null) return undefined;
    return label?.trim() || unknownThreadLinkLabel(written, messageEnvironmentId, resolve);
  });
}
