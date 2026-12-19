import { Platform, useWindowDimensions } from "react-native";

import { resolveAndroidControlSizing } from "../../lib/androidControlSizing";

export function useAndroidControlSizing() {
  const { fontScale, width } = useWindowDimensions();
  return resolveAndroidControlSizing(Platform.OS === "android" ? Math.max(1, fontScale) : 1, width);
}
