import { ClientSettingsSchema, type ClientSettings } from "@undrstrytools/contracts";
import { retiredClientFontKeys } from "@undrstrytools/shared/typography";
import * as Schema from "effect/Schema";

import {
  getLocalStorageItem,
  LocalStorageOperationError,
  setLocalStorageItem,
} from "./hooks/useLocalStorage";

const CLIENT_SETTINGS_STORAGE_KEY = "undrstrycode:client-settings:v1";

const SettingsDocument = Schema.Record(Schema.String, Schema.Unknown);
const PersistedSettings = Schema.StructWithRest(ClientSettingsSchema, [SettingsDocument]);
const decodeSettings = Schema.decodeUnknownSync(ClientSettingsSchema);

function hasWindow(): boolean {
  return typeof window !== "undefined";
}

export function readBrowserClientSettings(): ClientSettings | null {
  if (!hasWindow()) {
    return null;
  }

  const document = getLocalStorageItem(CLIENT_SETTINGS_STORAGE_KEY, SettingsDocument);
  if (!document) return null;

  let settings: ClientSettings;
  try {
    settings = decodeSettings(document);
  } catch (cause) {
    throw new LocalStorageOperationError({
      operation: "decode",
      storageKey: CLIENT_SETTINGS_STORAGE_KEY,
      cause,
    });
  }
  const retired = retiredClientFontKeys(document);
  if (retired.length) {
    const clean = { ...document };
    for (const key of retired) delete clean[key];
    try {
      setLocalStorageItem(CLIENT_SETTINGS_STORAGE_KEY, clean, SettingsDocument);
    } catch (error) {
      console.warn("Could not clear old font preferences", error);
    }
  }
  return settings;
}

export function writeBrowserClientSettings(settings: ClientSettings): void {
  if (!hasWindow()) return;

  // Keep unrelated settings written by a newer tab, including on the first save after migration.
  const saved = getLocalStorageItem(CLIENT_SETTINGS_STORAGE_KEY, SettingsDocument);
  const extra = { ...saved };
  for (const key of Object.keys(ClientSettingsSchema.fields)) delete extra[key];
  const next = Object.assign(extra, settings);
  for (const key of retiredClientFontKeys(next)) delete next[key];
  setLocalStorageItem(CLIENT_SETTINGS_STORAGE_KEY, next, PersistedSettings);
}

/** Storage events fire only for other tabs' writes; a null key means storage was cleared. */
export function subscribeBrowserClientSettingsWrites(onChange: () => void): () => void {
  if (!hasWindow()) {
    return () => undefined;
  }
  const handleStorage = (event: StorageEvent) => {
    if (event.key === CLIENT_SETTINGS_STORAGE_KEY || event.key === null) {
      onChange();
    }
  };
  const target = window;
  target.addEventListener("storage", handleStorage);
  return () => target.removeEventListener("storage", handleStorage);
}
