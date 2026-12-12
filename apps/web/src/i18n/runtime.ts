import { DEFAULT_LOCALE } from "./locales";

export interface I18nSnapshot {
  readonly locale: string;
  readonly formattingLocale: string | undefined;
}

const snapshot: I18nSnapshot = { locale: DEFAULT_LOCALE, formattingLocale: undefined };

export function startI18n(): void {}

export function whenLocaleReady(): Promise<void> {
  return Promise.resolve();
}

export function subscribeI18n(_listener: () => void): () => void {
  return () => {};
}

export function getI18nSnapshot(): I18nSnapshot {
  return snapshot;
}

export function getFormattingLocale(): string | undefined {
  return snapshot.formattingLocale;
}
