import { useAtomValue } from "@effect/atom-react";
import { hasRelayRoute, hasSavedBearerRoute } from "@undrstrytools/client-runtime/connection";
import { AuthProvidersManageScope, sessionGrantsScope } from "@undrstrytools/contracts";
import { sessionPermissionsUnavailableMessage } from "@undrstrytools/shared/authScopeOptions";
import { AsyncResult } from "effect/reactivity";
import { msg } from "@undrstrytools/shared/en";
import { useState } from "react";
import { useNavigation, useRoute } from "nitro-ui-navigation";
import type { StackNavigationProp } from "nitro-ui-navigation";
import { View } from "nitro-ui-renderer";

import { useMessages } from "../../i18n/messages.ts";
import type { SettingsRoutes } from "../../routes.ts";
import { environmentPresentations } from "../../state/environments.ts";
import { environmentSession } from "../../state/server.ts";
import { GroupedRow, GroupedSection } from "../../ui/Grouped.tsx";
import { useTheme } from "../../ui/theme.ts";
import { Note, SettingsPage, ToggleRow } from "./controls.tsx";
import { ProvidersSection, RoutesSection } from "./EnvironmentSections.tsx";
import { ConnectionEnvironmentRow, setEnvironmentPinned } from "./EnvironmentRows.tsx";

/** apps/mobile's environment detail page: connection, routes, installed version and providers. */
export function EnvironmentScreen() {
  const theme = useTheme();
  const m = useMessages();
  const navigation = useNavigation<StackNavigationProp<SettingsRoutes>>();
  const { environmentId } = useRoute().params as SettingsRoutes["Environment"];
  const presentation = useAtomValue(environmentPresentations.presentationAtom(environmentId));
  const sessionResult = useAtomValue(environmentSession.sessionStateAtom(environmentId));
  const [expanded, setExpanded] = useState(false);

  if (presentation === null) {
    return (
      <View layout={{ flex: 1 }} style={{ background: theme.screen }}>
        <SettingsPage>
          <Note>{m(msg("This environment is no longer saved on this device."))}</Note>
        </SettingsPage>
      </View>
    );
  }
  const entry = presentation.entry;
  const connected = entry.enabled && presentation.connection.phase === "connected";
  const outdated = entry.serverUpdateRequired === true;
  const version = presentation.serverConfig?.environment.serverVersion;
  const failed = AsyncResult.isFailure(sessionResult);
  const session = AsyncResult.getOrElse(sessionResult, () => null);
  const allowed =
    !failed &&
    connected &&
    session?.authenticated === true &&
    sessionGrantsScope(session, AuthProvidersManageScope);
  const permissionNotice =
    hasRelayRoute(entry) && !hasSavedBearerRoute(entry)
      ? null
      : outdated
        ? m(msg("Update Understory on this computer, then reconnect."))
        : !connected
          ? m(msg("Connect this environment to manage it."))
          : allowed
            ? null
            : failed || session === null || !session.authenticated
              ? sessionPermissionsUnavailableMessage(
                  {
                    connected,
                    failed,
                    rejected: !failed && session?.authenticated === false,
                  },
                  m,
                )
              : m(msg("This connection does not have permission to update providers."));

  return (
    <SettingsPage>
      <GroupedSection title={m(msg("Connection"))}>
        <ConnectionEnvironmentRow
          onPairDirectly={() =>
            navigation.push("AddEnvironment", { expectedEnvironmentId: environmentId })
          }
          presentation={presentation}
          expanded={expanded}
          onToggle={() => setExpanded((value) => !value)}
          onRemoved={() => navigation.goBack()}
        />
        <ToggleRow
          title={m(msg({ context: "verb, keep the environment at the top" })`Pin`)}
          description={m(msg("Pinned environments come first in environment pickers."))}
          value={entry.pinned === true}
          onChange={(pinned) => setEnvironmentPinned(environmentId, pinned)}
        />
      </GroupedSection>
      {!hasRelayRoute(entry) ? <RoutesSection environmentId={environmentId} /> : null}
      {permissionNotice === null ? null : <Note>{permissionNotice}</Note>}
      {version ? (
        <GroupedSection title="Understory">
          <GroupedRow title={m(msg("Version"))} detail={version} />
        </GroupedSection>
      ) : null}
      {presentation.serverConfig !== null && !outdated ? (
        <ProvidersSection environmentId={environmentId} connected={connected} />
      ) : null}
    </SettingsPage>
  );
}
