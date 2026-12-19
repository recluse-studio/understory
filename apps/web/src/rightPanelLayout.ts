import { WORKSPACE } from "@undrstrytools/shared/workspaceLayout";

export const RIGHT_PANEL_INLINE_LAYOUT_MEDIA_QUERY = `(width < ${WORKSPACE.inspector}px)`;

export type ThreadPanelPresentation = "inline" | "popover";
