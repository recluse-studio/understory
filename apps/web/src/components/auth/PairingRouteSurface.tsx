import { Alert, AlertDescription } from "../ui/alert";
import type { AuthSessionState } from "@undrstrytools/contracts";
import { msg, T, useGT, useMessages } from "@undrstrytools/client-runtime/en";
import { startTransition, useActionState, useEffect } from "react";

import { submitServerAuthCredential, takePairingTokenFromUrl } from "../../environments/primary";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { StandalonePage, StandalonePageHeader } from "../ui/standalone-page";
import { m, type MessageResolver } from "../../i18n/messages";

export function PairingPendingSurface() {
  const gt = useGT();
  return (
    <StandalonePage>
      <StandalonePageHeader
        title={gt`Pairing with this environment`}
        description={gt`Validating the pairing link and preparing your session.`}
      />
    </StandalonePage>
  );
}

export function PairingRouteSurface({
  auth,
  initialErrorMessage,
  onAuthenticated,
}: {
  auth: AuthSessionState["auth"];
  initialErrorMessage?: string;
  onAuthenticated: () => void;
}) {
  const gt = useGT();
  const messages = useMessages();
  const [errorMessage, submitCredential, isSubmitting] = useActionState(
    async (_previous: string, credential: string) => {
      try {
        await submitServerAuthCredential(credential);
      } catch (error) {
        return errorMessageFromUnknown(error);
      }
      onAuthenticated();
      return "";
    },
    initialErrorMessage ?? "",
  );

  // oxlint-disable-next-line undrstrycode/no-unreasoned-state-sync -- opening a new pairing link in this tab changes only the fragment
  useEffect(() => {
    const submitFromUrl = () => {
      const token = takePairingTokenFromUrl();
      if (token) startTransition(() => submitCredential(token));
    };
    submitFromUrl();
    window.addEventListener("hashchange", submitFromUrl);
    return () => window.removeEventListener("hashchange", submitFromUrl);
  }, [submitCredential]);

  return (
    <StandalonePage>
      <StandalonePageHeader
        title={gt`Pair with this environment`}
        description={describeAuthGate(auth.bootstrapMethods, messages)}
      />

      <form
        className="mt-6 space-y-4"
        action={(data) => submitCredential(String(data.get("token") ?? ""))}
      >
        <div className="space-y-2">
          <label className="text-sm font-medium" htmlFor="pairing-token">
            <T>Pairing token</T>
          </label>
          <Input
            id="pairing-token"
            name="token"
            autoCapitalize="none"
            autoComplete="off"
            autoCorrect="off"
            disabled={isSubmitting}
            nativeInput
            placeholder={gt`Paste a one-time token or pairing secret`}
            spellCheck={false}
          />
        </div>

        {errorMessage && !isSubmitting ? (
          <Alert variant="error">
            <AlertDescription>{errorMessage}</AlertDescription>
          </Alert>
        ) : null}

        <div className="flex flex-wrap gap-2">
          <Button disabled={isSubmitting} size="sm" type="submit">
            {isSubmitting ? gt`Pairing...` : gt`Continue`}
          </Button>
          <Button
            disabled={isSubmitting}
            onClick={() => window.location.reload()}
            size="sm"
            type="button"
            variant="outline"
          >
            <T>Reload app</T>
          </Button>
        </div>
      </form>

      <div className="mt-6 rounded-lg border border-border/70 bg-background/55 px-3 py-3 text-xs leading-relaxed text-muted-foreground">
        {describeSupportedMethods(auth.bootstrapMethods, messages)}
      </div>
    </StandalonePage>
  );
}

function errorMessageFromUnknown(error: unknown): string {
  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  if (typeof error === "string" && error.trim().length > 0) {
    return error;
  }

  return m(msg("Authentication failed."));
}

function describeAuthGate(
  bootstrapMethods: ReadonlyArray<string>,
  resolve: MessageResolver,
): string {
  if (bootstrapMethods.includes("desktop-bootstrap")) {
    return resolve(
      msg("This environment expects a trusted pairing credential before the app can connect."),
    );
  }

  return resolve(msg("Enter a pairing token to start a session with this environment."));
}

function describeSupportedMethods(
  bootstrapMethods: ReadonlyArray<string>,
  resolve: MessageResolver,
): string {
  if (
    bootstrapMethods.includes("desktop-bootstrap") &&
    bootstrapMethods.includes("one-time-token")
  ) {
    return resolve(
      msg(
        "Desktop-managed pairing and one-time pairing tokens are both accepted for this environment.",
      ),
    );
  }

  if (bootstrapMethods.includes("desktop-bootstrap")) {
    return resolve(
      msg(
        "This environment is desktop-managed. Open it from the desktop app or paste a bootstrap credential if one was issued explicitly.",
      ),
    );
  }

  return resolve(
    msg(
      "This environment accepts one-time pairing tokens. Pairing links can open this page directly, or you can paste the token here.",
    ),
  );
}
