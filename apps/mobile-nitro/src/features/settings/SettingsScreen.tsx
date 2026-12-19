import { useAtomValue } from "@effect/atom-react";
import { msg, type Msg } from "@undrstrytools/shared/en";
import { useState } from "react";
import { Platform } from "nitro-ui-core";
import { useNavigation } from "nitro-ui-navigation";
import type { StackNavigationProp } from "nitro-ui-navigation";
import { Text, View } from "nitro-ui-renderer";

import { useMessages, type MessageResolver } from "../../i18n/messages.ts";
import {
  NAVIGATION_TAB_SETTINGS_LABELS,
  overflowNavigationTabs,
  type NavigationTab,
} from "../../navigation/navigationTabs.ts";
import {
  type SelectedSplitDetail,
  useSelectedSplitDetail,
} from "../../navigation/rootNavigation.ts";
import {
  selectSplitDetail,
  type SplitRole,
  useIsSplitExpanded,
  useSplitRole,
} from "../../navigation/splitView.ts";
import type { SettingsRoutes } from "../../routes.ts";
import { environmentCatalog } from "../../state/environments.ts";
import { preferencesAtom } from "../../state/preferences.ts";
import { useIOSChromePosture } from "../../ui/chromePosture.ts";
import { GroupedRow, GroupedSection } from "../../ui/Grouped.tsx";
import { ScrollPage } from "../../ui/ScrollPage.tsx";
import { NavigationBar } from "../../ui/NavigationBar.tsx";
import { useSafeArea } from "../../ui/safeArea.ts";
import { useTheme } from "../../ui/theme.ts";
import { NOT_AVAILABLE_YET } from "./controls.tsx";
import { useSettingsEnvironmentMenu } from "./EnvironmentPicker.tsx";
import { NAVIGATION_TAB_ICONS } from "./NavigationTabsScreen.tsx";
import { filterSettingsSections } from "./settingsSearch.ts";

type Navigation = StackNavigationProp<SettingsRoutes>;

interface SettingsListRow {
  readonly id: string;
  readonly icon: string;
  readonly title: string;
  readonly terms?: ReadonlyArray<string | Msg>;
  readonly detail?: string;
  /** Greyed out and inert, like apps/mobile's server pages while no environment is connected. */
  readonly disabled?: boolean;
  /** Unset for a page that needs native work the trial does not have yet. */
  readonly open?: (navigation: Navigation, role: SplitRole | null) => void;
}

interface SettingsListSection {
  readonly title?: string;
  readonly rows: ReadonlyArray<SettingsListRow>;
}

const openPage =
  <RouteName extends keyof SettingsRoutes & string>(
    screen: RouteName,
    ...params: undefined extends SettingsRoutes[RouteName]
      ? []
      : [params: SettingsRoutes[RouteName]]
  ) =>
  (navigation: Navigation, role: SplitRole | null) =>
    selectSplitDetail<SettingsRoutes, RouteName>(
      navigation,
      role,
      ...([screen, ...params] as unknown as undefined extends SettingsRoutes[RouteName]
        ? [screen: RouteName, params?: SettingsRoutes[RouteName]]
        : [screen: RouteName, params: SettingsRoutes[RouteName]]),
    );

const serverPage = (page: SettingsRoutes["ServerSettings"]["page"]) =>
  openPage("ServerSettings", { page });

