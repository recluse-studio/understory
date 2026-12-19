export const READING_FONT_STACK =
  '"Iowan Old Style", Palatino, "Palatino Linotype", Georgia, serif';
export const MONO_FONT_STACK =
  'ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas, monospace';

const retiredClientFontSettings = [
  "fontFamilyCode",
  "fontFamilyComposer",
  "fontFamilySans",
  "fontFamilyTerminal",
  "fontSizeCode",
  "fontSizeInterface",
  "fontSizePrompt",
  "fontSizeTerminal",
  "fontSmoothing",
] as const;

export function retiredClientFontKeys(settings: unknown) {
  return retiredClientFontSettings.filter(
    (key) => typeof settings === "object" && settings !== null && Object.hasOwn(settings, key),
  );
}
