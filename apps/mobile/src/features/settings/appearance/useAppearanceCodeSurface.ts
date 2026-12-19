import { useMemo } from "react";
import { useWindowDimensions } from "react-native";
import { monoFontFamily } from "../../../lib/fontFamilies";

import { resolveMobileCodeSurface, type ResolvedMobileCodeSurface } from "../../../lib/typography";
import { createNativeReviewDiffStyle } from "../../review/nativeReviewDiffAdapter";
import { createNativeSourceStyle } from "../../files/nativeSourceFileAdapter";
import { useAppearancePreferences } from "./AppearancePreferencesProvider";

const fonts = { code: monoFontFamily, ui: monoFontFamily, uiBold: monoFontFamily };

export function useAppearanceCodeSurface(): {
  readonly codeSurface: ResolvedMobileCodeSurface;
  readonly codeWordBreak: boolean;
  readonly monoFontFamily: string;
  readonly nativeSourceStyle: ReturnType<typeof createNativeSourceStyle>;
  readonly nativeReviewDiffStyle: ReturnType<typeof createNativeReviewDiffStyle>;
} {
  const { codeWordBreak } = useAppearancePreferences();
  const { fontScale } = useWindowDimensions();
  const codeSurface = useMemo(() => resolveMobileCodeSurface(fontScale), [fontScale]);
  const nativeSourceStyle = useMemo(
    () => createNativeSourceStyle(codeSurface, fonts),
    [codeSurface],
  );
  const nativeReviewDiffStyle = useMemo(
    () => createNativeReviewDiffStyle(codeSurface, codeWordBreak, fonts),
    [codeSurface, codeWordBreak],
  );

  return {
    codeSurface,
    codeWordBreak,
    monoFontFamily,
    nativeSourceStyle,
    nativeReviewDiffStyle,
  };
}
