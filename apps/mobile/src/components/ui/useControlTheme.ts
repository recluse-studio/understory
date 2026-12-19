import { useAppearancePreferences } from "../../features/settings/appearance/AppearancePreferencesProvider";

import { MOBILE_TYPOGRAPHY } from "../../lib/typography";

export function useControlTheme() {
  const { themeAppearance, themeVariables } = useAppearancePreferences();
  return {
    colorScheme: themeAppearance,
    colors: themeVariables,
    fontSize: MOBILE_TYPOGRAPHY.body.fontSize,
  };
}
