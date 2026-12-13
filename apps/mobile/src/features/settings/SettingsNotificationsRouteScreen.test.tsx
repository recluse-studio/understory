import { RegistryContext } from "@effect/atom-react";
import { AtomRegistry } from "effect/reactivity";
import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vite-plus/test";

import { SettingsNotificationsRouteScreen } from "./SettingsNotificationsRouteScreen";

const { childrenOnly, device } = vi.hoisted(() => ({
  childrenOnly: ({ children }: { children?: ReactNode }) => children,
  device: {
    os: process.env.UNDRSTRY_MOBILE_TEST_PLATFORM === "android" ? "android" : "ios",
    openSettings: vi.fn(async () => {}),
    permissions: vi.fn(),
    request: vi.fn(),
    save: vi.fn(),
    channel: vi.fn(async () => {}),
  },
}));

vi.mock("react-native", () => ({
  Platform: { OS: device.os },
  Linking: { openSettings: device.openSettings },
  AppState: { addEventListener: () => ({ remove: () => {} }) },
}));
vi.mock("react-native-safe-area-context", () => ({ useSafeAreaInsets: () => ({ bottom: 0 }) }));
vi.mock("expo-constants", () => ({ default: { expoConfig: { extra: {} } } }));
vi.mock("expo-notifications", () => ({
  AndroidImportance: { HIGH: 4 },
  setNotificationChannelAsync: device.channel,
  getPermissionsAsync: device.permissions,
  requestPermissionsAsync: device.request,
}));
vi.mock("../../components/ui/Dialog", () => ({ alert: vi.fn() }));
vi.mock("../../components/ui/ScreenScrollView", () => ({ ScreenScrollView: childrenOnly }));
vi.mock("./components/SettingsScreen", () => ({ SettingsScreen: childrenOnly }));
vi.mock("./components/SettingsSection", () => ({ SettingsSection: childrenOnly }));
vi.mock("./components/SettingsRow", () => ({
  SettingsRow: ({ label, onPress }: { label: string; onPress: () => void }) => (
    <button onClick={onPress}>{label}</button>
  ),
}));
vi.mock("./components/SettingsSwitchRow", () => ({
  SettingsSwitchRow: ({
    label,
    disabled,
    value,
    onValueChange,
  }: {
    label: string;
    disabled: boolean;
    value: boolean;
    onValueChange: (next: boolean) => void;
  }) => (
    <button aria-pressed={value} disabled={disabled} onClick={() => onValueChange(!value)}>
      {label}
    </button>
  ),
}));
vi.mock("../../lib/runtime", async () => ({
  runtime: { runPromiseExit: (await import("effect/Effect")).runPromiseExit },
}));
vi.mock("../../state/preferences", async () => {
  const { Atom, AsyncResult } = await import("effect/reactivity");
  const Effect = await import("effect/Effect");
  const mobilePreferencesAtom = Atom.make(AsyncResult.success({}));
  return {
    mobilePreferencesAtom,
    saveMobilePreferences: {
      label: "save preferences",
      run: (registry: AtomRegistry.AtomRegistry, patch: object) =>
        Effect.sync(() => {
          device.save(patch);
          registry.update(mobilePreferencesAtom, (state) =>
            AsyncResult.success({ ...state.value, ...patch }),
          );
        }),
    },
  };
});

let registry: AtomRegistry.AtomRegistry;
let container: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.clearAllMocks();
  registry = AtomRegistry.make();
  container = document.createElement("div");
  root = createRoot(container);
  device.permissions.mockResolvedValue({ granted: false, canAskAgain: true });
});

afterEach(() => {
  act(() => root.unmount());
  registry.dispose();
  vi.unstubAllGlobals();
});

async function renderSettings() {
  await act(async () => {
    root.render(
      <RegistryContext value={registry}>
        <SettingsNotificationsRouteScreen />
      </RegistryContext>,
    );
  });
}

function button(label: string) {
  const match = Array.from(container.querySelectorAll("button")).find(
    (node) => node.textContent === label,
  );
  if (!match) throw new Error("Missing " + label);
  return match;
}

it("asks only on opt-in and can turn alerts off without another permission request", async () => {
  device.request.mockResolvedValue({ granted: true });
  await renderSettings();
  const alerts = button("Device Notifications");
  expect(alerts.getAttribute("aria-pressed")).toBe("false");
  expect(device.request).not.toHaveBeenCalled();
  await act(async () => alerts.click());
  expect(device.save).toHaveBeenCalledWith({ agentNotificationsEnabled: true });
  expect(alerts.getAttribute("aria-pressed")).toBe("true");
  await act(async () => alerts.click());
  expect(device.save).toHaveBeenLastCalledWith({ agentNotificationsEnabled: false });
  expect(device.request).toHaveBeenCalledOnce();
  expect(device.channel).toHaveBeenCalledTimes(device.os === "android" ? 1 : 0);
});

it("keeps alerts off when permission is denied and offers the system settings", async () => {
  device.request.mockResolvedValue({ granted: false, canAskAgain: false });
  await renderSettings();
  await act(async () => button("Device Notifications").click());
  expect(button("Device Notifications").disabled).toBe(true);
  await act(async () => button("Open Device Settings").click());
  expect(device.openSettings).toHaveBeenCalledOnce();
  expect(device.save).not.toHaveBeenCalled();
});

it("keeps the iOS lock screen preference independent of notification access", async () => {
  await renderSettings();
  if (device.os === "android") {
    expect(container.textContent).not.toContain("Live Activity Updates");
    return;
  }
  const live = button("Live Activity Updates");
  expect(live.getAttribute("aria-pressed")).toBe("false");
  await act(async () => live.click());
  expect(device.save).toHaveBeenCalledWith({ liveActivitiesEnabled: true });
  await act(async () => live.click());
  expect(device.save).toHaveBeenLastCalledWith({ liveActivitiesEnabled: false });
  expect(device.request).not.toHaveBeenCalled();
});
