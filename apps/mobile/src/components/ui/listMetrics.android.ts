import { WORKSPACE } from "@undrstrytools/shared/workspaceLayout";

export const ROW_MIN_HEIGHT = { control: WORKSPACE.touch, item: WORKSPACE.touch } as const;

/** Android sheets span the window, so a list stops at a readable width on a tablet or fold. */
export const READABLE_WIDTH_STYLE = { width: "100%", maxWidth: 720, alignSelf: "center" } as const;

/** Sections are cards with their own padding, set close in from ScreenContent's edges. */
export function groupedListInsets(_inInspector: boolean) {
  return { paddingHorizontal: WORKSPACE.gutter, gap: 8 };
}
