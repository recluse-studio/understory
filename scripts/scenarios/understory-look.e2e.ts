/// <reference lib="dom" />
import { expect } from "e2e";

import { test, WEB } from "./undrstry.ts";

test(
  "Dark mode wears the Understory look: ground, tiles, serif prose, bone send, still motion, icon composer",
  WEB,
  async ({ undrstry, app, screen, browser }) => {
    const project = await undrstry.project("understory-look");
    const thread = await undrstry.thread({
      project,
      title: "Understory look",
      model: "showcase",
      messages: ["Show the look"],
    });

    await browser.setViewport({ width: 1440, height: 900 });
    await browser.emulateMedia({ colorScheme: "dark" });
    await undrstry.open(thread);
    await browser.locator(".chat-markdown").first().waitFor();
    await screen.getByRole("textbox").pressSequentially("Draft");
    await app.screenshot("understory-thread");

    const look = await browser.evaluate(() => {
      const rect = (element: Element | null) => element?.getBoundingClientRect() ?? null;
      const context = document.createElement("canvas").getContext("2d");
      const rgb = (color: string) => {
        if (!context) return color;
        context.fillStyle = color;
        context.fillRect(0, 0, 1, 1);
        const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
        return `rgb(${r}, ${g}, ${b})`;
      };
      const sidebar = document.querySelector('[data-slot="sidebar-inner"]');
      const inset = document.querySelector('[data-slot="sidebar-inset"]');
      const send = document.querySelector('button[aria-label="Submit message"]');
      const prose = document.querySelector(".chat-markdown");
      const sidebarRect = rect(sidebar);
      const insetRect = rect(inset);
      return {
        ground: rgb(getComputedStyle(document.body).backgroundColor),
        sidebarRadius: sidebar ? getComputedStyle(sidebar).borderTopLeftRadius : null,
        sidebarLeft: sidebarRect?.left ?? null,
        paneGap: sidebarRect && insetRect ? Math.round(insetRect.left - sidebarRect.right) : null,
        prose: prose ? getComputedStyle(prose).fontFamily : null,
        send: send ? rgb(getComputedStyle(send).backgroundColor) : null,
        endless: document
          .getAnimations()
          .filter(
            (animation) =>
              animation.playState === "running" &&
              animation.effect?.getComputedTiming().iterations === Infinity,
          ).length,
      };
    });

    expect(look.ground).toBe("rgb(9, 9, 12)");
    expect(look.sidebarRadius).toBe("10px");
    expect(look.sidebarLeft).toBe(3);
    expect(look.paneGap).toBe(3);
    expect(look.prose).toContain("Iowan Old Style");
    expect(look.send).toBe("rgb(236, 235, 230)");
    expect(look.endless).toBe(0);

    const picker = browser.locator('[data-chat-provider-model-picker="true"]').first();
    expect((await picker.textContent())?.trim()).toBe("");
    const modelName = (await picker.getAttribute("aria-label"))?.split(",")[0] ?? "";
    await picker.hover();
    await expect(
      browser.locator(`[data-slot="tooltip-popup"]:has-text(${JSON.stringify(modelName)})`),
    ).toBeVisible();
    await app.screenshot("understory-model-tooltip");
  },
);
