export type Msg = string | ((values?: Readonly<Record<string, unknown>>) => string);

export function isMsg(value: unknown): value is Msg {
  return typeof value === "string" || typeof value === "function";
}

export type M = (message: Msg, values?: Readonly<Record<string, unknown>>) => string;

type TemplateArgs = readonly [TemplateStringsArray, ...ReadonlyArray<unknown>];

function formatValue(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "object" && !Array.isArray(value)) {
    const entries = Object.values(value as Record<string, unknown>);
    if (entries.length === 1) {
      return formatValue(entries[0]);
    }
  }
  return String(value);
}

function formatTemplate(strings: TemplateStringsArray, exprs: ReadonlyArray<unknown>): string {
  let out = strings[0] ?? "";
  for (let i = 0; i < exprs.length; i++) {
    out += formatValue(exprs[i]) + (strings[i + 1] ?? "");
  }
  return out;
}

function substituteValues(template: string, values?: Readonly<Record<string, unknown>>): string {
  if (!values) return template;
  return template.replace(/\{([^{}]+)\}/g, (match, key: string) => {
    const trimmed = key.trim();
    if (Object.prototype.hasOwnProperty.call(values, trimmed)) {
      return formatValue(values[trimmed]);
    }
    return match;
  });
}

function isTemplateStringsArray(value: unknown): value is TemplateStringsArray {
  return Array.isArray(value) && "raw" in value;
}

export interface TaggedFormatter {
  (strings: TemplateStringsArray, ...exprs: ReadonlyArray<unknown>): string;
  (text: string, options?: Readonly<Record<string, unknown>>): string;
  (options: Readonly<Record<string, unknown>>): TaggedFormatter;
}

function makeFormatter(): TaggedFormatter {
  const fn = (...args: ReadonlyArray<unknown>): string | TaggedFormatter => {
    const first = args[0];
    if (isTemplateStringsArray(first)) {
      return formatTemplate(first, args.slice(1));
    }
    if (typeof first === "string") {
      const options = args[1] as Readonly<Record<string, unknown>> | undefined;
      return options && typeof options === "object" && "variables" in options
        ? substituteValues(first, options.variables as Readonly<Record<string, unknown>>)
        : first;
    }
    return fn as TaggedFormatter;
  };
  return fn as TaggedFormatter;
}

export const msg: TaggedFormatter = makeFormatter();
export const part: TaggedFormatter = makeFormatter();

export const mFallback: M = (message, values) => {
  if (typeof message === "function") return message(values);
  return substituteValues(message, values);
};

export const m: M = mFallback;

function extractFirstValue(input: unknown): unknown {
  if (input !== null && typeof input === "object" && !Array.isArray(input)) {
    const values = Object.values(input as Record<string, unknown>);
    if (values.length > 0) return values[0];
  }
  return input;
}

export function plural(
  countInput: number | Readonly<Record<string, number>>,
  forms: Readonly<{
    readonly zero?: string;
    readonly one?: string;
    readonly two?: string;
    readonly few?: string;
    readonly many?: string;
    readonly other: string;
    readonly [key: string]: string | undefined;
  }>,
): string {
  const count = Number(extractFirstValue(countInput));
  const exact = forms[`=${count}`];
  if (exact !== undefined) return exact;
  if (count === 0 && forms.zero !== undefined) return forms.zero;
  if (count === 1 && forms.one !== undefined) return forms.one;
  if (count === 2 && forms.two !== undefined) return forms.two;
  return forms.other;
}

export function ordinal(
  countInput: number | Readonly<Record<string, number>>,
  forms: Readonly<{
    readonly one?: string;
    readonly two?: string;
    readonly few?: string;
    readonly other: string;
  }>,
): string {
  const value = Math.abs(Math.trunc(Number(extractFirstValue(countInput))));
  const mod100 = value % 100;
  if (mod100 >= 11 && mod100 <= 13) return forms.other;
  const mod10 = value % 10;
  if (mod10 === 1 && forms.one !== undefined) return forms.one;
  if (mod10 === 2 && forms.two !== undefined) return forms.two;
  if (mod10 === 3 && forms.few !== undefined) return forms.few;
  return forms.other;
}

export function select<K extends string = string>(
  valueInput: K | Readonly<Record<string, K>>,
  forms: Readonly<Partial<Record<K, string>> & { readonly other: string }>,
): string {
  const key = String(extractFirstValue(valueInput)) as K;
  return forms[key] ?? forms.other;
}

export function n(
  valueInput: number | Readonly<Record<string, number>>,
  options?: Intl.NumberFormatOptions,
): string {
  const value = Number(extractFirstValue(valueInput));
  return new Intl.NumberFormat("en", options).format(value);
}

export function getLocale(): string {
  return "en";
}

export function getCurrentMessages(): M {
  return mFallback;
}

export function onLocaleChange(_listener: (locale: string) => void): () => void {
  return () => {};
}

export function onCurrentMessagesChange(_listener: (messages: M) => void): () => void {
  return () => {};
}

export async function initializeGT(_options?: unknown): Promise<void> {}

export async function setLocale(_locale: string): Promise<void> {}

export function getTranslationsSnapshot(): Readonly<Record<string, unknown>> {
  return {};
}

export function getNativeLocales(): ReadonlyArray<string> {
  return ["en"];
}

export type { TemplateArgs };
