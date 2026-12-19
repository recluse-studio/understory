import { scopedThreadKey } from "@undrstrytools/client-runtime/environment";
import { thrownErrorMessage } from "@undrstrytools/client-runtime/errors";
import type { ScopedThreadRef } from "@undrstrytools/contracts";
import { useRouter } from "@tanstack/react-router";
import { type MouseEvent } from "react";
import { msg } from "@undrstrytools/client-runtime/en";

import { sourceControlClients } from "@undrstrytools/client-runtime/source-control-clients";

import { canOpenLinksInApp } from "../browser/browserLinkTarget";
import { useOpenLink } from "../browser/useOpenLink";
import { useClientSettings } from "../hooks/useSettings";
import { stackedThreadToast, toastManager } from "../components/ui/toast";
import { m } from "../i18n/messages";
import { rightPanelHostRef, useRightPanelStore } from "../rightPanelStore";
import {
  selectThreadBranchBaseRef,
  selectThreadDiffPanelSelection,
  useDiffPanelStore,
} from "../diffPanelStore";

import { readProject, readThreadShell } from "../state/entities";
import { reviewEnvironment } from "../state/review";
import { useAtomQueryRunner } from "../state/use-atom-query-runner";

function isModifiedClick(
  event: Pick<MouseEvent<HTMLElement>, "metaKey" | "ctrlKey"> &
    Partial<Pick<MouseEvent<HTMLElement>, "button" | "shiftKey" | "altKey">>,
): boolean {
  return event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button === 1;
}

export function useOpenChangeRequestLink(
  threadRef?: ScopedThreadRef,
): (
  event: Pick<
    MouseEvent<HTMLElement>,
    "preventDefault" | "stopPropagation" | "metaKey" | "ctrlKey"
  > &
    Partial<Pick<MouseEvent<HTMLElement>, "button" | "shiftKey" | "altKey">>,
  targetUrl: string,
  targetThreadRef?: ScopedThreadRef,
  onCommitUnavailable?: () => void,
) => boolean {
  const router = useRouter();
  const ignoreWhitespace = useClientSettings((settings) => settings.diffIgnoreWhitespace);
  const browserLinkTarget = useClientSettings((settings) => settings.browserLinkTarget);
  const readDiffPreview = useAtomQueryRunner(reviewEnvironment.diffPreview, {
    reportFailure: false,
    refresh: true,
  });
  const openLink = useOpenLink(threadRef);
  return (event, targetUrl, targetThreadRef, onCommitUnavailable) => {
    if (isModifiedClick(event)) return false;
    if (sourceControlClients.parseChangeRequestUrl(targetUrl) !== null) {
      event.preventDefault();
      event.stopPropagation();
      void openLink(targetUrl, { event, threadRef: targetThreadRef }).catch(console.error);
      return true;
    }
    const clickedThreadRef = targetThreadRef ?? threadRef;
    const resolvedThreadRef = clickedThreadRef ? rightPanelHostRef(clickedThreadRef) : undefined;
    const commitThread = resolvedThreadRef ? readThreadShell(resolvedThreadRef) : null;
    const commitProject =
      commitThread && resolvedThreadRef
        ? readProject({
            environmentId: resolvedThreadRef.environmentId,
            projectId: commitThread.projectId,
          })
        : null;
    const identity = commitProject?.repositoryIdentity;
    const parsedCommit = sourceControlClients.parseCommitUrl(targetUrl, identity?.provider);
    if (
      parsedCommit !== null &&
      commitThread &&
      clickedThreadRef &&
      resolvedThreadRef &&
      commitProject?.environmentId === resolvedThreadRef.environmentId &&
      identity &&
      identity.provider === parsedCommit.definition.kind &&
      parsedCommit.definition.isChangeRequestInRepository(identity, parsedCommit.link)
    ) {
      const commit = parsedCommit.link;
      event.preventDefault();
      event.stopPropagation();
      const hostKey = scopedThreadKey(resolvedThreadRef);
      const userActionRevision = useRightPanelStore.getState().markUserAction(resolvedThreadRef);
      const isLatestOpen = takeLatestDeferredLinkOpen();
      // Leaving the thread cancels the open for good, so returning before the lookup ends cannot revive it.
      let leftThread = false;
      const stopWatchingRoute = router.subscribe("onBeforeLoad", ({ pathChanged }) => {
        if (pathChanged) leftThread = true;
      });
      const baseRef = selectThreadBranchBaseRef(useDiffPanelStore.getState(), resolvedThreadRef);
      const selection = selectThreadDiffPanelSelection(
        useDiffPanelStore.getState().byThreadKey,
        resolvedThreadRef,
      );
      void readDiffPreview({
        environmentId: resolvedThreadRef.environmentId,
        input: {
          cwd: commitThread.worktreePath ?? commitProject.workspaceRoot,
          ...(baseRef ? { baseRef } : {}),
          commitSha: commit.sha,
          ignoreWhitespace,
        },
      })
        .then((result) => {
          if (
            leftThread ||
            !isLatestOpen() ||
            scopedThreadKey(rightPanelHostRef(clickedThreadRef)) !== hostKey ||
            useRightPanelStore.getState().getUserActionRevision(resolvedThreadRef) !==
              userActionRevision ||
            selectThreadDiffPanelSelection(
              useDiffPanelStore.getState().byThreadKey,
              resolvedThreadRef,
            ) !== selection
          )
            return;
          if (
            result._tag === "Success" &&
            result.value.sources.some(
              (source) => source.kind === "commit" && source.headRef === commit.sha,
            )
          ) {
            useDiffPanelStore.getState().selectCommit(resolvedThreadRef, commit.sha, null);
            useRightPanelStore.getState().open(resolvedThreadRef, "diff");
            return;
          }
          if (onCommitUnavailable) return onCommitUnavailable();
          // A popup opened after the lookup has lost the click's activation, so browsers block it.
          if (
            window.desktopBridge === undefined &&
            (browserLinkTarget !== "app" || !canOpenLinksInApp(resolvedThreadRef))
          ) {
            const toastId = toastManager.add(
              stackedThreadToast({
                type: "info",
                title: m(msg("This commit is not in the thread's workspace")),
                actionProps: {
                  children: m(msg("Open link")),
                  onClick: () => {
                    toastManager.close(toastId);
                    window.open(targetUrl, "_blank", "noopener,noreferrer");
                  },
                },
              }),
            );
            return;
          }
          return openLink(targetUrl, {
            event: { metaKey: event.metaKey, ctrlKey: event.ctrlKey, button: event.button },
            threadRef: resolvedThreadRef,
          });
        })
        .catch((error: unknown) => console.error(error))
        .finally(stopWatchingRoute);
      return true;
    }
    return false;
  };
}

