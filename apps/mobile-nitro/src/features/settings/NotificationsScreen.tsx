import { useAtomValue } from "@effect/atom-react";
import { msg } from "@undrstrytools/shared/en";
import { Platform } from "nitro-ui-core";
import { useEffect, useRef, useState } from "react";

import { m as mNow, useMessages } from "../../i18n/messages.ts";
import { onAppStateChange } from "../../platform/deviceSignals.ts";
import { undrstryPlatform } from "../../platform/native.ts";
import {
  preferencesAtom,
  preferencesLoadedAtom,
  savePreferences,
} from "../../state/preferences.ts";
import { GroupedSection } from "../../ui/Grouped.tsx";
import { showAlert } from "../../ui/uikit.ts";
import { ActionRow, Note, SettingsPage, ToggleRow } from "./controls.tsx";

type Preference = "agentNotificationsEnabled" | "agentActivityEnabled";

export function NotificationsScreen() {
  const m = useMessages();
  const preferences = useAtomValue(preferencesAtom);
  const loaded = useAtomValue(preferencesLoadedAtom);
  const [permission, setPermission] = useState<string>();
  const [liveAllowed, setLiveAllowed] = useState(true);
  const [busy, setBusy] = useState(false);
  const saving = useRef(false);
  const permissionRead = useRef(0);
  const android = Platform.OS === "android";
  const platform = undrstryPlatform();
  const [supportsLiveSettings] = useState(
    () => android && Number.parseInt(platform.getAppBuild().systemVersion, 10) >= 36,
  );

  useEffect(() => {
    const read = () => {
      const request = ++permissionRead.current;
      setLiveAllowed(android || platform.areLiveActivitiesEnabled());
      void platform.getNotificationPermission().then(
        (status) => {
          if (request === permissionRead.current) setPermission(status);
        },
        () => {
          if (request === permissionRead.current) setPermission("unavailable");
        },
      );
    };
    read();
    const stop = onAppStateChange((state) => {
      if (state === "active") read();
    });
    return () => {
      permissionRead.current++;
      stop();
    };
  }, [android, platform]);

  const change = async (key: Preference, enabled: boolean) => {
    if (saving.current || !loaded) return;
    saving.current = true;
    setBusy(true);
    try {
      if (
        enabled &&
        (key === "agentNotificationsEnabled" || (android && permission === "undetermined"))
      ) {
        permissionRead.current++;
        const access = await platform.requestNotificationPermission().catch(() => "unavailable");
        permissionRead.current++;
        setPermission(access);
        if (key === "agentNotificationsEnabled" && access !== "granted") return;
      }
      await savePreferences({ [key]: enabled });
    } catch {
      if (enabled) await savePreferences({ [key]: false }).catch(() => undefined);
      await showAlert(
        mNow(msg("Could not save notification settings")),
        mNow(msg("Please try again.")),
      );
    } finally {
      saving.current = false;
      setBusy(false);
    }
  };

  const blocked = permission === "denied" || permission === "unavailable";
  const alerts = preferences.agentNotificationsEnabled;
  const live = preferences.agentActivityEnabled;
  const showSystemSettings = blocked || (!liveAllowed && live);

  return (
    <SettingsPage>
      <GroupedSection title={m(msg("Agent activity"))}>
        <ToggleRow
          title={m(msg("Device Notifications"))}
          description={
            permission === "unavailable"
              ? m(
                  msg(
                    "Could not check notification permissions. Check device settings and try again.",
                  ),
                )
              : blocked
                ? m(msg("Notifications are blocked in device settings."))
                : m(msg("Get alerts when an agent finishes, fails or needs you while connected."))
          }
          value={loaded ? alerts : null}
          disabled={busy || (!alerts && (!permission || blocked))}
          onChange={(enabled) => void change("agentNotificationsEnabled", enabled)}
        />
        <ToggleRow
          title={android ? m(msg("Agent Activity Updates")) : m(msg("Live Activity Updates"))}
          description={
            android
              ? m(
                  msg(
                    "Show thread and project names in the widget and, when allowed, an ongoing notification.",
                  ),
                )
              : m(msg("Show thread and project names on the Lock Screen and in the agent widget."))
          }
          value={loaded ? live : null}
          disabled={busy || (android && !live && !permission)}
          onChange={(enabled) => void change("agentActivityEnabled", enabled)}
        />
        {showSystemSettings ? (
          <ActionRow
            icon="gearshape"
            title={m(msg("Open Device Settings"))}
            onPress={() => platform.openAppSettings()}
          />
        ) : null}
        {supportsLiveSettings && live && !blocked ? (
          <ActionRow
            icon="bolt.circle"
            title={m(msg("Live Update Settings"))}
            onPress={() => {
              if (!platform.openAndroidLiveUpdateSettings()) platform.openAppSettings();
            }}
          />
        ) : null}
      </GroupedSection>
      {!liveAllowed && live ? (
        <Note>
          {m(msg("Allow Live Activities in device settings to see them on the Lock Screen."))}
        </Note>
      ) : null}
      <Note>
        {m(
          msg(
            "These settings apply to this device while Understory is connected. Background push is unavailable.",
          ),
        )}
      </Note>
    </SettingsPage>
  );
}