function selectedSettingsRowId(detail: SelectedSplitDetail | null): string | null {
  if (detail === null) return null;
  switch (detail.name) {
    case "Environments":
    case "Environment":
    case "AddEnvironment":
      return "environments";
    case "Notifications":
      return "notifications";
    case "General":
      return "general";
    case "Appearance":
      return "appearance";
    case "ThreadRows":
      return "thread-rows";
    case "NavigationTabs":
      return "navigation-tabs";
    case "Chat":
      return "chat";
    case "Keyboard":
      return "keyboard";
    case "Voice":
    case "VoiceModels":
    case "CloudVoice":
      return "voice";
    case "Providers":
      return "providers";
    case "ServerSettings":
      return typeof detail.params.page === "string" ? detail.params.page : null;
    case "ScheduledTasks":
    case "ScheduledTask":
      return "scheduled-tasks";
    case "Projects":
    case "Project":
      return "projects";
    case "Labs":
      return "labs";
    case "About":
    case "ClientStorage":
    case "Diagnostics":
    case "Licenses":
    case "LicenseDetail":
      return "about";
    case "Archive":
      return "archive";
    case "OverflowChats":
      return "overflow-threads";
    case "OverflowIssues":
      return "overflow-issues";
    case "OverflowUsage":
      return "overflow-usage";
    default:
      return null;
  }
}

const OVERFLOW_ROUTE: Readonly<
  Record<NavigationTab, "OverflowChats" | "OverflowIssues" | "OverflowUsage">
> = {
  threads: "OverflowChats",
  issues: "OverflowIssues",
  usage: "OverflowUsage",
};

/** apps/mobile's settings list, in its groups. Terms mirror its settings search keywords. */
function settingsSections(input: {
  readonly overflowTabs: ReadonlyArray<NavigationTab>;
  readonly environmentCount: number;
  readonly noServerTargets: boolean;
  readonly m: MessageResolver;
}): ReadonlyArray<SettingsListSection> {
  const m = input.m;
  const noServer = input.noServerTargets;
  const overflowSection: ReadonlyArray<SettingsListSection> =
    input.overflowTabs.length === 0
      ? []
      : [
          {
            rows: input.overflowTabs.map((tab) => ({
              id: `overflow-${tab}`,
              icon: NAVIGATION_TAB_ICONS[tab],
              title: m(NAVIGATION_TAB_SETTINGS_LABELS[tab]),
              open: openPage(OVERFLOW_ROUTE[tab]),
            })),
          },
        ];
  return [
    ...overflowSection,
    {
      title: m(msg("Connections")),
      rows: [
        {
          id: "environments",
          icon: "desktopcomputer",
          title: m(msg("Environments")),
          detail: String(input.environmentCount),
          terms: [
            msg({ context: "settings search keyword" })`servers`,
            msg({ context: "settings search keyword" })`connections`,
            msg({ context: "settings search keyword" })`pair`,
            msg({ context: "settings search keyword" })`add environment`,
            msg({ context: "settings search keyword" })`remote`,
            "tailscale",
          ],
          open: openPage("Environments"),
        },
        {
          id: "notifications",
          icon: "bell.badge",
          title: m(msg("Notifications")),
          terms: [
            msg({ context: "settings search keyword" })`widget`,
            msg({ context: "settings search keyword" })`alerts`,
            msg({ context: "settings search keyword" })`live activity`,
            msg({ context: "settings search keyword" })`agent activity`,
          ],
          open: openPage("Notifications"),
        },
      ],
    },
    {
      rows: [
        {
          id: "appearance",
          icon: "paintbrush",
          title: m(msg("Appearance")),
          terms: [
            msg({ context: "settings search keyword" })`dark mode`,
            msg({ context: "settings search keyword" })`light mode`,
          ],
          open: openPage("Appearance"),
        },
        {
          id: "providers",
          icon: "person.crop.circle",
          title: m(msg("Coding tools")),
          disabled: noServer,
          terms: [
            msg({ context: "settings search keyword" })`provider accounts`,
            "codex",
            "claude",
            "cursor",
            "opencode",
            msg({ context: "settings search keyword" })`sign in`,
            msg({ context: "settings search keyword" })`auth`,
          ],
          open: openPage("Providers"),
        },
        {
          id: "source-control",
          icon: "arrow.triangle.branch",
          title: m(msg("GitHub & commits")),
          disabled: noServer,
          terms: [
            "git",
            "github",
            msg({ context: "settings search keyword" })`default branch`,
            msg({ context: "settings search keyword" })`commits`,
          ],
          open: serverPage("source-control"),
        },
        {
          id: "about",
          icon: "info.circle",
          title: m(msg("About")),
          terms: [
            msg({ context: "settings search keyword" })`version`,
            msg({ context: "settings search keyword" })`how it works`,
          ],
          open: openPage("About"),
        },
      ],
    },
  ];
}

