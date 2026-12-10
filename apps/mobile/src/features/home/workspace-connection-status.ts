import * as Workspace from "@undrstrytools/client-runtime/state/workspace";

import { m } from "../../i18n/messages";
import type { WorkspaceState } from "../../state/workspaceModel";

export type { WorkspaceConnectionStatusPresentation } from "@undrstrytools/client-runtime/state/workspace";

export function workspaceConnectionStatusPresentation(state: WorkspaceState, resolve = m) {
  return Workspace.workspaceConnectionStatusPresentation(state, resolve);
}
