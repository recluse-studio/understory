import { useAtomValue } from "@effect/atom-react";
import { ProjectIconColor } from "@undrstrytools/contracts";
import {
  flattenThemeColor,
  getMobileThemeVariables,
  isDarkThemeColor,
  type MobileThemeAppearance,
  type MobileThemeVariables,
  themeColorWithAlpha,
  themeColorWithContrast,
} from "@undrstrytools/shared/mobileTheme";
import { preferencesAtom } from "../state/preferences.ts";

// Not theme variables in apps/mobile either: its adaptive Tailwind pairs (600 light, 400 dark),
// the composer shadow, and GitHub's syntax palette from EnrichedMarkdownText.
const FIXED = {
  light: {
    composerShadow: "rgba(0, 0, 0, 0.15)",
    done: "#007a55",
    working: "#0084d1",
    warning: "#bb4d00",
    online: "#009966",
    merged: "#7f22fe",
    input: "#4f39f6",
    request: "#c800de",
    draft: "#bb4d00",
    closed: "#ec003f",
    syntax: {
      keyword: "#cf222e",
      string: "#0a3069",
      number: "#0550ae",
      constant: "#0550ae",
      comment: "#6e7781",
      function: "#8250df",
      type: "#953800",
      property: "#0550ae",
      tag: "#116329",
      attribute: "#0550ae",
    },
  },
  dark: {
    composerShadow: "rgba(0, 0, 0, 0.35)",
    done: "#5ee9b5",
    working: "#00bcff",
    warning: "#ffb86a",
    online: "#00d492",
    merged: "#a684ff",
    input: "#a3b3ff",
    request: "#f4a8ff",
    draft: "#ffd230",
    closed: "#ff637e",
    syntax: {
      keyword: "#ff7b72",
      string: "#a5d6ff",
      number: "#79c0ff",
      constant: "#79c0ff",
      comment: "#8b949e",
      function: "#d2a8ff",
      type: "#ffa657",
      property: "#79c0ff",
      tag: "#7ee787",
      attribute: "#79c0ff",
    },
  },
} as const;

function buildTheme(appearance: MobileThemeAppearance) {
  const v = getMobileThemeVariables(appearance);
  return {
    /** Every theme variable, for roles with no name here (the markdown palette). */
    variables: v,
    appearance,
    header: flattenThemeColor(v["--color-header"], v["--color-screen"]),
    headerForeground: v["--color-header-foreground"],
    composerSurface: v["--color-composer-surface"],
    composerBorder: v["--color-composer-border"],
    screen: v["--color-screen"],
    drawer: v["--color-drawer"],
    drawerForeground: v["--color-drawer-foreground"],
    drawerForegroundMuted: v["--color-drawer-foreground-muted"],
    drawerBorder: v["--color-drawer-border"],
    threadSelected: v["--color-thread-selected"],
    threadSelectedForeground: v["--color-thread-selected-foreground"],
    threadSelectedForegroundMuted: v["--color-thread-selected-foreground-muted"],
    screenClear: themeColorWithAlpha(v["--color-screen"], 0),
    sheet: v["--color-sheet"],
    card: v["--color-card"],
    groupedCard: v["--color-grouped-card"],
    foreground: v["--color-foreground"],
    secondary: v["--color-foreground-secondary"],
    tertiary: v["--color-foreground-tertiary"],
    muted: v["--color-foreground-muted"],
    border: v["--color-border"],
    borderSubtle: v["--color-border-subtle"],
    secondaryFill: v["--color-secondary"],
    secondaryFillForeground: v["--color-secondary-foreground"],
    separator: v["--color-separator"],
    subtle: v["--color-subtle"],
    warningBackground: v["--color-warning"],
    warningBorder: v["--color-warning-border"],
    warningForeground: v["--color-warning-foreground"],
    danger: v["--color-danger-foreground"],
    dangerBackground: v["--color-danger"],
    dangerBorder: v["--color-danger-border"],
    primary: v["--color-primary"],
    switchActiveTrack: v["--color-switch-active-track"],
    primaryForeground: v["--color-primary-foreground"],
    prominentAction: v["--color-prominent-action"],
    prominentActionForeground: v["--color-prominent-action-foreground"],
    userBubble: v["--color-user-bubble"],
    userBubbleForeground: v["--color-user-bubble-foreground"],
    codeBackground: v["--color-md-code-bg"],
    placeholder: v["--color-placeholder"],
    icon: v["--color-icon"],
    iconMuted: v["--color-icon-muted"],
    chevron: v["--color-chevron"],
    inputBorder: v["--color-input-border"],
    glassFallback: v["--color-glass-fallback"],
    glassSurface: v["--color-glass-surface"],
    cardAlt: v["--color-card-alt"],
    subtleStrong: v["--color-subtle-strong"],
    splitSelection: v["--color-thread-selected"],
    composerSendDisabled: v["--color-wash-lift"],
    iconSubtle: v["--color-icon-subtle"],
    inputBackground: v["--color-input"],
    primaryText: v["--color-primary-text"],
    secondaryButton: v["--color-secondary"],
    secondaryButtonForeground: v["--color-secondary-foreground"],
    ...FIXED[appearance],
  };
}

export type Theme = ReturnType<typeof buildTheme>;

const themes = { light: buildTheme("light"), dark: buildTheme("dark") };

export function themeFor(appearance: MobileThemeAppearance): Theme {
  return themes[appearance];
}

