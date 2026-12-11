import {
  AuthRelayReadScope,
  AuthRelayWriteScope,
  type EnvironmentId,
} from "@undrstrytools/contracts";

import { useEnvironmentCanConfigureRelay, useEnvironmentScope } from "../state/session";
import { useCloudLinkState } from "./cloudLinkState";
import { hasCloudPublicConfig } from "./publicConfig";
import { resolveUndrstryConnectTurnOn } from "./undrstryConnectState";

/** Whether this client can turn on Undrstry Connect for `environmentId`, and if not, why. */
export function useUndrstryConnectTurnOn(environmentId: EnvironmentId | null) {
  const canReadRelay = useEnvironmentScope(environmentId, AuthRelayReadScope);
  const canWriteRelay = useEnvironmentScope(environmentId, AuthRelayWriteScope);
  const canConfigureRelay = useEnvironmentCanConfigureRelay(environmentId);
  const linkState = useCloudLinkState(environmentId).data;
  return resolveUndrstryConnectTurnOn({
    // Unknown while loading and on older servers, which keep today's switch in Settings.
    linkableHere: linkState?.linkableHere ?? true,
    cloudConfigured: hasCloudPublicConfig(),
    canReadRelay,
    canWriteRelay: canWriteRelay && canConfigureRelay,
    connectDenial: undefined,
  });
}
