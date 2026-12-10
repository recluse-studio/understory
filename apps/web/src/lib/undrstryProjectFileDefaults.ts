import {
  UNDRSTRY_PROJECT_FILE_NAME,
  type EnvironmentId,
  type ProjectReadFileResult,
  type UndrstryProjectFile,
} from "@undrstrytools/contracts";
import { parseUndrstryProjectFile } from "@undrstrytools/shared/undrstryProjectFile";
import { executeAtomQuery } from "@undrstrytools/client-runtime/state/runtime";
import * as Option from "effect/Option";
import { AsyncResult } from "effect/reactivity";

import {
  getProjectFileQueryAtom,
  resolveProjectFileQueryData,
} from "~/components/files/projectFilesQueryState";
import { appAtomRegistry } from "~/rpc/atomRegistry";

function toUndrstryProjectFile(
  environmentId: EnvironmentId,
  workspaceRoot: string,
  result: ProjectReadFileResult | null,
): UndrstryProjectFile | null {
  const data = resolveProjectFileQueryData(
    environmentId,
    workspaceRoot,
    UNDRSTRY_PROJECT_FILE_NAME,
    result,
  );
  if (data === null || data.exists === false || data.truncated) return null;
  return parseUndrstryProjectFile(data.contents);
}

// Matches the destination read bound used when a draft changes project or machine.
const REFRESH_WAIT_MS = 5_000;

export async function readUndrstryProjectFile(
  environmentId: EnvironmentId,
  workspaceRoot: string,
  signal?: AbortSignal,
): Promise<UndrstryProjectFile | null> {
  const query = getProjectFileQueryAtom(environmentId, workspaceRoot, UNDRSTRY_PROJECT_FILE_NAME);
  // A refresh that fails, or stalls on a reconnecting host, keeps the last file read.
  const lastRead = Option.getOrNull(AsyncResult.value(appAtomRegistry.get(query)));
  const refreshWait = AbortSignal.timeout(REFRESH_WAIT_MS);
  const result = await executeAtomQuery(appAtomRegistry, query, {
    reportDefect: false,
    reportFailure: false,
    signal:
      lastRead === null ? signal : AbortSignal.any(signal ? [signal, refreshWait] : [refreshWait]),
  });
  return toUndrstryProjectFile(
    environmentId,
    workspaceRoot,
    result._tag === "Success" ? result.value : lastRead,
  );
}

/** The project's settled undrstry.json, or `undefined` while none has loaded or a refresh is in flight. */
export function peekUndrstryProjectFile(
  environmentId: EnvironmentId,
  workspaceRoot: string,
): UndrstryProjectFile | null | undefined {
  const result = appAtomRegistry.get(
    getProjectFileQueryAtom(environmentId, workspaceRoot, UNDRSTRY_PROJECT_FILE_NAME),
  );
  return AsyncResult.isSuccess(result) && !result.waiting
    ? toUndrstryProjectFile(environmentId, workspaceRoot, result.value)
    : undefined;
}