export function useTheme(): Theme {
  return themeFor(useAtomValue(preferencesAtom, (preferences) => preferences.theme));
}

// apps/mobile's project monogram colors: Tailwind 500, on a 15% tint of itself.
const PROJECT_ICON_COLORS: Record<ProjectIconColor, string> = {
  gray: "#6b7280",
  red: "#ef4444",
  orange: "#f97316",
  amber: "#f59e0b",
  yellow: "#eab308",
  lime: "#84cc16",
  green: "#22c55e",
  emerald: "#10b981",
  teal: "#14b8a6",
  cyan: "#06b6d4",
  sky: "#0ea5e9",
  blue: "#3b82f6",
  indigo: "#6366f1",
  violet: "#8b5cf6",
  purple: "#a855f7",
  fuchsia: "#d946ef",
  pink: "#ec4899",
  rose: "#f43f5e",
};

/** apps/mobile's projectMonogramColor: a stable hue from the project's name. */
function projectMonogramColor(title: string): ProjectIconColor {
  // Same mapping as en-US, but Hermes on Android routes the locale-aware call through Java (~5 ms each).
  const seed = title.normalize("NFKC").trim().toLowerCase() || "project";
  let index = 0;
  for (const glyph of seed) {
    index = (index * 31 + (glyph.codePointAt(0) ?? 0)) % ProjectIconColor.literals.length;
  }
  return ProjectIconColor.literals[index] ?? "blue";
}

export function projectChipColors(
  title: string,
  color?: ProjectIconColor,
): { background: string; foreground: string } {
  const foreground = PROJECT_ICON_COLORS[color ?? projectMonogramColor(title)];
  return { background: `${foreground}26`, foreground };
}

function floatingNavigationContainerColor(colors: MobileThemeVariables): string {
  const screen = colors["--color-screen"];
  const fill = flattenThemeColor(colors["--color-secondary"], screen);
  if (!isDarkThemeColor(screen)) return fill;
  return themeColorWithContrast(
    fill,
    [screen, flattenThemeColor(colors["--color-grouped-card"], screen)],
    1.25,
  );
}

function androidNavColors(colors: MobileThemeVariables, rail: boolean, floating: boolean) {
  const screen = colors["--color-screen"];
  const header = flattenThemeColor(colors["--color-header"], screen);
  const containerColor = rail
    ? header
    : floating
      ? floatingNavigationContainerColor(colors)
      : flattenThemeColor(themeColorWithAlpha(colors["--color-header-foreground"], 0.05), header);
  const indicatorColor = themeColorWithContrast(
    floating && isDarkThemeColor(screen)
      ? containerColor
      : flattenThemeColor(colors["--color-secondary"], containerColor),
    containerColor,
    1.5,
  );
  return {
    containerColor,
    indicatorColor,
    selectedColor: themeColorWithContrast(
      flattenThemeColor(colors["--color-secondary-foreground"], indicatorColor),
      [indicatorColor, containerColor],
    ),
    unselectedColor: floating
      ? themeColorWithContrast(
          flattenThemeColor(colors["--color-secondary-foreground"], containerColor),
          containerColor,
        )
      : flattenThemeColor(colors["--color-header-foreground"], containerColor),
  };
}

/** Encodes Android native chrome & navigation colors matching apps/mobile's exact contrast math. */
export function buildAndroidChromeConfigJson(input: {
  readonly theme: Theme;
  readonly style: "one-ui" | "material";
  readonly hasConnections: boolean;
  readonly chatsTabIndex: number;
}): string {
  const { theme, style, hasConnections, chatsTabIndex } = input;
  const v = theme.variables;
  const screen = v["--color-screen"];
  const headerBg = flattenThemeColor(v["--color-header"], screen);
  const headerFg = flattenThemeColor(v["--color-header-foreground"], headerBg);
  const headerMuted = flattenThemeColor(v["--color-foreground-muted"], headerBg);
  const subtleBg = flattenThemeColor(v["--color-subtle"], headerBg);
  const borderColor = flattenThemeColor(v["--color-border"], headerBg);
  const floating = androidNavColors(v, false, true);
  const docked = androidNavColors(v, false, false);
  const rail = androidNavColors(v, true, false);
  return JSON.stringify({
    style,
    dark: theme.appearance === "dark",
    headerBg,
    headerFg,
    headerMuted,
    screenBg: screen,
    subtleBg,
    borderColor,
    floatingContainer: floating.containerColor,
    floatingIndicator: floating.indicatorColor,
    floatingSelected: floating.selectedColor,
    floatingUnselected: floating.unselectedColor,
    dockedContainer: docked.containerColor,
    dockedIndicator: docked.indicatorColor,
    dockedSelected: docked.selectedColor,
    dockedUnselected: docked.unselectedColor,
    railContainer: rail.containerColor,
    railIndicator: rail.indicatorColor,
    railSelected: rail.selectedColor,
    railUnselected: rail.unselectedColor,
    actionBg: v["--color-primary"],
    actionFg: v["--color-primary-foreground"],
    inputText: flattenThemeColor(v["--color-foreground"], screen),
    inputPlaceholder: flattenThemeColor(v["--color-placeholder"], screen),
    inputCursor: flattenThemeColor(v["--color-focus"], screen),
    searchCursor: flattenThemeColor(v["--color-primary-text"], screen),
    hasConnections,
    chatsTabIndex,
  });
}
