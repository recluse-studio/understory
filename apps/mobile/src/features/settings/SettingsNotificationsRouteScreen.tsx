import { useAtomSet, useAtomValue } from "@effect/atom-react";
import { useGT } from "@undrstrytools/client-runtime/en";
import {
  reportAtomCommandResult,
  settleAsyncResult,
  settlePromise,
} from "@undrstrytools/client-runtime/state/runtime";
import { AsyncResult } from "effect/reactivity";
import * as Notifications from "expo-notifications";
import { useState } from "react";
import { Linking, Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import * as Dialog from "../../components/ui/Dialog";
import { ScreenScrollView as ScrollView } from "../../components/ui/ScreenScrollView";
import { makePermissionStatusAtom } from "../../lib/permissionStatusAtom";
import { runtime } from "../../lib/runtime";
import { mobilePreferencesAtom, saveMobilePreferences } from "../../state/preferences";
import { useAtomCommand } from "../../state/use-atom-command";
import { supportsAgentLiveActivities } from "../agent-awareness/capabilities";
import { requestAgentNotificationPermission } from "../agent-awareness/notificationPermissions";
import { SettingsRow } from "./components/SettingsRow";
import { SettingsSection } from "./components/SettingsSection";
import { SettingsSwitchRow } from "./components/SettingsSwitchRow";
import { SettingsScreen } from "./components/SettingsScreen";

type NotificationStatus = "checking" | "granted" | "blocked" | "undetermined" | "unsupported";

const notificationStatusAtom = makePermissionStatusAtom<NotificationStatus>({
  label: "mobile:notification-permission",
  initial: "checking",
  read: async () => {
    if (Platform.OS !== "ios" && Platform.OS !== "android") return "unsupported";
    const result = await settlePromise(() => Notifications.getPermissionsAsync());
    if (result._tag === "Failure") {
      reportAtomCommandResult(result, { label: "notification permission refresh" });
      return "undetermined";
    }
    return result.value.granted ? "granted" : result.value.canAskAgain ? "undetermined" : "blocked";
  },
});

export function SettingsNotificationsRouteScreen() {
  const gt = useGT();
  const insets = useSafeAreaInsets();
  const permission = useAtomValue(notificationStatusAtom);
  const setPermission = useAtomSet(notificationStatusAtom);
  const preferences = useAtomValue(mobilePreferencesAtom);
  const save = useAtomCommand(saveMobilePreferences);
  const [busy, setBusy] = useState(false);
  const loaded = AsyncResult.isSuccess(preferences) && !preferences.waiting;
  const alertsEnabled = loaded && preferences.value.agentNotificationsEnabled === true;

  async function savePreference(
    patch: { agentNotificationsEnabled: boolean } | { liveActivitiesEnabled: boolean },
  ) {
    const result = await save(patch);
    if (AsyncResult.isFailure(result)) {
      Dialog.alert(gt`Couldn't save notifications`, gt`Please try again.`);
    }
  }

  async function changeAlerts(enabled: boolean) {
    if (enabled) {
      const result = await settleAsyncResult(() =>
        runtime.runPromiseExit(requestAgentNotificationPermission),
      );
      if (result._tag === "Failure") {
        reportAtomCommandResult(result, { label: "notification permission request" });
        Dialog.alert(gt`Notifications unavailable`, gt`Could not request notification permission.`);
        return;
      }
      if (result.value.type === "unsupported") {
        setPermission("unsupported");
        return;
      }
      if (result.value.type === "denied") {
        setPermission(result.value.canAskAgain ? "undetermined" : "blocked");
        return;
      }
      setPermission("granted");
    }
    await savePreference({ agentNotificationsEnabled: enabled });
  }

  return (
    <SettingsScreen title={gt`Notifications`}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
        className="flex-1"
        contentContainerClassName="gap-6 px-5 pt-4"
        contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 18) + 18 }}
      >
        <SettingsSection title={gt`Agent activity`}>
          <SettingsSwitchRow
            icon="bell.badge"
            label={gt`Device Notifications`}
            disabled={
              !loaded ||
              busy ||
              permission === "checking" ||
              permission === "unsupported" ||
              (permission === "blocked" && !alertsEnabled)
            }
            subtitle={
              permission === "blocked"
                ? gt`Notifications are blocked in device settings.`
                : gt`Get alerts when an agent finishes or needs you while this app is connected. Background push is unavailable.`
            }
            value={alertsEnabled}
            onValueChange={(enabled) => {
              setBusy(true);
              void changeAlerts(enabled).finally(() => setBusy(false));
            }}
          />
          {permission === "blocked" ? (
            <SettingsRow
              icon="bell.badge"
              label={gt`Open Device Settings`}
              onPress={() => {
                void Linking.openSettings().catch(() => {
                  Dialog.alert(
                    gt`Couldn't open Settings`,
                    gt`Allow notifications for Understory in device settings.`,
                  );
                });
              }}
            />
          ) : null}
          {supportsAgentLiveActivities() ? (
            <SettingsSwitchRow
              disabled={!loaded}
              icon="bolt.circle"
              label={gt`Live Activity Updates`}
              subtitle={gt`Show active thread and project names on the Lock Screen and in the agent widget while connected.`}
              value={loaded && preferences.value.liveActivitiesEnabled === true}
              onValueChange={(enabled) => void savePreference({ liveActivitiesEnabled: enabled })}
            />
          ) : null}
        </SettingsSection>
      </ScrollView>
    </SettingsScreen>
  );
}
