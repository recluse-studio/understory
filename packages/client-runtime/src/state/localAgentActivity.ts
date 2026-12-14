import {
  projectThreadAwarenessV2,
  type AgentAwarenessState,
} from "@undrstrytools/shared/agentAwareness";

import { scopedThreadKey } from "../environment/scoped.ts";
import type { EnvironmentThreadShell } from "./models.ts";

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
    const key = scopedThreadKey({ environmentId: thread.environmentId, threadId: thread.id });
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

export function agentWidgetSnapshot(active: ActiveThreads) {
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

export type LocalAgentActivitySource =
  | { readonly kind: "disabled" }
  | { readonly kind: "snapshot"; readonly aggregate: ReturnType<typeof agentWidgetSnapshot> };

interface ActivityInputs {
  readonly alerts: boolean;
  readonly live: boolean;
  readonly foreground: number;
  readonly threads: readonly EnvironmentThreadShell[];
}

export function createLocalAgentActivity(options: {
  readonly projectTitle: (thread: EnvironmentThreadShell) => string;
  readonly onError: (operation: "notify" | "publish", error: unknown) => void;
  readonly notify: (alert: AgentAwarenessState) => Promise<unknown>;
  readonly publish: ((source: LocalAgentActivitySource) => Promise<void>) | undefined;
}) {
  let active: ActiveThreads = new Map();
  let latest: { key: string } | undefined;
  let pending = Promise.resolve();

  function update(input: ActivityInputs | null) {
    if (!input) return pending;
    const next = localAgentActivity(
      input.threads,
      active,
      input.live ? options.projectTitle : () => "Understory",
    );
    active = next.active;
    if (input.alerts) {
      for (const alert of next.alerts) {
        void options.notify(alert).catch((error: unknown) => options.onError("notify", error));
      }
    }

    const { publish } = options;
    if (!publish) return pending;
    const source: LocalAgentActivitySource = input.live
      ? { kind: "snapshot", aggregate: agentWidgetSnapshot(active) }
      : { kind: "disabled" };
    const key = JSON.stringify([input.live ? input.foreground : 0, source]);
    if (latest?.key === key) return pending;
    const request = { key };
    latest = request;
    // Finish any in-flight native write before clearing names or publishing the newest snapshot.
    pending = pending
      .then(() => {
        if (latest === request) return publish(source);
      })
      .catch((error: unknown) => {
        if (latest === request) latest = undefined;
        options.onError("publish", error);
      });
    return pending;
  }

  return {
    update,
    dispose: () => {
      latest = undefined;
    },
  };
}
