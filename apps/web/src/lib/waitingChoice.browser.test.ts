import { describe, expect, it, vi } from "vite-plus/test";

import { DIALOG_POPUP_CLASS } from "../components/ui/dialog-styles";
import { applyThemePalette } from "../themePalette";
import { fakeTimers } from "../../test/render";
import "../index.css";
import { waitingChoices } from "@undrstrytools/client-runtime/state/waiting-choice";
import { trackWaitingChoices } from "./waitingChoice";

describe("waiting choices", () => {
  it("counts quiet from the latest contact, including shortcuts and edits", () => {
    using _timers = fakeTimers();
    const stop = trackWaitingChoices();
    const highlight = vi.fn();
    const unregister = waitingChoices.register({
      requestId: "editing",
      createdAt: "2026-01-01T00:00:00Z",
      visible: () => true,
      highlight,
    });
    using _cleanup = {
      [Symbol.dispose]: () => {
        unregister();
        stop();
      },
    };

    vi.advanceTimersByTime(1200);
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "k", metaKey: true }));
    vi.advanceTimersByTime(1999);
    expect(highlight).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches || !document.hasFocus()) {
      expect(highlight).not.toHaveBeenCalled();
      return;
    }
    expect(highlight).toHaveBeenLastCalledWith(0);
    document.dispatchEvent(new Event("input"));
    expect(highlight).toHaveBeenLastCalledWith(null);
  });
});

describe("Understory Poise surfaces", () => {
  it("uses a borderless sheet, reserves the halo for the waiting owner and keeps offline labels legible", () => {
    const previousStyle = document.documentElement.style.cssText;
    document.documentElement.classList.add("dark");
    applyThemePalette("dark");

    const dialog = document.createElement("div");
    dialog.className = DIALOG_POPUP_CLASS;
    const waiting = document.createElement("div");
    waiting.dataset.calmWaiting = "card";
    const offline = document.createElement("div");
    offline.dataset.environmentReachable = "false";
    document.body.append(dialog, waiting, offline);
    using _cleanup = {
      [Symbol.dispose]: () => {
        dialog.remove();
        waiting.remove();
        offline.remove();
        document.documentElement.style.cssText = previousStyle;
        document.documentElement.classList.remove("dark");
      },
    };

    const rootStyle = getComputedStyle(document.documentElement);
    expect(rootStyle.getPropertyValue("--wash-lift").trim()).not.toBe("");
    expect(rootStyle.getPropertyValue("--wash-hint").trim()).not.toBe("");

    const dialogStyle = getComputedStyle(dialog);
    expect(dialogStyle.borderTopLeftRadius).toBe("20px");
    expect(dialogStyle.borderTopColor).toBe("rgba(0, 0, 0, 0)");

    const waitingStyle = getComputedStyle(waiting);
    expect(waitingStyle.boxShadow).not.toBe("none");

    const highlight = () => waiting.getAnimations({ subtree: true })[0];
    expect(highlight()).toBeUndefined();
    waiting.dataset.waitingOwner = "true";
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      expect(highlight()).toBeUndefined();
    } else {
      expect(highlight()?.playState).toBe("running");
      delete waiting.dataset.waitingOwner;
      expect(highlight()).toBeUndefined();
    }

    const offlineStyle = getComputedStyle(offline);
    expect(offlineStyle.opacity).toBe("1");
    expect(offlineStyle.filter).toContain("grayscale(1)");
  });
});
