import { htmlRenderTheme } from "@undrstrytools/shared/htmlRender";
import { APPEARANCE_COLORS, type ThemeAppearance } from "@undrstrytools/shared/themePalettes";

export function mobileHtmlRenderTheme(appearance: ThemeAppearance) {
  return htmlRenderTheme(APPEARANCE_COLORS[appearance], appearance);
}