export function SettingsScreen() {
  const theme = useTheme();
  const insets = useSafeArea("bottom");
  const navigation = useNavigation<Navigation>();
  const splitRole = useSplitRole();
  const splitExpanded = useIsSplitExpanded();
  const posture = useIOSChromePosture();
  const inSidebar = splitRole === "sidebar" && splitExpanded;
  const showsBrandHeader = inSidebar || posture === "duo-folded";
  const selectedSplitDetail = useSelectedSplitDetail("SettingsTab");
  const selectedRowId = inSidebar ? selectedSettingsRowId(selectedSplitDetail) : null;
  const catalog = useAtomValue(environmentCatalog.catalogValueAtom);
  const preferences = useAtomValue(preferencesAtom);
  const environmentMenu = useSettingsEnvironmentMenu();
  const m = useMessages();
  const [query, setQuery] = useState("");
  const overflowTabs = overflowNavigationTabs(
    preferences.navigationTabOrder,
    preferences.hiddenNavigationTabs,
  );
  const sections = filterSettingsSections(
    settingsSections({
      overflowTabs,
      environmentCount: catalog.entries.size,
      noServerTargets: environmentMenu.noServerTargets,
      m,
    }),
    query,
    m,
  );

  return (
    <View layout={{ flex: 1 }}>
      <NavigationBar
        title={
          showsBrandHeader ? { text: "Understory", brand: true } : { text: m(msg("Settings")) }
        }
        search={{ placeholder: m(msg("Search settings")), onChange: setQuery }}
        {...(environmentMenu.filters === null ? {} : { filters: environmentMenu.filters })}
      />
      <ScrollPage
        gap={28}
        paddingTop={8}
        paddingBottom={Platform.OS === "android" ? insets.bottom + 96 : 24}
        background={inSidebar ? theme.drawer : theme.screen}
      >
        {sections.length === 0 ? (
          <View key="empty" layout={{ paddingLeft: 16, paddingRight: 16 }}>
            <Text
              fontSize={15}
              color={theme.secondary}
              numberOfLines={0}
              layout={{ paddingLeft: 4 }}
            >
              {m(msg`No settings match “${{ query: query.trim() }}”.`)}
            </Text>
          </View>
        ) : (
          sections.map((section, index) => (
            <View
              key={section.title ?? `untitled-${index}`}
              layout={{ paddingLeft: 16, paddingRight: 16 }}
            >
              <GroupedSection {...(section.title === undefined ? {} : { title: section.title })}>
                {section.rows.map((row) => {
                  const open = row.open;
                  if (open === undefined) {
                    return (
                      <GroupedRow
                        key={row.id}
                        icon={row.icon}
                        iconColor={theme.tertiary}
                        title={row.title}
                        tint={theme.tertiary}
                        detail={m(NOT_AVAILABLE_YET)}
                      />
                    );
                  }
                  const disabled = row.disabled === true;
                  return (
                    <GroupedRow
                      key={row.id}
                      icon={row.icon}
                      title={row.title}
                      selected={selectedRowId === row.id}
                      {...(disabled ? { tint: theme.tertiary, iconColor: theme.tertiary } : {})}
                      {...(row.detail === undefined ? {} : { detail: row.detail })}
                      chevron
                      {...(disabled ? {} : { onPress: () => open(navigation, splitRole) })}
                    />
                  );
                })}
              </GroupedSection>
            </View>
          ))
        )}
      </ScrollPage>
    </View>
  );
}