let latestDeferredLinkOpen = 0;

// Every link open that waits on a lookup takes a place here; only the newest may apply its result.
function takeLatestDeferredLinkOpen(): () => boolean {
  const open = ++latestDeferredLinkOpen;
  return () => open === latestDeferredLinkOpen;
}

// A side chat's panel actions land on its host thread's panel, so watch the host.
function panelUnchangedSinceNow(panel: ScopedThreadRef): () => boolean {
  const host = rightPanelHostRef(panel);
  const revision = useRightPanelStore.getState().getUserActionRevision(host);
  return () =>
    rightPanelHostRef(panel) === host &&
    useRightPanelStore.getState().getUserActionRevision(host) === revision;
}

/**
 * Starts a link open that waits on a lookup. The returned check is false once the user has started
 * another such open, opened, closed or navigated somewhere else, so a slow lookup cannot take over
 * a newer destination.
 */
export function startDeferredChangeRequestLinkOpen(panel?: ScopedThreadRef): () => boolean {
  const isLatestOpen = takeLatestDeferredLinkOpen();
  const isPanelUnchanged = panel === undefined ? () => true : panelUnchangedSinceNow(panel);
  const location = window.location.href;
  return () => isLatestOpen() && window.location.href === location && isPanelUnchanged();
}

export function useOpenPrLink(threadRef?: ScopedThreadRef) {
  const openLink = useOpenLink(threadRef);
  return (event: MouseEvent<HTMLElement>, prUrl: string, targetThreadRef?: ScopedThreadRef) => {
    if (event.button > 1) return false;
    event.stopPropagation();
    const openInBrowser = isModifiedClick(event);
    const isAnchor =
      event.currentTarget instanceof HTMLAnchorElement && event.currentTarget.href.length > 0;
    // Native links handle modified clicks; buttons still need openExternal.
    if (openInBrowser && isAnchor) return false;

    event.preventDefault();

    void openLink(prUrl, { event, threadRef: targetThreadRef }).catch((error: unknown) => {
      console.error(error);
      toastManager.add(
        stackedThreadToast({
          type: "error",
          title: m(msg("Unable to open pull request link")),
          description: thrownErrorMessage(error, m) ?? m(msg("An error occurred.")),
        }),
      );
    });
    return false;
  };
}
