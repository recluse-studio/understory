import {
  AuthProvidersManageScope,
  sessionGrantsScope,
  type AuthSessionState,
  type ServerProvider,
} from "@undrstrytools/contracts";

export function canManageEnvironmentProviders(
  session: AuthSessionState | null,
  connected: boolean,
) {
  return connected && session !== null && sessionGrantsScope(session, AuthProvidersManageScope);
}

export function canUpdateEnvironmentProvider(provider: ServerProvider) {
  const compatibility = provider.compatibilityAdvisory?.latestVersionStatus;
  return (
    provider.installed &&
    provider.availability !== "unavailable" &&
    provider.versionAdvisory?.status === "behind_latest" &&
    provider.versionAdvisory.canUpdate &&
    provider.versionAdvisory.latestVersion !== null &&
    compatibility !== "broken" &&
    compatibility !== "unsupported" &&
    provider.updateState?.status !== "running" &&
    provider.updateState?.status !== "queued"
  );
}
