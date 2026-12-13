import Constants from "expo-constants";
import { Platform } from "react-native";

export function supportsAgentLiveActivities() {
  return Platform.OS === "ios" && Constants.expoConfig?.extra?.iosPersonalTeamBuild !== true;
}
