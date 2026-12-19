import type { RelayEnvironmentStatusResponse } from "@undrstrytools/contracts/relay";
import * as DateTime from "effect/DateTime";

import type {
  ConnectionAttemptError,
  ConnectionFailureCause,
  ConnectionHop,
  SupervisorConnectionState,
} from "./model.ts";
import { mFallback, msg } from "@undrstrytools/shared/en";
import type { M } from "@undrstrytools/shared/en";

export type ConnectionHopResult = "ok" | "failed" | "unchecked";

export interface ConnectionDiagnosisHop {
  readonly hop: ConnectionHop;
  readonly label: string;
  readonly result: ConnectionHopResult;
}

export interface ConnectionDiagnosis {
  readonly headline: string;
  readonly hops: ReadonlyArray<ConnectionDiagnosisHop>;
  readonly steps: ReadonlyArray<string>;
  readonly facts: ReadonlyArray<readonly [label: string, value: string]>;
  readonly moreInfoUrl: string | null;
}

export interface ConnectionDiagnosisInput {
  readonly hostLabel: string;
  readonly state: SupervisorConnectionState;
  /** The environment's usual route, used when the failure does not name one. */
  readonly via: "relay" | "direct";
  /** The relay's last health check, which can name a cause before any connect attempt. */
  readonly relayStatus?: Pick<
    RelayEnvironmentStatusResponse,
    "status" | "endpointFailure" | "endpointStatus" | "offlineReason"
  > | null;
  readonly clientVersion?: string | undefined;
  readonly serverVersion?: string | null | undefined;
}

interface Located {
  readonly hop: ConnectionHop;
  readonly cause:
    | ConnectionFailureCause
    | "offline"
    | "outdated"
    | "released"
    | "session_pending"
    | null;
  /** The failure named no hop, so the hops before this one were never probed. */
  readonly guessed?: true;
}

function locate(input: ConnectionDiagnosisInput): Located | null {
  const failure = input.state.lastFailure;
  if (input.state.network === "offline" || input.state.phase === "offline") {
    return { hop: "device", cause: "offline" };
  }
  if (failure?._tag === "ConnectionBlockedError" && failure.serverUpdateRequired) {
    return { hop: "server", cause: "outdated" };
  }
  if (failure?.reason === "session-pending") {
    return { hop: "device", cause: "session_pending" };
  }
  if (failure?.hop === "device" || failure?.hop === "server") {
    return { hop: failure.hop, cause: failure.failureCause ?? null };
  }
  return failure === null ? null : { hop: "server", cause: null, guessed: true };
}

function headline(
  host: string,
  located: Located,
  failure: ConnectionAttemptError | null,
  resolve: M,
): string {
  switch (located.cause) {
    case "offline":
      return resolve(msg("This device is offline"));
    case "session_pending":
    case "approval_pending":
      return resolve(msg("Waiting for this device to connect"));
    case "outdated":
      return resolve(msg`${{ host }} runs an older Understory`);
    case "clock_skew":
      return resolve(msg("This device's clock is off"));
    case "not_linked":
    case "relay_error":
    case "tunnel_pending":
    case "tunnel_not_enabled":
    case "released":
    case "tunnel_down":
    case "origin_unreachable":
      return resolve(msg`Understory on ${{ host }} did not answer`);
    case "invalid_response":
      return resolve(msg`Understory on ${{ host }} sent an unexpected answer`);
    case "dns":
      return resolve(msg`The address for ${{ host }} did not resolve`);
    case "tls":
      return resolve(msg`Secure connection to ${{ host }} failed`);
    case "refused":
      return resolve(msg`${{ host }} refused the connection`);
    case "timeout":
      return resolve(msg`${{ host }} did not answer in time`);
    case "unknown":
    case null:
      break;
  }
  switch (located.hop) {
    case "device":
      return resolve(msg("This device could not prepare the connection"));
    case "relay":
    case "tunnel":
    case "server":
      return failure?.reason === "authentication" || failure?.reason === "permission"
        ? resolve(msg`Understory on ${{ host }} did not accept this device`)
        : resolve(msg`Understory on ${{ host }} did not answer`);
  }
}

