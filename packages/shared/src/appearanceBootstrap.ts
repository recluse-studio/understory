import { MONO_FONT_STACK, READING_FONT_STACK } from "./typography.ts";
import { APPEARANCE_COLORS } from "./themePalettes.ts";

const { light, dark } = APPEARANCE_COLORS;
export const APPEARANCE_STORAGE_KEY = "undrstrycode:theme-appearance-mode";

// Both the server's temporary startup page and the web client paint before React loads.
// The script is static so the server can authorize only these exact bytes by hash.
export const APPEARANCE_BOOTSTRAP = `(() => {
  const key = "${APPEARANCE_STORAGE_KEY}";
  const mode = (value) => (value === "light" || value === "dark" ? value : null);
  const oldLibraries = ["undrstrycode:themes:v1", "undrstrycode:environment-themes:v1"];
  function previousAppearance() {
    const stored = localStorage.getItem(key);
    if (mode(stored)) return stored;
    const old = localStorage.getItem("undrstrycode:theme");
    if (!old || old === "system") return null;
    const automatic =
      stored === "system" ||
      localStorage.getItem("undrstrycode:theme-follow-system") === "true";
    if (automatic && localStorage.getItem("undrstrycode:theme-halves:v1")) return null;
    if (mode(old)) return automatic ? null : old;
    // A fixed legacy palette without a separate mode used its base appearance.
    if (old === "undrstry-chat-dark") return automatic ? null : "dark";
    if (/^(?:undrstry-chat|(?:undrstry-)?(?:grove|ocean|ember|iris))$/.test(old)) {
      return automatic ? null : "light";
    }
    for (const library of oldLibraries) {
      try {
        const entries = JSON.parse(localStorage.getItem(library) ?? "[]");
        const entry = Array.isArray(entries) && entries.find((item) => item?.id === old);
        if (mode(entry?.appearance)) {
          const other = entry.appearance === "light" ? "dark" : "light";
          return automatic && entry.variants?.[other] ? null : entry.appearance;
        }
      } catch {
        // An unreadable style has no known mode.
      }
    }
    return null;
  }
  let appearance;
  try {
    appearance = previousAppearance();
  } catch (error) {
    console.warn("Could not read appearance", error);
  }
  if (!appearance) {
    try {
      appearance = window.matchMedia("(prefers-color-scheme: light)").matches
        ? "light"
        : "dark";
    } catch {
      appearance = "dark";
    }
  }
  const root = document.documentElement;
  root.classList.toggle("dark", appearance === "dark");
  root.style.colorScheme = appearance;
  document.querySelector('meta[name="theme-color"]').content =
    appearance === "light" ? "${light.canvas}" : "${dark.canvas}";
  try {
    if (localStorage.getItem(key) !== appearance) localStorage.setItem(key, appearance);
    for (const old of [
      "undrstrycode:typography-advanced",
      "undrstrycode:theme",
      "undrstrycode:theme-follow-system",
      "undrstrycode:theme-halves:v1",
      ...oldLibraries,
    ])
      localStorage.removeItem(old);
  } catch (error) {
    console.warn("Could not save appearance", error);
  }
})();`;

export const STANDALONE_APPEARANCE_CSS = `:root {
  color-scheme: light dark;
  --poise-reading: ${READING_FONT_STACK};
  --poise-mono: ${MONO_FONT_STACK};
  --canvas: light-dark(${light.canvas}, ${dark.canvas});
  --surface: light-dark(${light.surface}, ${dark.surface});
  --ink: light-dark(${light.text}, ${dark.text});
  --muted: light-dark(${light.textMuted}, ${dark.textMuted});
  --emphasis: light-dark(${light.accent}, ${dark.accent});
  --border: light-dark(${light.border}, ${dark.border});
}`;
