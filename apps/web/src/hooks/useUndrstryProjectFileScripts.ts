import {
  UNDRSTRY_PROJECT_FILE_NAME,
  type EnvironmentId,
  type UndrstryProjectFile,
  type UndrstryProjectFileScript,
} from "@undrstrytools/contracts";
import { parseUndrstryProjectFile } from "@undrstrytools/shared/undrstryProjectFile";

import { useProjectFileQuery } from "~/components/files/projectFilesQueryState";

const NO_SCRIPTS: ReadonlyArray<UndrstryProjectFileScript> = [];

export interface UndrstryProjectFileState {
  status: "loading" | "missing" | "invalid" | "valid";
  file: UndrstryProjectFile | null;
  scripts: ReadonlyArray<UndrstryProjectFileScript>;
  refresh: () => void;
}

export function useUndrstryProjectFileState(
  environmentId: EnvironmentId,
  cwd: string | null,
): UndrstryProjectFileState {
  const query = useProjectFileQuery(
    environmentId,
    cwd ?? "",
    UNDRSTRY_PROJECT_FILE_NAME,
    cwd !== null,
  );
  const contents = query.data && !query.data.truncated ? query.data.contents : null;
  const isPending = query.isPending;
  const refresh = query.refresh;
  if (contents === null) {
    return {
      status: isPending ? "loading" : "missing",
      file: null,
      scripts: NO_SCRIPTS,
      refresh,
    } as const;
  }
  const file = parseUndrstryProjectFile(contents);
  if (file === null) {
    return { status: "invalid", file: null, scripts: NO_SCRIPTS, refresh } as const;
  }
  return { status: "valid", file, scripts: file.scripts ?? NO_SCRIPTS, refresh } as const;
}
