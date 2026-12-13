import appCss from "../../index.css?inline";
import { DEFAULT_CLIENT_SETTINGS } from "@undrstrytools/contracts";
import { describe, expect, it, vi } from "vite-plus/test";

import { render } from "../../../test/render";
import { __setClientSettingsForTests, getClientSettings } from "../../hooks/useSettings";
import { useTheme } from "../../hooks/useTheme";
import { SidebarProvider } from "../ui/sidebar";
import { SidebarChromeHeader } from "./SidebarChrome";

vi.mock("../../hooks/useTheme", { spy: true });

describe("sidebar chrome", () => {
  it("heads the default dark theme with the spider mark and the serif name, without stage art", async () => {
    using stack = new DisposableStack();
    const style = document.createElement("style");
    style.textContent = appCss;
    document.head.append(style);
    stack.defer(() => style.remove());
    const previousSettings = getClientSettings();
    stack.defer(() => __setClientSettingsForTests(previousSettings));
    __setClientSettingsForTests({
      ...DEFAULT_CLIENT_SETTINGS,
      environmentIdentificationMode: "artwork",
    });
    const actual =
      await vi.importActual<typeof import("../../hooks/useTheme")>("../../hooks/useTheme");
    vi.mocked(useTheme).mockImplementation(() => ({
      ...actual.useTheme(),
      theme: "dark",
      resolvedTheme: "dark",
      themeHalves: null,
    }));
    stack.defer(() => vi.mocked(useTheme).mockRestore());

    await using screen = await render(
      <SidebarProvider>
        <SidebarChromeHeader isElectron={false} />
      </SidebarProvider>,
    );

    // The brand is hidden below md, so it is read from the DOM rather than the accessibility tree.
    const home = screen.container.querySelector('a[aria-label="Understory home"]')!;
    expect(home.querySelector("svg image")).not.toBeNull();
    const name = [...home.querySelectorAll("span")].findLast(
      (span) => span.textContent === "Understory",
    );
    const nameStyle = getComputedStyle(name!);
    expect(nameStyle.fontFamily).toBe(nameStyle.getPropertyValue("--font-prose").trim());
    expect(screen.container.querySelector("[data-stage-art]")).toBeNull();
  });
});
