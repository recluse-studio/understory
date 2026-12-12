import * as Effect from "effect/Effect";

export { m, onLocaleChange } from "@undrstrytools/shared/en";

/** English-only after D11; retained as a no-op for caller compatibility. */
export const applyLanguage = Effect.fn("desktop.i18n.applyLanguage")(function* (
  _language: string,
) {});
