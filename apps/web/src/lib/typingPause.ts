const TYPING_PAUSE_IDLE_MS = 1200;

function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
    return !target.readOnly && !target.disabled;
  }
  return target instanceof HTMLElement && target.isContentEditable;
}

/**
 * Woodland Typing-Pause rule: while the user is actively typing in any editable
 * field, mark the document so breathing waiting indicators hold completely still
 * until an idle pause.
 */
export function trackTypingPause(
  doc: Document = document,
  idleMs: number = TYPING_PAUSE_IDLE_MS,
): () => void {
  let timer: ReturnType<typeof setTimeout> | null = null;

  const clear = () => {
    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }
    delete doc.documentElement.dataset.userTyping;
  };

  const markTyping = (event: Event) => {
    if (!isEditableTarget(event.target)) return;
    doc.documentElement.dataset.userTyping = "true";
    if (timer !== null) clearTimeout(timer);
    timer = setTimeout(clear, idleMs);
  };

  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key.length !== 1 && event.key !== "Backspace" && event.key !== "Delete") return;
    markTyping(event);
  };

  doc.addEventListener("input", markTyping, true);
  doc.addEventListener("keydown", handleKeyDown, true);
  doc.addEventListener("focusout", clear, true);

  return () => {
    doc.removeEventListener("input", markTyping, true);
    doc.removeEventListener("keydown", handleKeyDown, true);
    doc.removeEventListener("focusout", clear, true);
    clear();
  };
}
