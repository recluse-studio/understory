import { WORKSPACE } from "@undrstrytools/shared/workspaceLayout";
import { useAtomValue } from "@effect/atom-react";
import type { EnvironmentId } from "@undrstrytools/contracts";
import { Fragment } from "react";
import { useNavigation } from "nitro-ui-navigation";
import type { StackNavigationProp } from "nitro-ui-navigation";
import { Text, View } from "nitro-ui-renderer";
import { msg } from "@undrstrytools/shared/en";

import { useMessages } from "../../i18n/messages.ts";
import type { SettingsRoutes } from "../../routes.ts";
import { environmentPresentations } from "../../state/environments.ts";
import { Icon } from "../../ui/Icon.tsx";
import { NavigationBar } from "../../ui/NavigationBar.tsx";
import { ScrollPage } from "../../ui/ScrollPage.tsx";
import { useTheme } from "../../ui/theme.ts";
import { ConnectionEnvironmentRow } from "./EnvironmentRows.tsx";

export function EnvironmentsScreen() {
  const theme = useTheme();
  const m = useMessages();
  const navigation = useNavigation<StackNavigationProp<SettingsRoutes>>();
  const presentations = [...useAtomValue(environmentPresentations.presentationsAtom).values()];
  const pinned = presentations.filter((presentation) => presentation.entry.pinned === true);
  const other = presentations.filter((presentation) => presentation.entry.pinned !== true);
  const open = (environmentId: EnvironmentId) => navigation.push("Environment", { environmentId });

  const renderCard = (key: string, items: typeof presentations) => (
    <View
      key={key}
      layout={{ overflow: "hidden" }}
      style={{ background: theme.groupedCard, cornerRadius: WORKSPACE.radius.panel }}
    >
      {items.map((presentation, index) => (
        <Fragment key={presentation.entry.target.environmentId}>
          {index === 0 ? null : (
            <View layout={{ height: 1, marginLeft: 16 }} style={{ background: theme.separator }} />
          )}
          <ConnectionEnvironmentRow
            onPairDirectly={() =>
              navigation.push("AddEnvironment", {
                expectedEnvironmentId: presentation.entry.target.environmentId,
              })
            }
            presentation={presentation}
            expanded={false}
            opensDetails
            onToggle={() => open(presentation.entry.target.environmentId)}
          />
        </Fragment>
      ))}
    </View>
  );

  return (
    <View layout={{ flex: 1 }}>
      <NavigationBar
        itemStyle="standard"
        actions={{
          items: [{ id: "add", title: m(msg("Add environment")), systemImage: "plus" }],
          onSelect: (id) => {
            if (id === "add") navigation.push("AddEnvironment", undefined);
          },
        }}
      />
      <ScrollPage
        paddingTop={16}
        paddingBottom={24}
        paddingHorizontal={20}
        background={theme.screen}
      >
        {pinned.length > 0 ? (
          <View key="pinned" layout={{ gap: 12, paddingBottom: other.length > 0 ? 20 : 0 }}>
            <Text
              fontSize={14}
              fontWeight="bold"
              color={theme.secondary}
              layout={{ paddingLeft: 4 }}
            >
              {m(
                msg({ context: "section heading for pinned environments" })`Pinned`,
              ).toLocaleUpperCase()}
            </Text>
            {renderCard("pinned-card", pinned)}
          </View>
        ) : null}
        {presentations.length === 0 ? (
          <View
            key="empty"
            layout={{
              alignItems: "center",
              gap: 12,
              paddingLeft: 24,
              paddingRight: 24,
              paddingTop: 32,
              paddingBottom: 32,
            }}
            style={{ background: theme.groupedCard, cornerRadius: WORKSPACE.radius.panel }}
          >
            <View
              layout={{ width: 48, height: 48, alignItems: "center", justifyContent: "center" }}
              style={{ background: theme.subtle, cornerRadius: 16 }}
            >
              <Icon
                name="point.3.connected.trianglepath.dotted"
                size={20}
                color={theme.iconMuted}
              />
            </View>
            <Text fontSize={14} color={theme.secondary} numberOfLines={0}>
              {m(msg("No environments connected yet."))}
            </Text>
            <Text fontSize={14} color={theme.secondary} numberOfLines={0}>
              {m(msg("Tap + to add one."))}
            </Text>
          </View>
        ) : other.length > 0 ? (
          pinned.length > 0 ? (
            <View key="other" layout={{ gap: 12 }}>
              <Text
                fontSize={14}
                fontWeight="bold"
                color={theme.secondary}
                layout={{ paddingLeft: 4 }}
              >
                {m(
                  msg({ context: "section heading for unpinned environments" })`Other environments`,
                ).toLocaleUpperCase()}
              </Text>
              {renderCard("other-card", other)}
            </View>
          ) : (
            renderCard("other", other)
          )
        ) : null}
      </ScrollPage>
    </View>
  );
}
