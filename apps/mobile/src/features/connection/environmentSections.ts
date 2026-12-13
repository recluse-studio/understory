import type { ConnectedEnvironmentSummary } from "../../state/remote-runtime-types";

export function splitEnvironmentSections(environments: ReadonlyArray<ConnectedEnvironmentSummary>) {
  return {
    pinnedEnvironments: environments.filter((environment) => environment.isPinned),
    unpinnedEnvironments: environments.filter((environment) => !environment.isPinned),
  };
}
