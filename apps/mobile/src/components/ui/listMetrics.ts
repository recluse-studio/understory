import { WORKSPACE } from "@undrstrytools/shared/workspaceLayout";

export const ROW_MIN_HEIGHT = { control: WORKSPACE.touch, item: WORKSPACE.touch } as const;

/** Keeps a list at a readable width. iOS sheets and columns already bound it. */
export const READABLE_WIDTH_STYLE = undefined;

/** Insets for a scroll view of grouped list sections. */
export function groupedListInsets(inInspector: boolean) {
  return {
    paddingHorizontal: inInspector ? WORKSPACE.gutter : WORKSPACE.wideGutter,
    gap: WORKSPACE.gutter,
  };
}
