import { describe, expect, it } from "vite-plus/test";

import {
  UNDRSTRY_MCP_TOOL_NAMES,
  resolveUndrstryMcpSummaryAction,
  resolveUndrstryMcpToolPresentation,
} from "./undrstryMcpToolPresentation.ts";

describe("resolveUndrstryMcpToolPresentation", () => {
  it("recognizes every Undrstry tool across provider prefixes and completion suffixes", () => {
    for (const tool of UNDRSTRY_MCP_TOOL_NAMES) {
      const presentation = resolveUndrstryMcpToolPresentation(tool);
      for (const prefix of [
        "mcp__undrstry-code__",
        "mcp__undrstry_code__",
        "mcp__undrstrycode__",
        "Undrstry-code.",
        "undrstrycode.",
        "undrstry-code-direct.",
        "mcp__undrstry_code_direct__",
        "undrstry_code/",
        "undrstrycode:",
        "mcp_undrstry-code_",
        "Understory ",
        "undrstry-code · ",
      ]) {
        expect(resolveUndrstryMcpToolPresentation(`${prefix}${tool} completed`), tool).toEqual(
          presentation,
        );
      }
      expect(resolveUndrstryMcpToolPresentation(`mcp__another-server__${tool}`), tool).toBeNull();
    }
  });
});

describe("resolveUndrstryMcpSummaryAction", () => {
  it("summarizes an action tool by the action each call ran", () => {
    expect(
      resolveUndrstryMcpSummaryAction("mcp__undrstry-code__undrstry_queue", { action: "list" }),
    ).toBe("queue-list");
    expect(resolveUndrstryMcpSummaryAction("undrstry_queue", { action: "edit" })).toBe(
      "queue-edit",
    );
    expect(resolveUndrstryMcpSummaryAction("undrstry_thread_transfer", { action: "status" })).toBe(
      "thread-transfers",
    );
    expect(resolveUndrstryMcpSummaryAction("undrstry_thread_configure", {})).toBe(
      "thread-configuration",
    );
    expect(resolveUndrstryMcpSummaryAction("schedule_task", { scheduledTaskId: "task-1" })).toBe(
      "schedule-update",
    );
    expect(resolveUndrstryMcpSummaryAction("delegate_task", { task: "x" })).toBe("delegate");
  });
});
