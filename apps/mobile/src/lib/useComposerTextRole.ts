import { Platform, useWindowDimensions } from "react-native";

import { MOBILE_TYPOGRAPHY, resolveComposerTextRole, type ScaledTextRole } from "./typography";

export function useComposerTextRole(): ScaledTextRole {
  const { fontScale } = useWindowDimensions();
  return resolveComposerTextRole(MOBILE_TYPOGRAPHY.body, fontScale, Platform.OS);
}
