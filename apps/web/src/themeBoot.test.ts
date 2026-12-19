import { expect, it, vi } from "vite-plus/test";
import {
  APPEARANCE_BOOTSTRAP as script,
  APPEARANCE_STORAGE_KEY as key,
} from "@undrstrytools/shared/appearanceBootstrap";
import { APPEARANCE_COLORS } from "@undrstrytools/shared/themePalettes";

const boot = new Function("document", "window", "localStorage", script);

it("preserves the first appearance across restarts without loading saved styles", () => {
  const data = new Map([
    [key, "system"],
    ["undrstrycode:theme", "old"],
    [
      "undrstrycode:themes:v1",
      JSON.stringify([{ id: "old", appearance: "dark", css: "body { color: red }" }]),
    ],
    ["undrstrycode:theme-halves:v1", JSON.stringify({ light: "old", dark: "other" })],
  ]);
  const storage = {
    getItem: (k: string) => data.get(k),
    setItem: (k: string, value: string) => data.set(k, value),
    removeItem: (k: string) => data.delete(k),
  };
  const matchMedia = vi.fn(() => ({ matches: true }));
  const meta = { content: "" };
  const documentElement = { classList: { toggle: vi.fn() }, style: {} };
  const load = () => boot({ documentElement, querySelector: () => meta }, { matchMedia }, storage);
  load();
  matchMedia.mockReturnValue({ matches: false });
  load();
  expect(matchMedia).toHaveBeenCalledTimes(1);
  expect(documentElement.classList.toggle).toHaveBeenLastCalledWith("dark", false);
  expect(documentElement.style).toEqual({ colorScheme: "light" });
  expect(meta.content).toBe(APPEARANCE_COLORS.light.canvas);
  expect(data).toEqual(new Map([[key, "light"]]));
});
