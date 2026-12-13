import { describe, expect, it, vi } from "vite-plus/test";

import { syncAgentLiveActivity } from "../features/agent-awareness/agentLiveActivity.ios";
import type { AgentActivityProps } from "./AgentActivity";
import { publishAgentActivityWidget } from "./publishAgentActivityWidget";

import {
  AGENT_ACTIVITY_WIDGET_STALE_AFTER_MS,
  agentActivityWidgetTimeline,
} from "./agentActivityWidgetTimeline";

const live = vi.hoisted(() => ({
  dismissEnded: vi.fn(),
  getInstances: vi.fn(),
  start: vi.fn(),
}));
vi.mock("./AgentActivity", () => ({ default: live }));
vi.mock("./publishAgentActivityWidget", () => ({
  publishAgentActivityWidget: vi.fn(async () => {}),
}));
vi.mock("../lib/appState", () => ({ isAppActive: () => true }));

const now = Date.parse("2026-10-18T10:00:00.000Z");

type Row = AgentActivityProps["activities"][number];

function row(phase: Row["phase"], status: string): Row {
  return {
    environmentId: "env-1",
    threadId: `thread-${phase}`,
    projectTitle: "undrstrycode",
    threadTitle: `Thread ${phase}`,
    modelTitle: "GPT-5.5",
    phase,
    status,
    updatedAt: "2026-10-18T09:59:00.000Z",
    deepLink: `/threads/env-1/thread-${phase}`,
  };
}

function aggregate(activities: ReadonlyArray<Row>): AgentActivityProps {
  return {
    title: "Understory",
    subtitle: "Agent work in progress",
    activeCount: activities.length,
    updatedAt: "2026-10-18T09:59:00.000Z",
    activities,
  };
}

describe("agentActivityWidgetTimeline", () => {
  it("marks unfinished rows out of date once the widget can no longer vouch for them", () => {
    const timeline = agentActivityWidgetTimeline(
      {
        kind: "snapshot",
        aggregate: aggregate([row("running", "Working"), row("completed", "Done")]),
      },
      now,
    );

    expect(timeline.map((entry) => entry.date.getTime())).toEqual([
      now,
      now + AGENT_ACTIVITY_WIDGET_STALE_AFTER_MS,
    ]);
    expect(timeline[0]?.props.activities.map((entry) => entry.phase)).toEqual([
      "running",
      "completed",
    ]);
    expect(timeline[1]?.props.activities.map((entry) => [entry.phase, entry.status])).toEqual([
      ["stale", "Out of date"],
      ["completed", "Done"],
    ]);
  });
});

it("starts one Live Activity, reuses it and clears both displays when disabled", async () => {
  const snapshot = aggregate([row("running", "Working")]);
  const source = { kind: "snapshot", aggregate: snapshot } as const;
  live.getInstances.mockReturnValue([]);
  await syncAgentLiveActivity(source);
  expect(live.start).toHaveBeenCalledWith(snapshot, undefined, expect.any(Date));

  const current = { update: vi.fn(async () => {}), end: vi.fn(async () => {}) };
  const duplicate = { end: vi.fn(async () => {}) };
  live.getInstances.mockReturnValue([current, duplicate]);
  await syncAgentLiveActivity(source);
  expect(live.start).toHaveBeenCalledOnce();
  expect(current.update).toHaveBeenCalledWith(snapshot, expect.any(Date));
  expect(duplicate.end).toHaveBeenCalledWith("immediate");

  live.getInstances.mockReturnValue([current]);
  await syncAgentLiveActivity({ kind: "disabled" });
  expect(current.end).toHaveBeenCalledWith("immediate");
  expect(publishAgentActivityWidget).toHaveBeenLastCalledWith({ kind: "disabled" });
  const [entry] = agentActivityWidgetTimeline({ kind: "disabled" }, now);
  expect(entry?.props.activities).toEqual([]);
  expect(entry?.props.subtitle).toContain("Live Activity Updates");
});
