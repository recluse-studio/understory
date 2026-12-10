import type { NetworkPath } from "app-undrstryplatform";

import { undrstryPlatform } from "./native.ts";

// UndrstryPlatform takes one native listener per signal; these fan each out to every subscriber.

type Listener<A> = (value: A) => void;

const appStateListeners = new Set<Listener<string>>();
const networkPathListeners = new Set<Listener<NetworkPath>>();

export function currentAppState(): string {
  return undrstryPlatform().getAppState();
}

export function lastBackgroundDurationMs(): number | undefined {
  return undrstryPlatform().getLastBackgroundDurationMs();
}

export function currentNetworkPath(): NetworkPath {
  return undrstryPlatform().getNetworkPath();
}

/** Calls `listener` with each new app state (`active`, `inactive`, `background`). */
export function onAppStateChange(listener: Listener<string>): () => void {
  if (appStateListeners.size === 0) {
    undrstryPlatform().setAppStateListener((state) => {
      for (const each of appStateListeners) each(state);
    });
  }
  appStateListeners.add(listener);
  return () => {
    appStateListeners.delete(listener);
    if (appStateListeners.size === 0) undrstryPlatform().setAppStateListener(undefined);
  };
}

/** Calls `listener` with each network path change, including moves between interfaces. */
export function onNetworkPathChange(listener: Listener<NetworkPath>): () => void {
  if (networkPathListeners.size === 0) {
    undrstryPlatform().setNetworkPathListener((path) => {
      for (const each of networkPathListeners) each(path);
    });
  }
  networkPathListeners.add(listener);
  return () => {
    networkPathListeners.delete(listener);
    if (networkPathListeners.size === 0) undrstryPlatform().setNetworkPathListener(undefined);
  };
}
