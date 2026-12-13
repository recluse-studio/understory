import type { AgentAwarenessState } from "@undrstrytools/shared/agentAwareness";
import { AsyncResult, Atom } from "effect/reactivity";
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";

import { appAtomRegistry } from "../../state/atom-registry";
import { mobilePreferencesAtom } from "../../state/preferences";
import { environmentProjects } from "../../state/projects";
import { environmentThreadShells, foregroundReturnsAtom } from "../../state/threads";
import { syncAgentLiveActivity } from "./agentLiveActivity";
import { supportsAgentLiveActivities } from "./capabilities";
import { agentWidgetSnapshot, localAgentActivity } from "./localAgentActivity";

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
  let active = new Map<string, AgentAwarenessState>();
  let lastWidget: string | undefined;
  let pending = Promise.resolve();
  let disposed = false;

  const unsubscribe = appAtomRegistry.subscribe(
    activityInputs,
    (input) => {
      if (!input) return;
      const next = localAgentActivity(input.threads, active, ({ environmentId, projectId }) =>
        input.live
          ? (appAtomRegistry.get(environmentProjects.projectAtom({ environmentId, projectId }))
              ?.title ?? "Understory")
          : "Understory",
      );
      active = next.active;
      if (input.alerts) {
        for (const alert of next.alerts) {
          void Notifications.scheduleNotificationAsync({
            content: { title: alert.headline, data: { deepLink: alert.deepLink } },
            trigger: Platform.OS === "android" ? { channelId: "agent-alerts" } : null,
          }).catch((error: unknown) => console.warn("Could not show agent alert", error));
        }
      }
      if (!supportsAgentLiveActivities()) return;
      const source = input.live
        ? { kind: "snapshot" as const, aggregate: agentWidgetSnapshot(active) }
        : { kind: "disabled" as const };
      const key = JSON.stringify([input.foreground, source]);
      if (key === lastWidget) return;
      lastWidget = key;
      // Finish the current native write, then apply only the latest snapshot.
      pending = pending
        .then(() => {
          if (!disposed && key === lastWidget) return syncAgentLiveActivity(source);
        })
        .catch((error: unknown) => {
          if (key === lastWidget) lastWidget = undefined;
          console.warn("Could not update agent activity", error);
        });
    },
    { immediate: true },
  );
  return () => {
    disposed = true;
    unsubscribe();
  };
}
