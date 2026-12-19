import { WORKSPACE } from "@undrstrytools/shared/workspaceLayout";

export function resolveAndroidControlSizing(scale: number, windowWidth: number) {
  const fabSize = WORKSPACE.touch;

  return {
    scale,
    iconSize: WORKSPACE.icon,
    smallIconSize: Math.round(16 * scale),
    mediumIconSize: Math.round(18 * scale),
    buttonSize: WORKSPACE.touch,
    fabSize,
    largeFabSize: Math.round(96 * scale),
    menuWidth: Math.min(Math.round(252 * scale), Math.max(0, windowWidth - 2 * WORKSPACE.gutter)),
    menuItemHeight: Math.max(WORKSPACE.touch, Math.round(WORKSPACE.control * scale)),
    fabClearance: fabSize * 2 + 36,
  };
}
