import { describe, expect, it, vi } from "vite-plus/test";
import { UNDERSTORY_WASH } from "@undrstrytools/shared/understoryMobile";

import { fakeTimers } from "../../test/render";
import "../index.css";
import { trackTypingPause } from "./typingPause";

describe("trackTypingPause", () => {
  it("sets data-user-typing while editing and clears it after the idle window", () => {
    using _timers = fakeTimers();
    const stop = trackTypingPause(document, 1200);
    const input = document.createElement("textarea");
    document.body.append(input);
    using _cleanup = {
      [Symbol.dispose]: () => {
        stop();
        input.remove();
        delete document.documentElement.dataset.userTyping;
      },
    };

    input.focus();
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "a", bubbles: true }));
    expect(document.documentElement.dataset.userTyping).toBe("true");

    vi.advanceTimersByTime(900);
    expect(document.documentElement.dataset.userTyping).toBe("true");

    input.dispatchEvent(new Event("input", { bubbles: true }));
    vi.advanceTimersByTime(900);
    expect(document.documentElement.dataset.userTyping).toBe("true");

    vi.advanceTimersByTime(300);
    expect(document.documentElement.dataset.userTyping).toBeUndefined();
  });

  it("ignores non-editable targets and modifier shortcuts, and clears on blur", () => {
    using _timers = fakeTimers();
    const stop = trackTypingPause(document, 1200);
    const button = document.createElement("button");
    const input = document.createElement("input");
    document.body.append(button, input);
    using _cleanup = {
      [Symbol.dispose]: () => {
        stop();
        button.remove();
        input.remove();
        delete document.documentElement.dataset.userTyping;
      },
    };

    button.dispatchEvent(new KeyboardEvent("keydown", { key: "a", bubbles: true }));
    expect(document.documentElement.dataset.userTyping).toBeUndefined();

    input.dispatchEvent(new KeyboardEvent("keydown", { key: "k", metaKey: true, bubbles: true }));
    expect(document.documentElement.dataset.userTyping).toBeUndefined();

    input.dispatchEvent(new KeyboardEvent("keydown", { key: "x", bubbles: true }));
    expect(document.documentElement.dataset.userTyping).toBe("true");

    input.dispatchEvent(new FocusEvent("focusout", { bubbles: true }));
    expect(document.documentElement.dataset.userTyping).toBeUndefined();
  });
});

describe("Understory Woodland theme rules", () => {
  it("applies bone-wash tokens, 28px borderless dialog boxes, waiting halo, typing pause, and out-of-reach dimming", () => {
    document.documentElement.classList.add("dark");
    document.documentElement.dataset.themeId = "understory";

    const dialog = document.createElement("div");
    dialog.className = "dialog-glass";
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
        delete document.documentElement.dataset.userTyping;
        delete document.documentElement.dataset.themeId;
        document.documentElement.classList.remove("dark");
      },
    };

    expect(UNDERSTORY_WASH.hover).toBe("rgba(236, 235, 230, 0.07)");
    expect(UNDERSTORY_WASH.waiting).toBe("rgba(236, 235, 230, 0.14)");

    const rootStyle = getComputedStyle(document.documentElement);
    expect(rootStyle.getPropertyValue("--wash-06").trim()).not.toBe("");
    expect(rootStyle.getPropertyValue("--wash-14").trim()).not.toBe("");

    const dialogStyle = getComputedStyle(dialog);
    expect(dialogStyle.borderTopLeftRadius).toBe("28px");
    expect(dialogStyle.borderTopColor).toBe("rgba(0, 0, 0, 0)");

    const waitingStyle = getComputedStyle(waiting);
    expect(waitingStyle.boxShadow).not.toBe("none");

    const highlight = () => waiting.getAnimations({ subtree: true })[0];
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      expect(highlight()).toBeUndefined();
    } else {
      expect(highlight()?.playState).toBe("running");
      document.documentElement.dataset.userTyping = "true";
      expect(highlight()?.playState).toBe("paused");
    }

    const offlineStyle = getComputedStyle(offline);
    expect(offlineStyle.opacity).toBe("0.35");
    expect(offlineStyle.filter).toContain("grayscale(1)");
  });
});
