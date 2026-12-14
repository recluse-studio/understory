import {
  createLocalAgentActivity,
  type LocalAgentActivitySource,
} from "@undrstrytools/client-runtime/state/local-agent-activity";
import { Atom } from "effect/reactivity";

import { onAppStateChange } from "../platform/deviceSignals.ts";
import { undrstryPlatform } from "../platform/native.ts";
import { preferencesAtom, preferencesLoadedAtom } from "../state/preferences.ts";
import { appAtomRegistry } from "../state/registry.ts";
import { environmentProjects, environmentThreadShells } from "../state/threads.ts";
import { buildAgentActivityWidgetPayload } from "./agentActivityWidgetTimeline.ts";

const foregroundReturns = Atom.make(0);
const activityInputs = Atom.make((get) => {
  if (!get(preferencesLoadedAtom)) return null;
  const { agentNotificationsEnabled: alerts, agentActivityEnabled: live } = get(preferencesAtom);
  return {
    alerts,
    live,
    foreground: get(foregroundReturns),
    threads: alerts || live ? get(environmentThreadShells.navigationThreadShellsAtom) : [],
  };
});

async function publish(source: LocalAgentActivitySource) {
  const platform = undrstryPlatform();
  const { props, expiries } = buildAgentActivityWidgetPayload(source, Date.now());
  const json = JSON.stringify(props);
  const staleDate = expiries[0];
  try {
    platform.setWidgetSnapshot("AgentActivity", json, expiries);
  } finally {
    await platform.syncAgentLiveActivity(
      staleDate === undefined ? undefined : json,
      staleDate ?? 0,
    );
  }
}

export function installLocalAgentActivity() {
  const activity = createLocalAgentActivity({
    onError: (operation, error) => console.warn("Agent activity", operation, error),
    projectTitle: ({ environmentId, projectId }) =>
      appAtomRegistry.get(environmentProjects.projectAtom({ environmentId, projectId }))?.title ??
      "Understory",
    notify: async (alert) =>
      undrstryPlatform().showAgentNotification(alert.headline, alert.deepLink),
    publish,
  });
  const unsubscribe = appAtomRegistry.subscribe(
    activityInputs,
    (input) => void activity.update(input),
    { immediate: true },
  );
  const stopForeground = onAppStateChange((state) => {
    if (state === "active") appAtomRegistry.update(foregroundReturns, (count) => count + 1);
  });
  return () => {
    stopForeground();
    unsubscribe();
    activity.dispose();
  };
}
