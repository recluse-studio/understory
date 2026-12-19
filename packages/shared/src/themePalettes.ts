export type ThemeAppearance = "light" | "dark";

export const THEME_COLOR_ROLES = [
  "canvas",
  "chrome",
  "toolbar",
  "toolbarForeground",
  "toolbarBorder",
  "toolbarControl",
  "toolbarControlForeground",
  "toolbarControlHover",
  "surface",
  "surfaceRaised",
  "surfaceOverlay",
  "text",
  "textMuted",
  "border",
  "input",
  "focus",
  "accent",
  "accentForeground",
  "secondary",
  "secondaryForeground",
  "muted",
  "mutedForeground",
  "placeholder",
  "secondaryLabel",
  "iconMuted",
  "error",
  "errorForeground",
  "errorSurface",
  "warning",
  "warningForeground",
  "warningSurface",
  "update",
  "updateForeground",
  "updateSurface",
  "accentSurface",
  "accentSurfaceForeground",
  "messageSurface",
  "messageForeground",
  "messageAction",
  "messageActionForeground",
  "messageActionHover",
  "codeBackground",
  "codeForeground",
  "searchMatchBackground",
  "searchMatchForeground",
  "searchMatchActiveBackground",
  "searchMatchActiveForeground",
  "sidebar",
  "sidebarForeground",
  "sidebarMutedForeground",
  "sidebarControlSurface",
  "sidebarRowHover",
  "sidebarRowActive",
  "sidebarRowSelected",
  "sidebarBorder",
  "terminalBackground",
  "terminalForeground",
  "terminalCursor",
  "terminalSelection",
  "terminalScrollbar",
  "terminalScrollbarHover",
] as const;

export type ThemeColorRole = (typeof THEME_COLOR_ROLES)[number];
export type ThemeColors = Readonly<Record<ThemeColorRole, string>>;
/** Code colors by Highlights token type, such as `keyword`; `foreground` is unscoped code. */
export type ThemeSyntax = Readonly<
  Record<
    string,
    Readonly<{ color?: string; font_style?: "italic" | "normal"; font_weight?: 400 | 700 }>
  >
>;
// Understory code (design book): ink text, bone keywords, moss strings, lilac numbers, dim italic
// comments. Tokens not listed fall back to the ink foreground.
export const UNDERSTORY_DARK_SYNTAX: ThemeSyntax = {
  foreground: { color: "#c9c7c1" },
  keyword: { color: "#ecebe6" },
  boolean: { color: "#ecebe6" },
  tag: { color: "#ecebe6" },
  "markup.heading": { color: "#ecebe6", font_weight: 700 },
  string: { color: "#7fb58a" },
  "string.escape": { color: "#7fb58a" },
  "string.regex": { color: "#7fb58a" },
  number: { color: "#b5a3e0" },
  constant: { color: "#b5a3e0" },
  comment: { color: "#9a9893", font_style: "italic" },
  "comment.doc": { color: "#9a9893", font_style: "italic" },
  punctuation: { color: "#9a9893" },
  operator: { color: "#9a9893" },
  "diff.plus": { color: "#7fb58a" },
  "diff.minus": { color: "#c8553d" },
};

// Opaque sRGB blends of the emphasis colour over the ground. Native bars, terminals and
// web surfaces must agree even when a parent paints a different background.
function colors(mode: ThemeAppearance): ThemeColors {
  const dark = mode === "dark";
  const ground = dark ? "#0b0b0e" : "#ecebe6";
  const ink = dark ? "#c9c7c1" : "#26262d";
  const emphasis = dark ? "#ecebe6" : "#0b0b0e";
  // Reading ink at 84% on the first wash stays legible on selected and pressed rows.
  const secondary = dark ? "#acaba6" : "#444449";
  const wash = dark ? "#151518" : "#e2e1dc";
  const lift = dark ? "#1f1f21" : "#d8d7d3";
  const hint = dark ? "#343335" : "#c4c3bf";
  const press = dark ? "#3f3f40" : "#b8b7b4";

  return {
    canvas: ground,
    chrome: ground,
    toolbar: ground,
    toolbarForeground: ink,
    toolbarBorder: hint,
    toolbarControl: wash,
    toolbarControlForeground: ink,
    toolbarControlHover: lift,
    surface: wash,
    surfaceRaised: lift,
    surfaceOverlay: dark ? "#1d1d23" : "#deddd8",
    text: ink,
    textMuted: secondary,
    border: hint,
    input: press,
    focus: emphasis,
    accent: emphasis,
    accentForeground: ground,
    secondary: lift,
    secondaryForeground: ink,
    muted: wash,
    mutedForeground: secondary,
    placeholder: secondary,
    secondaryLabel: secondary,
    iconMuted: secondary,
    error: emphasis,
    errorForeground: ink,
    errorSurface: lift,
    warning: emphasis,
    warningForeground: ink,
    warningSurface: lift,
    update: emphasis,
    updateForeground: ink,
    updateSurface: lift,
    accentSurface: lift,
    accentSurfaceForeground: emphasis,
    messageSurface: wash,
    messageForeground: ink,
    messageAction: emphasis,
    messageActionForeground: ground,
    messageActionHover: dark ? "#c9c7c1" : "#26262d",
    codeBackground: dark ? "#111115" : "#e2e1dc",
    codeForeground: ink,
    searchMatchBackground: hint,
    searchMatchForeground: emphasis,
    searchMatchActiveBackground: emphasis,
    searchMatchActiveForeground: ground,
    sidebar: ground,
    sidebarForeground: ink,
    sidebarMutedForeground: secondary,
    sidebarControlSurface: wash,
    sidebarRowHover: wash,
    sidebarRowActive: lift,
    sidebarRowSelected: hint,
    sidebarBorder: hint,
    terminalBackground: ground,
    terminalForeground: ink,
    terminalCursor: emphasis,
    terminalSelection: press,
    terminalScrollbar: hint,
    terminalScrollbarHover: secondary,
  };
}

export const UNDRSTRY_CODE_LIGHT_THEME_COLORS = colors("light");
export const UNDRSTRY_CODE_DARK_THEME_COLORS = colors("dark");

export const APPEARANCE_COLORS = {
  light: UNDRSTRY_CODE_LIGHT_THEME_COLORS,
  dark: UNDRSTRY_CODE_DARK_THEME_COLORS,
};
