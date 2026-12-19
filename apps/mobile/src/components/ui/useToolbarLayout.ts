import { WORKSPACE } from "@undrstrytools/shared/workspaceLayout";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { MOBILE_TYPOGRAPHY } from "../../lib/typography";
import { useAndroidControlSizing } from "./useAndroidControlSizing";

/** Shared Android header geometry; class-based spacing uses the app's 14dp rem. */
export function useToolbarLayout(embedded = false) {
  const insets = useSafeAreaInsets();
  const title = MOBILE_TYPOGRAPHY.title;
  const subtitle = MOBILE_TYPOGRAPHY.label;
  const { scale, buttonSize } = useAndroidControlSizing();
  const textHeight = (title.lineHeight + subtitle.lineHeight) * scale;
  return {
    height: Math.max(buttonSize, Math.ceil((textHeight + 1) / WORKSPACE.grid) * WORKSPACE.grid),
    paddingTop: embedded ? 8 : Math.max(insets.top, WORKSPACE.gutter),
    paddingBottom: 8,
  };
}
