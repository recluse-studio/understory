import { EnvironmentId } from "@undrstrytools/contracts";
import { describe, expect, it } from "vite-plus/test";
import type { ConnectedEnvironmentSummary } from "../../state/remote-runtime-types";
import { splitEnvironmentSections } from "./environmentSections";

function connectedEnvironment(
  input: Omit<Partial<ConnectedEnvironmentSummary>, "environmentId"> & {
    readonly environmentId: string;
    readonly isRelayManaged: boolean;
  },
): ConnectedEnvironmentSummary {
  return {
    environmentId: EnvironmentId.make(input.environmentId),
    environmentLabel: input.environmentLabel ?? input.environmentId,
    displayUrl: input.displayUrl ?? `https://${input.environmentId}.example.test/`,
    isRelayManaged: input.isRelayManaged,
    isEnabled: input.isEnabled ?? true,
    isPinned: input.isPinned ?? false,
    connectionState: input.connectionState ?? "connected",
    connectionError: input.connectionError ?? null,
    connectionErrorTraceId: input.connectionErrorTraceId ?? null,
  };
}

describe("mobile environment settings sections", () => {
  it("keeps previously saved relay connections visible beside direct connections", () => {
    const local = connectedEnvironment({ environmentId: "local", isRelayManaged: false });
    const previous = connectedEnvironment({ environmentId: "previous", isRelayManaged: true });
    const pinned = connectedEnvironment({
      environmentId: "pinned",
      isRelayManaged: true,
      isPinned: true,
    });
    const sections = splitEnvironmentSections([previous, local, pinned]);

    expect(sections.pinnedEnvironments).toEqual([pinned]);
    expect(sections.unpinnedEnvironments).toEqual([previous, local]);
  });
});
