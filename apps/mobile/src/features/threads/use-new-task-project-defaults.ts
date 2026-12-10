import { resolveFilesystemReadAccess } from "@undrstrytools/client-runtime/state/filesystem";
import { isScratchProject } from "@undrstrytools/client-runtime/state/projects";
import type { EnvironmentProject } from "@undrstrytools/client-runtime/state/shell";
import type { ProjectReadFileResult } from "@undrstrytools/contracts";
import { DEFAULT_SERVER_SETTINGS, UNDRSTRY_PROJECT_FILE_NAME } from "@undrstrytools/contracts";
import {
  resolveNewThreadEnvMode,
  resolveProjectSettings,
} from "@undrstrytools/shared/projectSettings";
import { parseUndrstryProjectFile } from "@undrstrytools/shared/undrstryProjectFile";

import { m } from "../../i18n/messages";
import { useEnvironmentServerConfig } from "../../state/entities";
import { useEnvironmentPresentation } from "../../state/presentation";
import { useProjectHasThreads } from "../../state/project-has-threads";
import { projectEnvironment } from "../../state/projects";
import { useEnvironmentQuery } from "../../state/query";
import { environmentSession } from "../../state/session";

/**
 * A project's new-task defaults: server settings merged with its undrstry.json. The
 * new-task flow and the home pending-drafts list both read the default
 * workspace mode here, so a draft that never picked one shows what it sends.
 * Every read is a shared per-environment or per-project atom.
 */
export function useNewTaskProjectDefaults(project: EnvironmentProject | null) {
  const serverConfig = useEnvironmentServerConfig(project?.environmentId ?? null);
  const isScratch =
    project !== null && isScratchProject(project, serverConfig?.scratchWorkspaceRoot);
  const hasWorkspace = project !== null && project.workspaceRoot !== "";
  const fileAccessSession = useEnvironmentQuery(
    hasWorkspace ? environmentSession.sessionStateAtom(project.environmentId) : null,
  );
  const fileEnvironment = useEnvironmentPresentation(project?.environmentId ?? null);
  const fileAccess = resolveFilesystemReadAccess(
    {
      isCatalogReady: fileEnvironment.isReady,
      connection: fileEnvironment.presentation?.connection ?? null,
      session: fileAccessSession.data,
      sessionError: fileAccessSession.error,
    },
    m,
  );
  const fileAccessPending = hasWorkspace && fileAccess.isPending;
  const undrstryProjectFileQuery = useEnvironmentQuery(
    fileAccess.canReadFiles && hasWorkspace
      ? projectEnvironment.readFile({
          environmentId: project.environmentId,
          input: {
            cwd: project.workspaceRoot,
            relativePath: UNDRSTRY_PROJECT_FILE_NAME,
            allowMissing: true,
          },
        })
      : null,
  );
  const undrstryProjectFileData = undrstryProjectFileQuery.data as ProjectReadFileResult | null;
  const undrstryProjectFile =
    undrstryProjectFileData === null ||
    undrstryProjectFileData.exists === false ||
    undrstryProjectFileData.truncated
      ? null
      : parseUndrstryProjectFile(undrstryProjectFileData.contents);
  const projectSettings = resolveProjectSettings(
    serverConfig?.settings ?? DEFAULT_SERVER_SETTINGS,
    project?.id ?? null,
    project,
    undrstryProjectFile,
  );
  const projectHasThreads = useProjectHasThreads(project);
  const defaultWorkspaceMode = isScratch
    ? "local"
    : resolveNewThreadEnvMode({
        projectSettings,
        workspaceRoot: project?.workspaceRoot ?? null,
        newProjectsRoot: serverConfig?.newProjectsRoot,
        projectHasThreads,
      });
  // While undrstry.json loads, the environment default is provisional; undrstry.json may replace it.
  const defaultWorkspaceModeSettled =
    projectSettings.sources.defaultThreadEnvMode !== "environment" ||
    (!undrstryProjectFileQuery.isPending && !fileAccessPending);
  return {
    serverConfig,
    isScratch,
    projectSettings,
    defaultWorkspaceMode,
    defaultWorkspaceModeSettled,
  };
}
