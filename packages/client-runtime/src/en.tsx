import type { ReactNode } from "react";
import {
  getCurrentMessages,
  getLocale,
  getNativeLocales,
  getTranslationsSnapshot,
  initializeGT,
  isMsg,
  m,
  mFallback,
  msg,
  n,
  onCurrentMessagesChange,
  onLocaleChange,
  ordinal,
  part,
  plural,
  select,
  setLocale,
  type M,
  type Msg,
  type TaggedFormatter,
} from "@undrstrytools/shared/en";

export {
  getCurrentMessages,
  getLocale,
  getNativeLocales,
  getTranslationsSnapshot,
  initializeGT,
  isMsg,
  m,
  mFallback,
  msg,
  n,
  onCurrentMessagesChange,
  onLocaleChange,
  ordinal,
  part,
  plural,
  select,
  setLocale,
  type M,
  type Msg,
  type TaggedFormatter,
};

export function T({
  children,
}: {
  readonly children?: ReactNode;
  readonly context?: string;
  readonly id?: string;
  readonly comment?: string;
  readonly [key: string]: unknown;
}): ReactNode {
  return children ?? null;
}

export function Var({
  children,
}: {
  readonly children?: ReactNode;
  readonly name?: string;
  readonly [key: string]: unknown;
}): ReactNode {
  return children ?? null;
}

export function Plural({
  n: count,
  singular,
  plural: pluralNode,
  zero,
  one,
  other,
  children,
}: {
  readonly n: number;
  readonly singular?: ReactNode;
  readonly plural?: ReactNode;
  readonly zero?: ReactNode;
  readonly one?: ReactNode;
  readonly other?: ReactNode;
  readonly children?: ReactNode;
  readonly [key: string]: unknown;
}): ReactNode {
  if (count === 0 && zero !== undefined) return zero;
  if (count === 1) return one ?? singular ?? children ?? other ?? null;
  return other ?? pluralNode ?? children ?? null;
}

export function Select({
  value,
  other,
  children,
  ...cases
}: {
  readonly value: string;
  readonly other?: ReactNode;
  readonly children?: ReactNode;
  readonly [key: string]: unknown;
}): ReactNode {
  const matched = cases[value];
  if (matched !== undefined) return matched as ReactNode;
  return other ?? children ?? null;
}

export function GTProvider({
  children,
}: {
  readonly children?: ReactNode;
  readonly [key: string]: unknown;
}): ReactNode {
  return children ?? null;
}

export function useGT(): TaggedFormatter {
  return msg;
}

export function useMessages(): M {
  return mFallback;
}

export function useLocale(): string {
  return "en";
}
