import {
  agentWidgetSnapshot,
  createLocalAgentActivity,
  localAgentActivity,
  type LocalAgentActivitySource,
} from "@undrstrytools/client-runtime/state/local-agent-activity";
import type { EnvironmentThreadShell } from "@undrstrytools/client-runtime/state/models";
import { EnvironmentId, ThreadId } from "@undrstrytools/contracts";
import { describe, expect, it } from "vite-plus/test";

import { makeRawThreadShell, makeThreadShellFixture } from "../../test-fixtures";

function thread(
  status: EnvironmentThreadShell["source"]["status"],
  overrides: Partial<EnvironmentThreadShell> = {},
) {
  const id = overrides.id ?? ThreadId.make("thread-test");
  return makeThreadShellFixture({
    id,
    source: makeRawThreadShell({ status, id }),
    connectionPhase: "connected",
    ...overrides,
  });
}

const projectTitle = () => "Project";

describe("local agent activity", () => {
  it("ignores history, repeated updates and work completed while disconnected", () => {
    const history = localAgentActivity([thread("completed")], new Map(), projectTitle);
    const working = localAgentActivity([thread("running")], history.active, projectTitle);
    const update = localAgentActivity([thread("running")], working.active, projectTitle);
    const offline = localAgentActivity(
      [thread("running", { connectionPhase: "reconnecting" })],
      update.active,
      projectTitle,
    );
    const reconnected = localAgentActivity([thread("completed")], offline.active, projectTitle);

    for (const step of [history, working, update, offline, reconnected])
      expect(step.alerts).toEqual([]);
    expect(agentWidgetSnapshot(offline.active)).toBeNull();
    expect(agentWidgetSnapshot(reconnected.active)).toBeNull();
  });

  it("routes a single completion alert to the right computer and leaves other work running", () => {
    const remote = { environmentId: EnvironmentId.make("second") };
    const working = localAgentActivity(
      [thread("running"), thread("running", remote)],
      new Map(),
      projectTitle,
    );
    const rows = [thread("running"), thread("completed", remote)];
    const next = localAgentActivity(rows, working.active, projectTitle);

    expect(next.alerts).toMatchObject([
      { phase: "completed", deepLink: "/threads/second/thread-test" },
    ]);
    expect(agentWidgetSnapshot(next.active)).toMatchObject({
      activeCount: 1,
      activities: [
        { phase: "running", environmentId: "environment-test", projectTitle: "Project" },
      ],
    });
    expect(localAgentActivity(rows, next.active, projectTitle).alerts).toEqual([]);
  });

  it("clears stopped, removed and archived work without announcing a completion", () => {
    const working = localAgentActivity([thread("running")], new Map(), projectTitle);
    for (const next of [
      thread("cancelled"),
      thread("running", { deletedAt: "2026-12-13T12:00:00Z" }),
      thread("running", { archivedAt: "2026-12-13T12:00:00Z" }),
      thread("completed", {
        source: makeRawThreadShell({ status: "completed", latestRunStopRequested: true }),
      }),
    ]) {
      const result = localAgentActivity([next], working.active, projectTitle);
      expect(result.alerts).toEqual([]);
      expect(agentWidgetSnapshot(result.active)).toBeNull();
    }
  });

  it("clears names after an in-flight update and skips any snapshots queued before opting out", async () => {
    const started = Promise.withResolvers<void>();
    const finish = Promise.withResolvers<void>();
    const writes: LocalAgentActivitySource[] = [];
    const activity = createLocalAgentActivity({
      projectTitle,
      notify: () => Promise.resolve(),
      onError: (_operation, error) => {
        throw error;
      },
      publish: async (source) => {
        writes.push(source);
        started.resolve();
        await finish.promise;
      },
    });
    const input = { alerts: false, live: true, foreground: 0, threads: [thread("running")] };
    const initial = activity.update(input);
    await started.promise;
    const queued = activity.update({ ...input, foreground: 1 });
    const disabled = activity.update({ ...input, live: false });
    expect(writes).toHaveLength(1);
    finish.resolve();
    await Promise.all([initial, queued, disabled]);
    expect(writes).toMatchObject([
      { kind: "snapshot", aggregate: { activities: [{ projectTitle: "Project" }] } },
      { kind: "disabled" },
    ]);
    activity.dispose();
  });

  it("puts requests first and bounds the widget payload even with many active threads", () => {
    const rows = Array.from({ length: 7 }, (_, index) =>
      thread("running", { id: ThreadId.make("t" + index) }),
    );
    const initial = localAgentActivity(rows, new Map(), projectTitle);
    const waiting = [
      ...rows.slice(0, 6),
      thread("running", {
        id: ThreadId.make("t6"),
        pendingSubagentRequest: "approval",
      }),
    ];
    const result = localAgentActivity(waiting, initial.active, projectTitle);
    expect(result.alerts).toMatchObject([{ phase: "waiting_for_approval" }]);
    expect(localAgentActivity(waiting, result.active, projectTitle).alerts).toEqual([]);
    const aggregate = agentWidgetSnapshot(result.active);
    expect(aggregate?.activeCount).toBe(7);
    expect(aggregate?.activities).toHaveLength(5);
    expect(aggregate?.activities[0]).toMatchObject({
      phase: "waiting_for_approval",
      threadId: "t6",
    });
  });
});
