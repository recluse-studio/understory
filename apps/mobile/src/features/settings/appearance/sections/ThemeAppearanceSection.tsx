import { useGT } from "@undrstrytools/client-runtime/en";
import { View } from "react-native";

import { ListChoiceRow } from "../../../../components/ui/ListChoiceRow";
import { SettingsSection } from "../../components/SettingsSection";
import { useAppearancePreferences } from "../AppearancePreferencesProvider";

export function ThemeAppearanceSection() {
  const gt = useGT();
  const { isReady, themeAppearance, setThemeMode } = useAppearancePreferences();
  return (
    <SettingsSection title={gt`Color scheme`}>
      <View accessibilityRole="radiogroup">
        <ListChoiceRow
          label={gt`Light`}
          disabled={!isReady}
          selected={themeAppearance === "light"}
          onPress={() => setThemeMode("light")}
        />
        <ListChoiceRow
          label={gt`Dark`}
          disabled={!isReady}
          selected={themeAppearance === "dark"}
          separated
          onPress={() => setThemeMode("dark")}
        />
      </View>
    </SettingsSection>
  );
}
