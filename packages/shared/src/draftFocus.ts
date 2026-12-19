type Range = { readonly start: number; readonly end: number };

// Only the last active editor can reclaim the keyboard. Never persist this across app launches.
export function createDraftFocus() {
  let pending: { key: string; text: string; range: Range } | undefined;
  return {
    remember(key: string, text: string, range: Range | null) {
      pending = text
        ? { key, text, range: range ?? { start: text.length, end: text.length } }
        : undefined;
    },
    take(key: string, text: string) {
      const saved = pending;
      pending = undefined;
      return saved?.key === key && saved.text === text ? saved.range : undefined;
    },
  };
}
