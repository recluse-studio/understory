import { useSyncExternalStore } from "react";
import { APPEARANCE_STORAGE_KEY as STORAGE_KEY } from "@undrstrytools/shared/appearanceBootstrap";
import { APPEARANCE_COLORS, type ThemeAppearance } from "@undrstrytools/shared/themePalettes";
import { applyThemePalette } from "../themePalette";

const listeners = new Set<() => void>();
let appearance: ThemeAppearance = "dark";

function renderAppearance(mode: ThemeAppearance) {
  appearance = mode;
  const root = document.documentElement;
  root.classList.toggle("dark", mode === "dark");
  root.style.colorScheme = mode;
  applyThemePalette(mode);
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta) meta.content = APPEARANCE_COLORS[mode].canvas;
  void window.desktopBridge?.setTheme(mode).catch((error: unknown) => {
    console.error("Could not apply desktop appearance", error);
  });
  for (const listener of listeners) listener();
}

function switchAppearance(mode: ThemeAppearance) {
  if (mode === appearance) return;
  const root = document.documentElement;
  root.classList.add("no-transitions");
  renderAppearance(mode);
  void root.offsetHeight;
  root.classList.remove("no-transitions");
}

export function startAppearance() {
  // index.html has already resolved and persisted the first frame, even before React mounts.
  renderAppearance(document.documentElement.classList.contains("dark") ? "dark" : "light");
  window.addEventListener("storage", (event) => {
    if (event.key !== STORAGE_KEY || event.storageArea !== window.localStorage) return;
    if (event.newValue === "light" || event.newValue === "dark") switchAppearance(event.newValue);
  });
}

export function setAppearanceMode(mode: ThemeAppearance): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, mode);
  } catch (error) {
    console.error("Could not save appearance", error);
    return false;
  }
  switchAppearance(mode);
  return true;
}

export function subscribeRenderedAppearance(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getRenderedAppearance() {
  return appearance;
}

export function useRenderedAppearance() {
  return useSyncExternalStore(
    subscribeRenderedAppearance,
    getRenderedAppearance,
    getRenderedAppearance,
  );
}

export function useTheme() {
  const resolvedTheme = useRenderedAppearance();
  return { resolvedTheme, appearanceMode: resolvedTheme, setAppearanceMode };
}
