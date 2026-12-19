import { useNavigation, useRoute, StackActions } from "@react-navigation/native";
import {
  isStandaloneIssueLink,
  resolveIssueLinkTarget,
} from "@undrstrytools/client-runtime/issue-links";
import { EnvironmentId, ThreadId } from "@undrstrytools/contracts";
import { useProjects, useThreadShell } from "../state/entities";
import { tryOpenWebLink } from "../lib/openExternalUrl";
import { appAtomRegistry } from "../state/atom-registry";
import { environmentServerConfigsAtom } from "../state/server";
import { issueTrackerEnvironment } from "../state/issueTrackers";
import { useAtomQueryRunner } from "../state/use-atom-query-runner";

// Only the newest press may navigate once its lookups return, so a slow older one cannot cover it.
let latestPress = 0;
function takeLatestPress(): () => boolean {
  const press = ++latestPress;
  return () => press === latestPress;
}

type SourceLinkContext = { readonly environmentId: string; readonly projectId: string };

// Layouts without a route pass the thread context explicitly.
export function useNavigateToSourceLink(options?: { readonly replace?: boolean }) {
  const navigation = useNavigation();
  const projects = useProjects();
  const replace = options?.replace;
  const readTrackerConnections = useAtomQueryRunner(issueTrackerEnvironment.connections, {
    reportFailure: false,
    reportDefect: false,
  });
  return async (url: string, context: SourceLinkContext | null) => {
    const isLatestPress = takeLatestPress();
    // Read at press time so a config push does not hand every link a new handler.
    const serverConfigs = appAtomRegistry.get(environmentServerConfigsAtom);
    const environmentId = context && EnvironmentId.make(context.environmentId);
    const issuesEnabled =
      environmentId !== null &&
      serverConfigs.get(environmentId)?.environment.capabilities.issues === true;
    // Only a standalone tracker's link needs the bindings, whose read probes the tracker.
    const connections =
      issuesEnabled && isStandaloneIssueLink(url)
        ? await readTrackerConnections({ environmentId, input: {} })
        : null;
    if (!isLatestPress()) return true;
    const issue =
      issuesEnabled && context !== null
        ? resolveIssueLinkTarget({
            url,
            projects: projects.filter((project) => project.environmentId === environmentId),
            preferredProjectId: context.projectId,
            trackers: connections?._tag === "Success" ? connections.value : undefined,
          })
        : null;
    if (!issue || !environmentId) return tryOpenWebLink(url, "markdown-link");
    const issueParams = {
      environmentId,
      projectId: issue.ref.projectId,
      tracker: issue.ref.tracker,
      ...(issue.ref.host === undefined ? {} : { host: issue.ref.host }),
      scope: issue.ref.scope,
      issueKey: issue.ref.key,
    };
    if (replace) navigation.dispatch(StackActions.replace("Issue", issueParams));
    else navigation.dispatch(StackActions.push("Issue", issueParams));
    return true;
  };
}

export function useOpenPullRequest(options?: {
  readonly replace?: boolean;
  readonly context?: SourceLinkContext;
}) {
  const route = useRoute();
  const routeContext = route.params as
    | {
        environmentId?: string | string[];
        projectId?: string | string[];
        threadId?: string | string[];
      }
    | undefined;
  const first = (value: string | string[] | undefined) => {
    const text = Array.isArray(value) ? value[0] : value;
    return text?.trim() ? text : undefined;
  };
  const environmentId = options?.context?.environmentId ?? first(routeContext?.environmentId);
  const threadId = first(routeContext?.threadId);
  const thread = useThreadShell(
    environmentId && threadId
      ? { environmentId: EnvironmentId.make(environmentId), threadId: ThreadId.make(threadId) }
      : null,
  );
  const projectId =
    options?.context?.projectId ?? first(routeContext?.projectId) ?? thread?.projectId;
  const navigateToSourceLink = useNavigateToSourceLink({ replace: options?.replace });
  return (url: string) =>
    navigateToSourceLink(
      url,
      environmentId && projectId
        ? { environmentId: String(environmentId), projectId: String(projectId) }
        : null,
    );
}
