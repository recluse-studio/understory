import { EnvironmentId, ThreadId } from "@undrstrytools/contracts";
import type { agentWidgetSnapshot } from "@undrstrytools/client-runtime/state/local-agent-activity";
import { describe, expect, it } from "vite-plus/test";
import {
  AGENT_ACTIVITY_WIDGET_STALE_AFTER_MS,
  buildAgentActivityWidgetPayload,
} from "./agentActivityWidgetTimeline.ts";

type Snapshot = NonNullable<ReturnType<typeof agentWidgetSnapshot>>;

function makeAggregate(activities: Snapshot["activities"]): Snapshot {
  return {
    title: "Understory",
    subtitle: "Agent activity",
    activeCount: activities.filter((r) => r.phase === "running" || r.phase === "starting").length,
    updatedAt: "2026-12-01T10:00:00.000Z",
    activities,
  };
}

describe("agentActivityWidget", () => {
  it("clears names, links and refresh deadlines when disabled or disconnected", () => {
    const now = Date.parse("2026-12-01T10:00:00.000Z");
    const disabled = buildAgentActivityWidgetPayload({ kind: "disabled" }, now);
    const idle = buildAgentActivityWidgetPayload({ kind: "snapshot", aggregate: null }, now);
    for (const empty of [disabled, idle]) {
      expect(empty.props.activities).toEqual([]);
      expect(empty.props.activeCount).toBe(0);
      expect(empty.expiries).toEqual([]);
    }
    expect(disabled.props.subtitle).toBe("Agent activity is off");
    expect(idle.props.subtitle).toBe("No active agents");
  });

  it("schedules a staleness expiry when in-flight rows exist", () => {
    const now = Date.parse("2026-12-01T10:00:00.000Z");
    const result = buildAgentActivityWidgetPayload(
      {
        kind: "snapshot",
        aggregate: makeAggregate([
          {
            environmentId: EnvironmentId.make("env-1"),
            threadId: ThreadId.make("thread-1"),
            projectTitle: "undrstrycode",
            threadTitle: "Build widgets",
            modelTitle: "Claude",
            phase: "running",
            status: "Working",
            updatedAt: "2026-12-01T10:00:00.000Z",
            deepLink: "/threads/env-1/thread-1",
          },
        ]),
      },
      now,
    );

    expect(result.props.activeCount).toBe(1);
    expect(result.props.activities[0]?.deepLink).toBe("/threads/env-1/thread-1");
    expect(result.expiries).toEqual([now + AGENT_ACTIVITY_WIDGET_STALE_AFTER_MS]);
  });

  it("omits staleness expiry when all rows are terminal", () => {
    const now = Date.parse("2026-12-01T10:00:00.000Z");
    const result = buildAgentActivityWidgetPayload(
      {
        kind: "snapshot",
        aggregate: makeAggregate([
          {
            environmentId: EnvironmentId.make("env-1"),
            threadId: ThreadId.make("thread-1"),
            projectTitle: "undrstrycode",
            threadTitle: "Shipped",
            modelTitle: "Claude",
            phase: "completed",
            status: "Done",
            updatedAt: "2026-12-01T10:00:00.000Z",
            deepLink: "/threads/env-1/thread-1",
          },
        ]),
      },
      now,
    );

    expect(result.expiries).toEqual([]);
  });
});
