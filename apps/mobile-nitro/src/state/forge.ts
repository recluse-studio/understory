import { errorDisplayMessage } from "@undrstrytools/client-runtime/errors";
import {
  createIssueEnvironmentAtoms,
  createMergedIssueCandidatesAtoms,
  createMergedIssueListAtoms,
} from "@undrstrytools/client-runtime/state/issues";
import {
  type AtomCommandResult,
  isAtomCommandInterrupted,
  squashAtomCommandFailure,
} from "@undrstrytools/client-runtime/state/runtime";
import type { EnvironmentId } from "@undrstrytools/contracts";
import * as Cause from "effect/Cause";
import { Atom } from "effect/reactivity";
import { msg } from "@undrstrytools/shared/en";

import { connectionAtomRuntime } from "../connection/runtime.ts";
import { type MessageResolver, m as mNow } from "../i18n/messages.ts";
import { environmentPresentations } from "./environments.ts";
export const issues = createIssueEnvironmentAtoms(connectionAtomRuntime);

/** Components resolving this during render pass their `useMessages()` m. */
export function formatQueryError(
  cause: Cause.Cause<unknown>,
  resolve: MessageResolver = mNow,
): string {
  if (Cause.hasInterruptsOnly(cause)) {
    return resolve(msg("The connection dropped before this finished."));
  }
  const error = Cause.squash(cause);
  return error instanceof Error
    ? (errorDisplayMessage(error, resolve) ??
        (error.message.trim() || resolve(msg("The environment request failed."))))
    : resolve(msg("The environment request failed."));
}

/** Null on success; otherwise what to tell the person. */
export function commandError(
  result: AtomCommandResult<unknown, unknown>,
  resolve: MessageResolver = mNow,
): string | null {
  if (result._tag !== "Failure") return null;
  if (isAtomCommandInterrupted(result)) {
    return resolve(msg("The connection dropped before this finished."));
  }
  const cause = squashAtomCommandFailure(result);
  return cause instanceof Error
    ? (errorDisplayMessage(cause, resolve) ?? cause.message)
    : resolve(msg("The request failed. Try again."));
}

export const mergedIssueLists = createMergedIssueListAtoms(issues, formatQueryError);

/** The labels and people of every scope an issue list filter covers. */
export const mergedIssueCandidates = createMergedIssueCandidatesAtoms(
  issues.candidates,
  formatQueryError,
);

export interface ForgeEnvironment {
  readonly environmentId: EnvironmentId;
  readonly label: string;
  readonly connected: boolean;
  readonly issues: boolean;
  readonly issueLinkedThreads: boolean;
}

let lastForgeEnvironments: ReadonlyArray<ForgeEnvironment> = [];

function sameForgeEnvironments(
  a: ReadonlyArray<ForgeEnvironment>,
  b: ReadonlyArray<ForgeEnvironment>,
): boolean {
  if (a.length !== b.length) return false;
  for (let index = 0; index < a.length; index += 1) {
    const left = a[index]!;
    const right = b[index]!;
    if (
      left.environmentId !== right.environmentId ||
      left.label !== right.label ||
      left.connected !== right.connected ||
      left.issues !== right.issues ||
      left.issueLinkedThreads !== right.issueLinkedThreads
    ) {
      return false;
    }
  }
  return true;
}

export const forgeEnvironmentsAtom = Atom.make((get): ReadonlyArray<ForgeEnvironment> => {
  const configs = get(environmentPresentations.serverConfigsAtom);
  const next = [...get(environmentPresentations.presentationsAtom).values()]
    .map((presentation) => {
      const environmentId = presentation.entry.target.environmentId;
      const capabilities = configs.get(environmentId)?.environment.capabilities;
      return {
        environmentId,
        label: presentation.entry.target.label,
        connected: presentation.connection.phase === "connected",
        issues: capabilities?.issues === true,
        issueLinkedThreads: capabilities?.issueLinkedThreads === true,
      };
    })
    .toSorted((left, right) => left.environmentId.localeCompare(right.environmentId));
  if (sameForgeEnvironments(lastForgeEnvironments, next)) return lastForgeEnvironments;
  lastForgeEnvironments = next;
  return next;
});
