import { useGT } from "@undrstrytools/client-runtime/en";
import { ScreenScrollView as ScrollView } from "../../components/ui/ScreenScrollView";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { SettingsRow } from "./components/SettingsRow";
import { SettingsScreen } from "./components/SettingsScreen";
import { SettingsSection } from "./components/SettingsSection";
import { SettingsSwitchRow } from "./components/SettingsSwitchRow";
import { useAppearancePreferences } from "./appearance/AppearancePreferencesProvider";
import { ThemeAppearanceSection } from "./appearance/sections/ThemeAppearanceSection";
import { ToolCallsAppearanceSection } from "./appearance/sections/ToolCallsAppearanceSection";

export function SettingsAppearanceRouteScreen() {
  const gt = useGT();
  const {
    isReady,
    mathRenderingEnabled,
    setMathRenderingEnabled,
    codeWordBreak,
    setCodeWordBreak,
  } = useAppearancePreferences();
  const insets = useSafeAreaInsets();

  return (
    <SettingsScreen title={gt`Appearance`}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        showsVerticalScrollIndicator={false}
        className="flex-1"
        contentContainerClassName="gap-6 px-5 pt-4"
        contentContainerStyle={{
          paddingBottom: Math.max(insets.bottom, 18) + 18,
        }}
      >
        <ThemeAppearanceSection />
        <SettingsSection>
          <SettingsSwitchRow
            disabled={!isReady}
            icon="plusminus"
            label={gt`Render math`}
            value={mathRenderingEnabled}
            onValueChange={setMathRenderingEnabled}
          />
          <SettingsSwitchRow
            disabled={!isReady}
            icon="text.word.spacing"
            label={gt`Word break`}
            value={codeWordBreak}
            onValueChange={setCodeWordBreak}
          />
        </SettingsSection>
        <ToolCallsAppearanceSection />
        <SettingsSection>
          <SettingsRow icon="text.alignleft" label={gt`Thread rows`} target="SettingsThreadRows" />
        </SettingsSection>
      </ScrollView>
    </SettingsScreen>
  );
}
