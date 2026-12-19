import { waitingChoices } from "@undrstrytools/client-runtime/state/waiting-choice";

const recordings = new Set<object>();

export function setRecordingActive(owner: object, active: boolean) {
  if (active) recordings.add(owner);
  else recordings.delete(owner);
  waitingChoices.pause(recordings, recordings.size > 0);
}

export function isRecordingActive() {
  return recordings.size > 0;
}

const visible = new WeakSet<Element>();
let observer: IntersectionObserver | undefined;

export function createWaitingChoiceRef(requestId: string, createdAt: string) {
  return (node: HTMLElement | null) => {
    if (!node) return;
    observer ??= new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting && entry.intersectionRect.width && entry.intersectionRect.height)
          visible.add(entry.target);
        else visible.delete(entry.target);
      }
      waitingChoices.interrupt();
    });
    observer.observe(node);
    const unregister = waitingChoices.register({
      requestId,
      createdAt,
      visible: () =>
        visible.has(node) &&
        !node.closest('[inert], [aria-hidden="true"], [hidden]') &&
        node.checkVisibility({ opacityProperty: true, visibilityProperty: true }),
      highlight: (elapsedMs) => {
        if (elapsedMs === null) {
          delete node.dataset.waitingOwner;
          node.style.removeProperty("--waiting-delay");
        } else {
          node.style.setProperty("--waiting-delay", `-${elapsedMs}ms`);
          node.dataset.waitingOwner = "true";
        }
      },
    });
    return () => {
      observer?.unobserve(node);
      visible.delete(node);
      unregister();
    };
  };
}

export function trackWaitingChoices(doc: Document = document) {
  const win = doc.defaultView!;
  const motion = win.matchMedia("(prefers-reduced-motion: reduce)");
  const controller = new AbortController();
  const options = { capture: true, passive: true, signal: controller.signal };
  const preference = () => waitingChoices.pause(motion, motion.matches);
  const focus = () => waitingChoices.pause(win, !doc.hasFocus());
  const held = new Set<number>();
  function releasePointers() {
    held.clear();
    waitingChoices.pause(held, false);
  }
  const visibility = () => {
    waitingChoices.pause(doc, doc.hidden);
    if (doc.hidden) releasePointers();
  };
  const release = (e: PointerEvent) => {
    held.delete(e.pointerId);
    if (!held.size) waitingChoices.pause(held, false);
  };
  doc.addEventListener(
    "pointerdown",
    (e) => {
      held.add(e.pointerId);
      waitingChoices.pause(held, true);
    },
    options,
  );
  doc.addEventListener("pointerup", release, options);
  doc.addEventListener("pointercancel", release, options);
  for (const event of ["keydown", "input", "compositionupdate", "click", "wheel", "scroll"]) {
    doc.addEventListener(event, waitingChoices.interrupt, options);
  }
  doc.addEventListener("visibilitychange", visibility, options);
  motion.addEventListener("change", preference, options);
  win.addEventListener(
    "blur",
    () => {
      waitingChoices.pause(win, true);
      releasePointers();
    },
    { signal: controller.signal },
  );
  win.addEventListener("focus", focus, { signal: controller.signal });
  visibility();
  preference();
  focus();
  return () => {
    controller.abort();
    for (const reason of [motion, held, doc, win]) waitingChoices.pause(reason, false);
  };
}
