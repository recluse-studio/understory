export const MOBILE_TYPOGRAPHY = {
  micro: { fontSize: 12, lineHeight: 16 },
  caption: { fontSize: 12, lineHeight: 16 },
  label: { fontSize: 13, lineHeight: 17 },
  footnote: { fontSize: 14, lineHeight: 19 },
  body: { fontSize: 16, lineHeight: 23 },
  headline: { fontSize: 18, lineHeight: 23 },
  title: { fontSize: 21, lineHeight: 28 },
  largeTitle: { fontSize: 26, lineHeight: 32 },
  display: { fontSize: 30, lineHeight: 36 },
} as const;

export const MOBILE_CODE_SURFACE = {
  rowHeight: 22,
  gutterWidth: 46,
  codePadding: 7,
  textVerticalInset: 2,
  fontSize: MOBILE_TYPOGRAPHY.footnote.fontSize,
  lineNumberFontSize: MOBILE_TYPOGRAPHY.micro.fontSize,
} as const;

/** Class names share the same sizes as native text roles. */
export const MOBILE_TEXT_CLASSES = {
  micro: "text-3xs",
  caption: "text-2xs",
  label: "text-xs",
  footnote: "text-sm",
  body: "text-base",
  headline: "text-lg",
  title: "text-xl",
  largeTitle: "text-2xl",
  display: "text-3xl",
} as const satisfies Record<keyof typeof MOBILE_TYPOGRAPHY, string>;

export interface ScaledTextRole {
  readonly fontSize: number;
  readonly lineHeight: number;
}

export interface ResolvedMobileCodeSurface {
  readonly fontSize: number;
  readonly lineNumberFontSize: number;
  readonly rowHeight: number;
  readonly gutterWidth: number;
  readonly codePadding: number;
  readonly textVerticalInset: number;
}

export const nativeMarkdownTypography = {
  ...MOBILE_TYPOGRAPHY.body,
  headingFontSizes: [21, 19, 17, 16, 16, 16],
} as const;

// Both native diff canvases draw in points/dp rather than auto-scaling text units.
export function resolveMobileCodeSurface(fontScale: number): ResolvedMobileCodeSurface {
  return {
    ...MOBILE_CODE_SURFACE,
    fontSize: MOBILE_CODE_SURFACE.fontSize * fontScale,
    lineNumberFontSize: MOBILE_CODE_SURFACE.lineNumberFontSize * fontScale,
    rowHeight: Math.ceil(MOBILE_CODE_SURFACE.rowHeight * fontScale),
    gutterWidth: Math.ceil(MOBILE_CODE_SURFACE.gutterWidth * fontScale),
  };
}

// React Native text applies the system text size itself, but the iOS composer sets a fixed
// UIFont, so it needs pre-scaled metrics. Android's editor already sizes text in sp.
export function resolveComposerTextRole(role: ScaledTextRole, fontScale: number, os: string) {
  if (os !== "ios") return role;
  return { fontSize: role.fontSize * fontScale, lineHeight: role.lineHeight * fontScale };
}
