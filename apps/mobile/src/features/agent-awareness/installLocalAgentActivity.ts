import { createLocalAgentActivity } from "@undrstrytools/client-runtime/state/local-agent-activity";
import { AsyncResult, Atom } from "effect/reactivity";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

import { appAtomRegistry } from "../../state/atom-registry";
import { mobilePreferencesAtom } from "../../state/preferences";
import { environmentProjects } from "../../state/projects";
import { environmentThreadShells, foregroundReturnsAtom } from "../../state/threads";
import { syncAgentLiveActivity } from "./agentLiveActivity";
import { supportsAgentLiveActivities } from "./capabilities";

const activityInputs = Atom.make((get) => {
  const preferences = get(mobilePreferencesAtom);
  if (!AsyncResult.isSuccess(preferences)) return null;
  const alerts = preferences.value.agentNotificationsEnabled === true;
  const live = supportsAgentLiveActivities() && preferences.value.liveActivitiesEnabled === true;
  return {
    alerts,
    live,
    foreground: live ? get(foregroundReturnsAtom) : 0,
    threads: live || alerts ? get(environmentThreadShells.navigationThreadShellsAtom) : [],
  };
});

export function installLocalAgentActivity() {
  const activity = createLocalAgentActivity({
    onError: (operation, error) => console.warn("Agent activity", operation, error),
    projectTitle: ({ environmentId, projectId }) =>
      appAtomRegistry.get(environmentProjects.projectAtom({ environmentId, projectId }))?.title ??
      "Understory",
    notify: (alert) =>
      Notifications.scheduleNotificationAsync({
        content: { title: alert.headline, data: { deepLink: alert.deepLink } },
        trigger: Platform.OS === "android" ? { channelId: "agent-alerts" } : null,
      }),
    publish: supportsAgentLiveActivities() ? syncAgentLiveActivity : undefined,
  });
  const unsubscribe = appAtomRegistry.subscribe(
    activityInputs,
    (input) => void activity.update(input),
    { immediate: true },
  );
  return () => {
    unsubscribe();
    activity.dispose();
  };
}
