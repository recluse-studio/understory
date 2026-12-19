import {
  RelayEnvironmentEndpointUnavailableError,
  type RelayProtectedError,
} from "@undrstrytools/contracts/relay";
import { describe, expect, it } from "@effect/vitest";

import { presentConnectionDiagnosis } from "./diagnosis.ts";
import { mapManagedRelayError } from "./errors.ts";
import {
  AVAILABLE_CONNECTION_STATE,
  type ConnectionAttemptError,
  type SupervisorConnectionState,
} from "./model.ts";
import { ManagedRelayRequestFailedError } from "../relay/managedRelay.ts";

const backoff = (lastFailure: ConnectionAttemptError): SupervisorConnectionState => ({
  ...AVAILABLE_CONNECTION_STATE,
  desired: true,
  network: "online",
  phase: "backoff",
  attempt: 3,
  lastFailure,
  retryAt: Date.UTC(2026, 9, 19, 12, 0, 30),
});

const fromRelay = (relayError: RelayProtectedError) =>
  mapManagedRelayError(
    new ManagedRelayRequestFailedError({
      action: "connect relay environment",
      cause: relayError,
      relayError,
    }),
  );

const unavailable = (endpointFailure: "tunnel_down" | "origin_unreachable") =>
  fromRelay(
    new RelayEnvironmentEndpointUnavailableError({
      code: "environment_endpoint_unavailable",
      reason: "endpoint_request_failed",
      endpointFailure,
      endpointStatus: endpointFailure === "tunnel_down" ? 530 : 502,
      traceId: "trace-1",
    }),
  );

const diagnose = (state: SupervisorConnectionState, via: "relay" | "direct" = "relay") =>
  presentConnectionDiagnosis({ hostLabel: "Mac mini", state, via });

describe("presentConnectionDiagnosis", () => {
  it("explains how to replace an old route without offering account sign-in", () => {
    expect(diagnose(backoff(unavailable("origin_unreachable")))).toMatchObject({
      headline: "Pair directly with Mac mini",
      moreInfoUrl: null,
      hops: [],
    });
  });

  it("ignores obsolete health checks when the direct connection works", () => {
    expect(
      presentConnectionDiagnosis({
        hostLabel: "Mac mini",
        state: AVAILABLE_CONNECTION_STATE,
        via: "direct",
        relayStatus: { status: "offline", endpointFailure: "origin_unreachable" },
      }),
    ).toBeNull();
  });
});
