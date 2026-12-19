import { assert, describe, it } from "@effect/vitest";
import * as Effect from "effect/Effect";
import { vi } from "vite-plus/test";

const { nativeTheme } = vi.hoisted(() => ({
  nativeTheme: { themeSource: "system" as "system" | "light" | "dark" },
}));

vi.mock("electron", () => ({ nativeTheme }));

import * as ElectronTheme from "./ElectronTheme.ts";

describe("desktop appearance", () => {
  it.effect("sets an explicit native appearance", () =>
    Effect.gen(function* () {
      const theme = yield* ElectronTheme.make;
      yield* theme.setSource("light");
      assert.strictEqual(nativeTheme.themeSource, "light");
      yield* theme.setSource("dark");
      assert.strictEqual(nativeTheme.themeSource, "dark");
    }),
  );
});
