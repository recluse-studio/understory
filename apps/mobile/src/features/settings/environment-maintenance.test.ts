import { AuthOrchestrationOperateScope } from "@undrstrytools/contracts";
import { describe, expect, it } from "vite-plus/test";

import { canManageEnvironmentProviders } from "./environment-maintenance";

describe("environment provider updates", () => {
  it("requires a connected authenticated session with operate permission", () => {
    const session = {
      authenticated: true,
      auth: {
        policy: "remote-reachable" as const,
        bootstrapMethods: [],
        sessionMethods: [],
        sessionCookieName: "session",
      },
      scopes: [AuthOrchestrationOperateScope],
    };
    expect(canManageEnvironmentProviders(session, true)).toBe(true);
    expect(canManageEnvironmentProviders(session, false)).toBe(false);
    expect(canManageEnvironmentProviders({ ...session, authenticated: false }, true)).toBe(false);
    expect(canManageEnvironmentProviders({ ...session, scopes: [] }, true)).toBe(false);
    const { scopes: _, ...legacy } = session;
    expect(canManageEnvironmentProviders(legacy, true)).toBe(false);
    expect(canManageEnvironmentProviders(null, true)).toBe(false);
  });

  it.each([
    { permissions: ["environment:maintain"], expected: false },
    { permissions: ["providers:manage"], expected: true },
  ] as const)(
    "honors exact permissions over legacy scopes: $permissions",
    ({ permissions, expected }) => {
      expect(
        canManageEnvironmentProviders(
          {
            authenticated: true,
            auth: {
              policy: "remote-reachable",
              bootstrapMethods: [],
              sessionMethods: [],
              sessionCookieName: "session",
              serverUpdateScope: "environment:maintain",
            },
            scopes: ["orchestration:operate"],
            permissions,
          },
          true,
        ),
      ).toBe(expected);
    },
  );
});
