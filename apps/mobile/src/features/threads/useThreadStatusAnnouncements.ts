import {
  onThreadRequestsResolved,
  requestOutcomeText,
} from "@undrstrytools/client-runtime/state/thread-requests";
import { scopedThreadKey } from "../../lib/scopedEntities";
import { useIsFocused } from "@react-navigation/native";
import {
  nextThreadAnnouncement,
  type ThreadAnnouncementMemory,
} from "@undrstrytools/client-runtime/state/thread-activity-announcement";
import { useEffect, useRef } from "react";
import { AccessibilityInfo } from "react-native";

import { m } from "../../i18n/messages";
import { useAppActive } from "../../lib/appState";
import {
  nextThreadActivitySnapshot,
  type ThreadActivityInput,
  type ThreadActivityMemory,
} from "./threadStatusAnnouncement";

/** Tells VoiceOver and TalkBack when the open thread starts working, needs the user, or finishes. */
export function useThreadStatusAnnouncements({
  threadKey,
  subject,
  detailBehind,
  approvalRequestId,
  userInputRequestId,
  shellRequestId,
  shellPendingUserInput,
  working,
  run,
}: ThreadActivityInput & {
  /** Null when nothing should be announced, such as a provider subagent's thread. */
  readonly threadKey: string | null;
  /** The thread's title, said after each status when another thread is on screen beside it. */
  readonly subject: string | null;
  /** See isDetailBehindShell. */
  readonly detailBehind: boolean;
}) {
  // A retained route stays mounted under the screen above it; it speaks only while shown,
  // and starts from a silent baseline when it is shown again.
  const focused = useIsFocused();
  const appActive = useAppActive();
  const activeKey = focused && appActive ? threadKey : null;
  const memoryRef = useRef<{
    threadKey: string;
    activity: ThreadActivityMemory;
    announcement: ThreadAnnouncementMemory;
  } | null>(null);
  // oxlint-disable-next-line undrstrycode/no-unreasoned-state-sync -- queue the confirmed decision without moving VoiceOver focus
  useEffect(() => {
    if (activeKey === null) return;
    return onThreadRequestsResolved((event) => {
      if (!event.outcomes || scopedThreadKey(event.environmentId, event.threadId) !== activeKey)
        return;
      const text = event.outcomes.map((outcome) => requestOutcomeText(outcome, m)).join(" ");
      AccessibilityInfo.announceForAccessibilityWithOptions(
        subject ? `${subject}. ${text}` : text,
        { queue: true },
      );
    });
  }, [activeKey, subject]);
  const runId = run?.runId ?? null;
  const runStatus = run?.status ?? null;

  // oxlint-disable-next-line undrstrycode/no-unreasoned-state-sync -- speaks committed status changes through the platform screen reader
  useEffect(() => {
    if (activeKey === null) {
      memoryRef.current = null;
      return;
    }
    if (detailBehind) return;
    const previous = memoryRef.current?.threadKey === activeKey ? memoryRef.current : null;
    const activity = nextThreadActivitySnapshot(previous?.activity ?? null, {
      approvalRequestId,
      userInputRequestId,
      shellRequestId,
      shellPendingUserInput,
      working,
      run: runId === null || runStatus === null ? null : { runId, status: runStatus },
    });
    const next = nextThreadAnnouncement(previous?.announcement ?? null, activity.snapshot, m);
    memoryRef.current = { threadKey: activeKey, activity, announcement: next.memory };
    // Queued, like the web's polite region, so VoiceOver doesn't cut off what it is reading.
    if (next.announcement !== null) {
      AccessibilityInfo.announceForAccessibilityWithOptions(
        subject === null ? next.announcement : `${next.announcement}: ${subject}`,
        { queue: true },
      );
    }
  }, [
    activeKey,
    subject,
    detailBehind,
    approvalRequestId,
    userInputRequestId,
    shellRequestId,
    shellPendingUserInput,
    working,
    runId,
    runStatus,
  ]);
}
