import {
  createFileRoute,
  Navigate,
  redirect,
  useLocation,
  useNavigate,
} from "@tanstack/react-router";
import type { EnvironmentId, ProviderInstanceId } from "@undrstrytools/contracts";

import { WelcomePage } from "../components/onboarding/WelcomePage";
import { useNewThreadHandler } from "../hooks/useHandleNewThread";
import { useEnvironments, usePrimaryEnvironmentId } from "../state/environments";

declare module "@tanstack/react-router" {
  interface HistoryState {
    setupAgent?: { environmentId: EnvironmentId; instanceId: ProviderInstanceId };
  }
}

export const Route = createFileRoute("/setup")({
  beforeLoad: ({ context }) => {
    if (context.authGateState.status === "requires-auth") {
      throw redirect({ to: "/pair", replace: true });
    }
  },
  component: SetupRoute,
});

function SetupRoute() {
  const navigate = useNavigate();
  const openNewThread = useNewThreadHandler();
  const { environments, isReady } = useEnvironments();
  const primaryId = usePrimaryEnvironmentId();
  const hash = useLocation({ select: (location) => location.hash });
  const setupAgent = useLocation({ select: (location) => location.state.setupAgent });
  const reviewProjects = hash.startsWith("projects:");
  const targeted = reviewProjects || hash.startsWith("agents:");
  const requestedId = targeted ? hash.slice(hash.indexOf(":") + 1) : primaryId;
  if (!isReady) return null;

  // A setup link for a missing computer must never install or import on another one.
  const environment = environments.find((entry) => entry.environmentId === requestedId);
  if (!environment) return <Navigate to="/settings/connections" replace />;
  const { environmentId } = environment;
  return (
    <WelcomePage
      key={environmentId}
      environmentId={environmentId}
      reviewProjects={reviewProjects}
      setupInstanceId={
        setupAgent?.environmentId === environmentId ? setupAgent.instanceId : undefined
      }
      onDone={async (projectRef) => {
        if (projectRef) {
          const opened = await openNewThread(projectRef, { replace: true }).catch(() => null);
          if (opened) return;
        }
        await navigate({ to: "/", replace: true });
      }}
    />
  );
}
