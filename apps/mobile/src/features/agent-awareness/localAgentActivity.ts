import type { EnvironmentThreadShell } from "@undrstrytools/client-runtime/state/models";
import {
  projectThreadAwarenessV2,
  type AgentAwarenessState,
} from "@undrstrytools/shared/agentAwareness";

import { scopedThreadKey } from "../../lib/scopedEntities";
import type { AgentActivityProps } from "../../widgets/AgentActivity";

type ActiveThreads = ReadonlyMap<string, AgentAwarenessState>;

function needsAttention({ phase }: AgentAwarenessState) {
  return phase === "waiting_for_approval" || phase === "waiting_for_input";
}

export function localAgentActivity(
  threads: readonly EnvironmentThreadShell[],
  previous: ActiveThreads,
  projectTitle: (thread: EnvironmentThreadShell) => string,
) {
  const active = new Map<string, AgentAwarenessState>();
  const alerts: AgentAwarenessState[] = [];
  for (const thread of threads) {
    if (thread.connectionPhase !== "connected" || thread.archivedAt || thread.deletedAt) continue;
    const key = scopedThreadKey(thread.environmentId, thread.id);
    const last = previous.get(key);
    if (
      !last &&
      thread.settledAt &&
      !thread.pendingSubagentRequest &&
      !thread.source.pendingRuntimeRequest &&
      !thread.source.activityRunStatus
    )
      continue;
    const activity = projectThreadAwarenessV2({
      environmentId: thread.environmentId,
      project: { title: projectTitle(thread) },
      thread: thread.source,
      pendingSubagentRequest: thread.pendingSubagentRequest
        ? {
            waitsForInput: thread.pendingSubagentRequest === "user_input",
            updatedAt: thread.source.updatedAt,
          }
        : null,
    });
    if (!activity) continue;

    const ended = activity.phase === "completed" || activity.phase === "failed";
    if (!ended) active.set(key, activity);
    // Cached history, initial sync and reconnects are baselines, never new alerts.
    if (last && last.phase !== activity.phase && (ended || needsAttention(activity))) {
      alerts.push(activity);
    }
  }
  return { active, alerts };
}

export function agentWidgetSnapshot(active: ActiveThreads): AgentActivityProps | null {
  const visible = [...active.values()].sort(
    (a, b) =>
      Number(needsAttention(b)) - Number(needsAttention(a)) ||
      b.updatedAt.localeCompare(a.updatedAt),
  );
  const first = visible[0];
  if (!first) return null;
  return {
    title: "Understory",
    subtitle: first.headline,
    activeCount: active.size,
    updatedAt: first.updatedAt,
    activities: visible.slice(0, 5).map(({ headline, detail: _detail, ...row }) => ({
      ...row,
      status: headline,
    })),
  };
}
