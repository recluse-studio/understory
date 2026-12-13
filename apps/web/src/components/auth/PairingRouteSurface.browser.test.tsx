import { StrictMode } from "react";
import { expect, it, vi } from "vite-plus/test";

import { render } from "../../../test/render";
import { submitServerAuthCredential } from "../../environments/primary";
import { PairingRouteSurface } from "./PairingRouteSurface";

vi.mock(import("../../environments/primary"), async (original) => ({
  ...(await original()),
  submitServerAuthCredential: vi.fn(),
}));

it("redeems each pairing link once, including a replacement in the same tab", async () => {
  const originalUrl = window.location.href;
  const onAuthenticated = vi.fn();
  const submit = vi.mocked(submitServerAuthCredential).mockReset();
  submit.mockImplementationOnce(async () => {
    expect(window.location.hash).toBe("");
    throw new Error("This token has expired.");
  });
  submit.mockResolvedValueOnce(undefined);
  try {
    window.history.replaceState(window.history.state, "", "#token=one-time");
    await using screen = await render(
      <StrictMode>
        <PairingRouteSurface
          auth={{
            policy: "loopback-browser",
            bootstrapMethods: ["one-time-token"],
            sessionMethods: ["browser-session-cookie"],
            sessionCookieName: "undrstry_session",
          }}
          onAuthenticated={onAuthenticated}
        />
      </StrictMode>,
    );

    await expect.element(screen.getByText("This token has expired.")).toBeVisible();
    expect(submit).toHaveBeenCalledExactlyOnceWith("one-time");
    expect(onAuthenticated).not.toHaveBeenCalled();

    await expect.element(screen.getByLabelText("Pairing token")).toHaveValue("");
    window.location.hash = "token=replacement";
    await vi.waitFor(() => expect(onAuthenticated).toHaveBeenCalledOnce());
    expect(window.location.hash).toBe("");
    expect(submit).toHaveBeenCalledTimes(2);
    expect(submit).toHaveBeenLastCalledWith("replacement");
  } finally {
    window.history.replaceState(window.history.state, "", originalUrl);
  }
});
