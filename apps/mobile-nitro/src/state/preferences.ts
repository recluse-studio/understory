import { Atom } from "effect/reactivity";
import { Platform } from "nitro-ui-core";
import { Appearance } from "nitro-ui-renderer";

import { undrstryPlatform } from "../platform/native.ts";
import { setAndroidNavigationStyle } from "../ui/uikit.ts";
import {
  decodePreferences,
  DEFAULT_PREFERENCES,
  encodePreferences,
  resolveAndroidNavigationStyle,
  type Preferences,
} from "./preferences.logic.ts";
import { appAtomRegistry } from "./registry.ts";

/**
 * The RN app keeps these in its own SQLite store, not in client-runtime, so the trial keeps them as
 * a file beside its environment caches. Clearing client storage leaves it alone.
 */
const PREFERENCES_FILE = "preferences.json";

export const preferencesAtom = Atom.make<Preferences>(DEFAULT_PREFERENCES).pipe(
  Atom.keepAlive,
  Atom.withLabel("nitro:preferences"),
);

export const preferencesLoadedAtom = Atom.make(false).pipe(
  Atom.keepAlive,
  Atom.withLabel("nitro:preferences-loaded"),
);

let loaded: Promise<void> | undefined;
let writes: Promise<void> = Promise.resolve();
let changedBeforeLoad = false;

function applyAndroidNav(preference: Preferences["androidNavigationStyle"]): void {
  if (Platform.OS !== "android") return;
  try {
    const manufacturer = undrstryPlatform().deviceManufacturer();
    setAndroidNavigationStyle(resolveAndroidNavigationStyle(preference, manufacturer));
  } catch {
    // Non-fatal on stub or non-Android runtimes.
  }
}

/** Reads the saved preferences and applies the theme. Call once at app start. */
export function loadPreferences(): Promise<void> {
  loaded ??= undrstryPlatform()
    .readCacheFile(PREFERENCES_FILE)
    .catch(() => undefined)
    .then((raw) => {
      if (!changedBeforeLoad) {
        const preferences = raw === undefined ? DEFAULT_PREFERENCES : decodePreferences(raw);
        if (preferences !== DEFAULT_PREFERENCES) appAtomRegistry.set(preferencesAtom, preferences);
        Appearance.setColorScheme(preferences.theme);
        applyAndroidNav(preferences.androidNavigationStyle);
      }
      appAtomRegistry.set(preferencesLoadedAtom, true);
    });
  return loaded;
}

export function readPreferences(): Preferences {
  return appAtomRegistry.get(preferencesAtom);
}

/** Applies `patch` now and writes the file after any earlier save. */
export function savePreferences(patch: Partial<Preferences>): Promise<void> {
  changedBeforeLoad = true;
  const next = { ...readPreferences(), ...patch };
  appAtomRegistry.set(preferencesAtom, next);
  if (patch.theme !== undefined) Appearance.setColorScheme(patch.theme);
  if (patch.androidNavigationStyle !== undefined) {
    applyAndroidNav(patch.androidNavigationStyle);
  }
  writes = writes
    .catch(() => undefined)
    .then(() => undrstryPlatform().writeCacheFile(PREFERENCES_FILE, encodePreferences(next)));
  return writes;
}
