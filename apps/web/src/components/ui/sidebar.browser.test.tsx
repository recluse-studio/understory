import { page, userEvent } from "vite-plus/test/browser";
import { expect, it } from "vite-plus/test";

import "~/index.css";

import { render } from "../../../test/render";
import { Sidebar, SidebarInset, SidebarProvider, SidebarTrigger } from "./sidebar";

it("restores collapsed and expanded desktop state after remounting", async () => {
  await page.viewport(1280, 800);
  const storageKey = "sidebar_persistence_test";
  localStorage.removeItem(storageKey);
  const layout = () => (
    <SidebarProvider storageKey={storageKey}>
      <SidebarTrigger />
    </SidebarProvider>
  );
  {
    await using screen = await render(layout(), { router: false /* no routes involved */ });
    const trigger = screen.getByRole("button", { name: "Toggle Sidebar" });
    await expect.element(trigger).toHaveAttribute("aria-pressed", "true");
    await userEvent.click(trigger);
    await expect.element(trigger).toHaveAttribute("aria-pressed", "false");
  }
  {
    await using screen = await render(layout(), { router: false /* no routes involved */ });
    const trigger = screen.getByRole("button", { name: "Toggle Sidebar" });
    await expect.element(trigger).toHaveAttribute("aria-pressed", "false");
    await userEvent.click(trigger);
  }
  await using screen = await render(layout(), { router: false /* no routes involved */ });
  await expect
    .element(screen.getByRole("button", { name: "Toggle Sidebar" }))
    .toHaveAttribute("aria-pressed", "true");
  localStorage.removeItem(storageKey);
});

it("tiled layout: the sidebar and main pane are 10px tiles 3px apart", async () => {
  await page.viewport(1280, 800);
  const storageKey = "sidebar_tiled_test";
  localStorage.removeItem(storageKey);
  await using _screen = await render(
    <SidebarProvider data-layout="tiled" storageKey={storageKey}>
      <Sidebar collapsible="offcanvas">navigation</Sidebar>
      <SidebarInset>main</SidebarInset>
    </SidebarProvider>,
    { router: false /* no routes involved */ },
  );
  const inner = document.querySelector<HTMLElement>('[data-slot="sidebar-inner"]')!;
  const inset = document.querySelector<HTMLElement>('[data-slot="sidebar-inset"]')!;
  const innerStyle = getComputedStyle(inner);
  const insetStyle = getComputedStyle(inset);
  const innerBox = inner.getBoundingClientRect();
  const insetBox = inset.getBoundingClientRect();

  expect(innerStyle.borderTopLeftRadius).toBe("10px");
  expect(innerStyle.borderRightWidth).toBe("0px");
  expect(insetStyle.borderTopLeftRadius).toBe("10px");
  expect([innerBox.left, innerBox.top, window.innerHeight - innerBox.bottom]).toEqual([3, 3, 3]);
  expect(insetBox.left - innerBox.right).toBe(3);
  expect([
    insetBox.top,
    window.innerWidth - insetBox.right,
    window.innerHeight - insetBox.bottom,
  ]).toEqual([3, 3, 3]);
  localStorage.removeItem(storageKey);
});
