import { htmlRenderTheme } from "@undrstrytools/shared/htmlRender";
import { APPEARANCE_COLORS } from "@undrstrytools/shared/themePalettes";
import { useTheme } from "../../ui/theme.ts";

const themes = {
  light: htmlRenderTheme(APPEARANCE_COLORS.light, "light"),
  dark: htmlRenderTheme(APPEARANCE_COLORS.dark, "dark"),
};

export function useHtmlRenderTheme() {
  return themes[useTheme().appearance];
}
