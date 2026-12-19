import { describe, expect, it } from "vite-plus/test";
import { visibleNavigationTabs } from "./navigation-tab-order";

describe("navigation tab order", () => {
  it("keeps a saved order and visibility after the shared tab is retired", () => {
    const order = ["usage", "pullRequests", "threads", "issues"];
    expect(visibleNavigationTabs(order, ["pullRequests"])).toEqual(["usage", "threads", "issues"]);
    expect(visibleNavigationTabs(order, ["usage", "pullRequests"])).toEqual(["threads", "issues"]);
    expect(visibleNavigationTabs(undefined, ["issues"])).toEqual(["threads", "usage"]);
  });
});
