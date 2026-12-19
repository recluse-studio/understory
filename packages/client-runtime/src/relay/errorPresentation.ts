import type { DpopFailureReason } from "@undrstrytools/contracts";
import {
  type RelayEnvironmentStatusResponse,
  type RelayProtectedError,
} from "@undrstrytools/contracts/relay";
import { mFallback, msg } from "@undrstrytools/shared/en";
import type { M } from "@undrstrytools/shared/en";

import { type MarkedText, resolveMarkedText } from "../errors/translatable.ts";

const DPOP_CLOCK_HINT = msg(
  "Hint: Check that automatic date and time is enabled on both devices, then try again.",
);

/** Older servers omit the DPoP category, but newer servers can also omit it for
 * a credential failure that happens after proof verification. */
const DPOP_UNKNOWN_HINT = msg(
  "Hint: Try again. If it still fails, clock skew may be the cause; check that automatic date and time is enabled on both devices.",
);

const DPOP_RETRY_HINT = msg("Hint: Try again. If the problem continues, copy the trace ID.");

function dpopFailureHint(reason: DpopFailureReason | undefined): string {
  if (reason === "time_window") return DPOP_CLOCK_HINT;
  if (reason === undefined) return DPOP_UNKNOWN_HINT;
  return DPOP_RETRY_HINT;
}

export function dpopFailureText(
  message: string,
  reason: DpopFailureReason | undefined,
): MarkedText {
  return [message, dpopFailureHint(reason)];
}

/** The relay's refusal as marked sentences, for errors that carry `i18nMessage`. */
const DIRECT_PAIRING_HINT = msg(
  "The saved route is unavailable. Pair directly with the computer or remove the route.",
);

export function relayProtectedErrorText(error: RelayProtectedError): MarkedText {
  switch (error._tag) {
    case "RelayAuthInvalidError":
      switch (error.reason) {
        case "missing_bearer":
        case "invalid_bearer":
          return [msg("Relay rejected the cloud session token.")];
        case "invalid_dpop":
          return dpopFailureText(msg("Relay rejected the DPoP proof."), error.dpopFailureReason);
        case "not_authorized":
          return [msg("Relay rejected the authenticated request.")];
      }
    case "RelayEnvironmentLinkProofExpiredError":
      return [msg("Relay rejected an expired environment link proof.")];
    case "RelayEnvironmentLinkProofInvalidError":
      return [msg`Relay rejected the environment link proof (${{ reason: error.reason }}).`];
    case "RelayEnvironmentConnectNotAuthorizedError":
      if (
        error.reason === "environment_link_not_found" ||
        error.reason === "managed_endpoint_allocation_not_ready" ||
        error.reason === "endpoint_provider_not_managed"
      ) {
        return [DIRECT_PAIRING_HINT];
      }
      return error.reason
        ? [msg`Relay rejected the environment connection request (${{ reason: error.reason }}).`]
        : [msg("Relay rejected the environment connection request.")];
    case "RelayEnvironmentEndpointUnavailableError":
      return [msg`Relay could not reach the environment endpoint (${{ reason: error.reason }}).`];
    case "RelayEnvironmentEndpointTimedOutError":
      return [msg("Relay timed out while contacting the environment endpoint.")];
    case "RelayEnvironmentLinkFailedError":
      return [msg`Relay could not link the environment (${{ reason: error.reason }}).`];
    case "RelayEnvironmentLinkUnavailableError":
      return error.provisioningStage
        ? [
            msg`Relay cannot provision the managed endpoint (${{ reason: error.reason }}). Failed stage: ${{ stage: error.provisioningStage }}.`,
          ]
        : [msg`Relay cannot provision the managed endpoint (${{ reason: error.reason }}).`];
    case "RelayEnvironmentLinkLimitExceededError":
      return [DIRECT_PAIRING_HINT];
    case "RelayAgentActivityPublishProofExpiredError":
      return [msg("Relay rejected an expired agent activity publish proof.")];
    case "RelayAgentActivityPublishProofInvalidError":
      return [msg`Relay rejected the agent activity publish proof (${{ reason: error.reason }}).`];
    case "RelayHostRequestInvalidError":
      return error.reason === "key_mismatch"
        ? [msg("This machine's key changed. Refresh and compare the code again.")]
        : [msg`Relay rejected the machine request (${{ reason: error.reason }}).`];
    case "RelayHostRequestNotFoundError":
      return [msg("This machine request no longer exists.")];
    case "RelayHostRequestConflictError":
      return [msg("This machine request was already handled.")];
    case "RelayHostRequestRateLimitedError":
      return [msg("Too many machines are waiting for this address.")];
    case "RelayInternalError":
      return [msg`Relay encountered an internal error (${{ reason: error.reason }}).`];
  }
}

// The relay cuts off a request it cannot finish in time with a 504 that no
// endpoint declares, so the client sees only the status.
const RELAY_GATEWAY_TIMEOUT_MESSAGE = msg(
  "Relay timed out before it finished the request (HTTP 504). Try again in a few minutes. If it keeps failing, copy the trace ID when you report it.",
);

export function relayRequestFailureText(error: {
  readonly relayError?: RelayProtectedError | undefined;
  readonly status?: number | undefined;
}): MarkedText | null {
  if (error.relayError) return relayProtectedErrorText(error.relayError);
  if (error.status === 504) return [RELAY_GATEWAY_TIMEOUT_MESSAGE];
  if (error.status !== undefined)
    return [msg`Relay returned an unexpected HTTP ${{ status: error.status }}.`];
  return null;
}

export function relayRequestFailureDetail(
  error: {
    readonly relayError?: RelayProtectedError | undefined;
    readonly status?: number | undefined;
  },
  resolve: M = mFallback,
): string | null {
  const text = relayRequestFailureText(error);
  return text === null ? null : resolveMarkedText(text, resolve);
}

export function relayOfflineReasonMessage(
  status: Pick<RelayEnvironmentStatusResponse, "offlineReason">,
  resolve: M = mFallback,
): string | null {
  switch (status.offlineReason) {
    case "tunnel_released":
      return resolve(
        msg("Start Understory on that computer, then use a new pairing link to connect directly."),
      );
    case undefined:
      return null;
  }
}