function steps(
  host: string,
  located: Located,
  failure: ConnectionAttemptError | null,
  resolve: M,
): string[] {
  const checkHost = resolve(
    msg`On ${{ host }}, check Settings > Sharing & access and confirm the address.`,
  );
  switch (located.cause) {
    case "offline":
      return [
        resolve(
          msg("Check this device’s network connection. Understory will reconnect automatically."),
        ),
      ];
    case "session_pending":
    case "approval_pending":
      return [resolve(msg("Wait a moment. Understory retries on its own."))];
    case "outdated":
      return [resolve(msg`Update Understory on ${{ host }}.`)];
    case "clock_skew":
      return [
        resolve(
          msg`Turn on automatic date and time on this device and on ${{ host }}, then retry.`,
        ),
      ];
    case "not_linked":
    case "tunnel_pending":
    case "relay_error":
    case "tunnel_not_enabled":
    case "released":
    case "tunnel_down":
    case "origin_unreachable":
    case "invalid_response":
      return [resolve(msg`Open or restart Understory on ${{ host }}.`), checkHost];
    case "dns":
    case "tls":
    case "refused":
    case "timeout":
    case "unknown":
      return [resolve(msg`Make sure ${{ host }} is awake and online.`), checkHost];
    case null:
      break;
  }
  switch (located.hop) {
    case "device":
      return [
        resolve(msg("Restart Understory on this device.")),
        resolve(msg`If it keeps failing, remove ${{ host }} from this device and add it again.`),
      ];
    case "relay":
    case "tunnel":
    case "server":
      return failure?.reason === "authentication"
        ? [
            resolve(
              msg`This device's sign-in to ${{ host }} expired or was revoked. Pair it again with a new pairing link from ${{ host }}.`,
            ),
          ]
        : [
            resolve(msg`Make sure Understory is running on ${{ host }}.`),
            resolve(msg("Retry. If it keeps failing, copy the diagnostics.")),
          ];
  }
}

function hopLabel(hop: ConnectionHop, host: string, resolve: M): string {
  switch (hop) {
    case "device":
      return resolve(msg("This device"));
    case "relay":
    case "tunnel":
    case "server":
      return resolve(msg`Understory on ${{ host }}`);
  }
}

/**
 * Turns a connection state into what failed, in order, and what to try. Returns
 * null when nothing has failed. Web and mobile render this same model.
 */
export function presentConnectionDiagnosis(
  input: ConnectionDiagnosisInput,
  resolve: M = mFallback,
): ConnectionDiagnosis | null {
  const host = input.hostLabel;
  const failure = input.state.lastFailure;
  if (
    input.via === "relay" ||
    failure?.via === "relay" ||
    failure?.hop === "relay" ||
    failure?.hop === "tunnel"
  ) {
    return {
      headline: resolve(msg`Pair directly with ${{ host }}`),
      steps: [
        resolve(
          msg`Use a pairing link from Settings > Sharing & access on ${{ host }}, or remove this saved computer.`,
        ),
      ],
      facts: [],
      hops: [],
      moreInfoUrl: null,
    };
  }
  const located = locate(input);
  if (located === null) return null;
  const order: ReadonlyArray<ConnectionHop> = ["device", "server"];
  const failedIndex = order.indexOf(located.hop);
  const hops = order.map((hop, index): ConnectionDiagnosisHop => ({
    hop,
    label: hopLabel(hop, host, resolve),
    result:
      index === failedIndex
        ? "failed"
        : index < failedIndex && located.guessed !== true
          ? "ok"
          : "unchecked",
  }));

  const httpStatus = failure?.httpStatus;
  const facts: Array<readonly [string, string]> = [];
  const add = (label: string, value: string | number | null | undefined) => {
    if (value !== null && value !== undefined && value !== "") facts.push([label, String(value)]);
  };
  add(
    resolve(msg({ context: "diagnostics field label" })`Cause`),
    located.cause ?? failure?.reason,
  );
  add(resolve(msg("HTTP status")), httpStatus);
  add(
    resolve(msg({ context: "diagnostics field label" })`Attempts`),
    input.state.attempt > 0 ? input.state.attempt : null,
  );
  add(
    resolve(msg("Next retry")),
    input.state.retryAt === null
      ? null
      : DateTime.formatIso(DateTime.makeUnsafe(input.state.retryAt)),
  );
  add(
    resolve(msg({ context: "diagnostics field label" })`Route`),
    resolve(msg({ context: "connection route" })`Direct`),
  );
  add(resolve(msg("App version")), input.clientVersion);
  add(resolve(msg("Host version")), input.serverVersion);
  add(resolve(msg({ context: "diagnostics field label" })`Error`), failure?.detail);
  add(resolve(msg("Trace ID")), failure?.traceId);

  return {
    headline: headline(host, located, failure, resolve),
    hops,
    steps: steps(host, located, failure, resolve),
    facts,
    moreInfoUrl: null,
  };
}

const HOP_MARK = { ok: "ok", failed: "FAILED", unchecked: "not checked" } as const;

/** One plain-text block for bug reports. */
export function connectionDiagnosisText(hostLabel: string, diagnosis: ConnectionDiagnosis): string {
  return [
    `Understory connection to ${hostLabel}: ${diagnosis.headline}`,
    "",
    ...diagnosis.hops.map((hop) => `${hop.label}: ${HOP_MARK[hop.result]}`),
    "",
    ...diagnosis.facts.map(([label, value]) => `${label}: ${value}`),
    ...(diagnosis.moreInfoUrl ? ["", `More info: ${diagnosis.moreInfoUrl}`] : []),
  ].join("\n");
}
