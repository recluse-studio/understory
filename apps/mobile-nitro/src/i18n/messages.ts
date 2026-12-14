export {
  m,
  useLocale,
  useMessages,
  type M as MessageResolver,
} from "@undrstrytools/client-runtime/en";

// English UI copy still uses the device's regional conventions for dates and numbers.
let formattingLocale: string | undefined;
export function currentFormattingLocale(): string {
  return (formattingLocale ??= Intl.DateTimeFormat().resolvedOptions().locale);
}

export const useFormattingLocale = currentFormattingLocale;
