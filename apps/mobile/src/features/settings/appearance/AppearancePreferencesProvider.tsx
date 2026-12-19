import { createContext, startTransition, use, type ReactNode } from "react";
import { Appearance, Platform } from "react-native";

import { manufacturer } from "expo-device";
import { useAtomValue } from "@effect/atom-react";
import { Atom, AsyncResult } from "effect/reactivity";

import { ScopedTheme, ScopedVariables, Uniwind } from "uniwind";

import { appAtomRegistry } from "../../../state/atom-registry";
import { mobilePreferencesAtom, saveMobilePreferences } from "../../../state/preferences";
import { useAtomCommand } from "../../../state/use-atom-command";
import type { Preferences } from "../../../persistence/mobile-preferences";
import {
  getMobileThemeVariables,
  type MobileThemeAppearance,
  type MobileThemeVariables,
} from "../../../lib/mobileTheme";

interface AppearancePreferencesContextValue {
  readonly codeWordBreak: boolean;
  readonly themeAppearance: MobileThemeAppearance;
  readonly themeVariables: MobileThemeVariables;
  readonly isReady: boolean;
  readonly setThemeMode: (value: MobileThemeAppearance) => void;
  readonly setCodeWordBreak: (value: boolean) => void;
  readonly mathRenderingEnabled: boolean;
  readonly setMathRenderingEnabled: (value: boolean) => void;
}

const AppearancePreferencesContext = createContext<AppearancePreferencesContextValue | null>(null);

function storedPreferencesOf<E>(result: AsyncResult.AsyncResult<Preferences, E>) {
  return AsyncResult.isSuccess(result) ? result.value : null;
}

const themeRuntimeStateAtom = Atom.make(
  (get) => storedPreferencesOf(get(mobilePreferencesAtom))?.themeMode ?? null,
);

// Set native appearance before the first frame, including changes made before a save completes.
let appliedMode: MobileThemeAppearance | null = null;
function applyThemeRuntime(mode: MobileThemeAppearance | null) {
  if (!mode || appliedMode === mode) return;
  Appearance.setColorScheme(mode);
  Uniwind.setTheme(mode);
  appliedMode = mode;
}

export function installAppearanceRuntime(): () => void {
  return appAtomRegistry.subscribe(themeRuntimeStateAtom, applyThemeRuntime, { immediate: true });
}

export function AppearancePreferencesProvider(props: { readonly children: ReactNode }) {
  const preferencesResult = useAtomValue(mobilePreferencesAtom);
  const savePreferences = useAtomCommand(saveMobilePreferences);
  const storedPreferences = storedPreferencesOf(preferencesResult);
  const themeAppearance = storedPreferences?.themeMode ?? "dark";
  const themeVariables = getMobileThemeVariables(themeAppearance);
  const isReady = AsyncResult.isSuccess(preferencesResult);
  const updatePreferences = (patch: Partial<Preferences>) => {
    startTransition(() => {
      void savePreferences(patch);
    });
  };

  const setThemeMode = (value: MobileThemeAppearance) => {
    applyThemeRuntime(value);
    void savePreferences({ themeMode: value });
  };

  const setCodeWordBreak = (value: boolean) => {
    updatePreferences({ codeWordBreak: value });
  };

  const mathRenderingEnabled = storedPreferences?.mathRenderingEnabled === true;
  const setMathRenderingEnabled = (value: boolean) =>
    updatePreferences({ mathRenderingEnabled: value });

  const value: AppearancePreferencesContextValue = {
    codeWordBreak: storedPreferences?.codeWordBreak === true,
    themeAppearance,
    themeVariables,
    isReady,
    setThemeMode,
    setCodeWordBreak,
    mathRenderingEnabled,
    setMathRenderingEnabled,
  };

  return (
    <AppearancePreferencesContext.Provider value={value}>
      <ScopedTheme theme={themeAppearance}>
        <ScopedVariables variables={themeVariables}>{props.children}</ScopedVariables>
      </ScopedTheme>
    </AppearancePreferencesContext.Provider>
  );
}

export function useAppearancePreferences(): AppearancePreferencesContextValue {
  const context = use(AppearancePreferencesContext);
  if (!context) {
    throw new Error("useAppearancePreferences must be used within AppearancePreferencesProvider");
  }
  return context;
}

export const hasFloatingAndroidTabs =
  Platform.OS === "android" && manufacturer?.toLowerCase() === "samsung";
