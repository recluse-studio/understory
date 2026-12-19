import { createFileRoute, redirect, useRouter } from "@tanstack/react-router";
import { ConnectAgentSurface } from "../components/auth/ConnectAgentSurface";
import { PairingPendingSurface, PairingRouteSurface } from "../components/auth/PairingRouteSurface";

export const Route = createFileRoute("/pair")({
  beforeLoad: async ({ context, location }) => {
    const { authGateState } = context;
    // MCP sign-in uses this server's consent form even in a browser that already paired.
    if (!location.hash && new URLSearchParams(location.searchStr).has("client_id")) {
      return { pairing: null };
    }
    if (authGateState.status === "authenticated" || authGateState.status === "remote-only") {
      throw redirect({ to: "/", replace: true });
    }
    return { pairing: authGateState };
  },
  component: PairRouteView,
  pendingComponent: PairRoutePendingView,
});

function PairRouteView() {
  const router = useRouter();
  const { pairing: authGateState } = Route.useRouteContext();
  if (!authGateState) return <ConnectAgentSurface />;

  return (
    <PairingRouteSurface
      auth={authGateState.auth}
      onAuthenticated={() => {
        // Recreate the connection so WebSocket and cached scopes use the new pairing cookie.
        router.history.replace("/");
        router.history.flush();
        window.location.reload();
      }}
      {...(authGateState.errorMessage ? { initialErrorMessage: authGateState.errorMessage } : {})}
    />
  );
}

function PairRoutePendingView() {
  return <PairingPendingSurface />;
}
