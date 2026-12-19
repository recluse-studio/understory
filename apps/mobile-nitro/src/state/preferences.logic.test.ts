import { describe, expect, it } from "@effect/vitest";

import {
  decodePreferences,
  DEFAULT_PREFERENCES,
  encodePreferences,
  resolveAndroidNavigationStyle,
} from "./preferences.logic.ts";

describe("decodePreferences", () => {
  it("defaults a missing or unreadable file", () => {
    expect(decodePreferences(undefined)).toEqual(DEFAULT_PREFERENCES);
    expect(decodePreferences("{not json")).toEqual(DEFAULT_PREFERENCES);
    expect(decodePreferences("[1,2]")).toEqual(DEFAULT_PREFERENCES);
  });

  it("keeps valid fields and defaults invalid ones", () => {
    expect(
      decodePreferences(
        JSON.stringify({
          theme: "dark",
          followUpBehavior: "later",
          projectGroupingMode: "separate",
          toolCallVisibility: "zen",
          baseFontSize: 99,
          codeWordBreak: true,
        }),
      ),
    ).toEqual({
      ...DEFAULT_PREFERENCES,
      theme: "dark",
      followUpBehavior: "steer",
      projectGroupingMode: "separate",
      toolCallVisibility: "zen",
      codeWordBreak: true,
    });
  });

  it("does not treat the old default or invalid settings as permission to show activity", () => {
    const saved = decodePreferences(
      JSON.stringify({
        theme: "dark",
        liveActivitiesEnabled: true,
        agentNotificationsEnabled: "yes",
      }),
    );
    expect(saved.theme).toBe("dark");
    expect(saved.agentNotificationsEnabled).toBe(false);
    expect(saved.agentActivityEnabled).toBe(false);
  });

  it("round-trips what it writes", () => {
    const preferences = {
      theme: "light",
      toolCallVisibility: "hideSuccessful",
      codeWordBreak: true,
      followUpBehavior: "queue",
      composerEnterBehavior: "newline",
      projectGroupingMode: "repository_path",
      threadListFilters: { environmentId: null, projectKey: "repo:github.com/undrstry/code" },
      threadSearchHistory: ["flaky deploy", "sidebar"],
      issueSavedViews: [
        {
          id: "view-2",
          name: "Assigned bugs",
          query: "",
          state: "open",
          involvement: "assigned",
          sort: "updated",
          labels: ["bug"],
          assignee: null,
        },
      ],
      workingShelfEnabled: false,
      boringSidebarEnabled: true,
      useLastProjectForNewThreads: false,
      lastThreadProject: { environmentId: "env-1", projectId: "proj-1" },
      navigationTabOrder: ["threads", "issues", "usage"],
      hiddenNavigationTabs: ["usage"],
      threadRowLayout: {
        top: ["projectIcon", "title:truncate", "time"],
        middle: [],
        bottom: ["branch:compact", "spacer", "agents"],
        hidden: ["projectName", "environment:wide", "issues", "subagents"],
        keep: [],
      },
      threadListWorkingShelfExpanded: true,
      threadListCollapsedProjectFolders: ["repo:github.com/undrstry/code"],
      threadListSnoozedShelfExpanded: true,
      threadListSettledShelfExpanded: false,
      workflowQuestionKind: "approval",
      hostPressureDismissals: [
        {
          environmentId: "env-1",
          kind: "memory",
          since: null,
          until: 1_800_000_000_000,
        },
      ],
      microphones: [{ kind: "bluetooth", uid: "bt-1", name: "AirPods Pro" }, { kind: "builtIn" }],
      agentNotificationsEnabled: true,
      agentActivityEnabled: true,
    } as const;
    expect(decodePreferences(encodePreferences(preferences))).toEqual(preferences);
  });
});

describe("appearance helpers", () => {
  it("resolves the Android navigation style", () => {
    expect(resolveAndroidNavigationStyle("Samsung")).toBe("one-ui");
    expect(resolveAndroidNavigationStyle("Google")).toBe("material");
  });
});
