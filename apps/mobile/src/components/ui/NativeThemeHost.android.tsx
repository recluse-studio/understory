import { Host } from "@expo/ui/jetpack-compose";
import { type ComponentProps } from "react";
import { createNativeThemeColors } from "../../lib/nativeTheme";
import { useControlTheme } from "./useControlTheme";

export function NativeThemeHost(
  props: Omit<ComponentProps<typeof Host>, "colorScheme" | "seedColor" | "colorOverrides">,
) {
  const { colors, colorScheme } = useControlTheme();
  const colorOverrides = createNativeThemeColors(colors);
  return <Host {...props} colorScheme={colorScheme} colorOverrides={colorOverrides} />;
}
