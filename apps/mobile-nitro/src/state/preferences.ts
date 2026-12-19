import { Atom } from "effect/reactivity";
import { Appearance } from "nitro-ui-renderer";

import { undrstryPlatform } from "../platform/native.ts";
import {
  readPreferencesFile,
  DEFAULT_PREFERENCES,
  encodePreferences,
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
let otherFields: Readonly<Record<string, unknown>> = {};

function persist(payload: string): Promise<void> {
  writes = writes
    .then(() => undrstryPlatform().writeCacheFile(PREFERENCES_FILE, payload))
    .catch((error: unknown) => console.warn("Could not save preferences", error));
  return writes;
}

function applyAppearance(theme: Preferences["theme"]) {
  Appearance.setColorScheme(theme);
  try {
    undrstryPlatform().setLaunchAppearance(theme === "light");
  } catch (error) {
    console.warn("Could not save the launch appearance", error);
  }
}

async function restorePreferences(): Promise<void> {
  let raw: string | undefined;
  let readable = true;
  try {
    raw = await undrstryPlatform().readCacheFile(PREFERENCES_FILE);
  } catch (error) {
    readable = false;
    console.warn("Could not load preferences", error);
  }
  const {
    preferences,
    upgrade,
    otherFields: extras,
  } = readPreferencesFile(raw, () => Appearance.getColorScheme());
  otherFields = extras;
  applyAppearance(preferences.theme);
  appAtomRegistry.set(preferencesAtom, preferences);
  appAtomRegistry.set(preferencesLoadedAtom, true);
  if (readable && upgrade) await persist(JSON.stringify(upgrade));
}

export function loadPreferences(): Promise<void> {
  return (loaded ??= restorePreferences());
}

export function readPreferences(): Preferences {
  return appAtomRegistry.get(preferencesAtom);
}

/** Applies `patch` now and writes the file after any earlier save. */
export async function savePreferences(patch: Partial<Preferences>): Promise<void> {
  if (!appAtomRegistry.get(preferencesLoadedAtom)) await loadPreferences();
  const next = { ...readPreferences(), ...patch };
  appAtomRegistry.set(preferencesAtom, next);
  if (patch.theme !== undefined) applyAppearance(patch.theme);
  return persist(encodePreferences(next, otherFields));
}
