import type { ReactNode } from "react";

export function I18nProvider({ children }: { readonly children: ReactNode }) {
  return children;
}

export function getActiveLocale(): string {
  return "en";
}
