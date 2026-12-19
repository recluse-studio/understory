import { HostPressureDismissal } from "@undrstrytools/client-runtime/host-pressure-dismissals";
import { SavedViewIdentity } from "@undrstrytools/client-runtime/saved-views";
import { readSearchQueryHistory } from "@undrstrytools/client-runtime/search-query-history";
import {
  EnvironmentId,
  IssueInvolvement,
  IssueListSort,
  IssueListState,
  SidebarProjectGroupingMode,
} from "@undrstrytools/contracts";
import { ToolCallVisibility } from "@undrstrytools/contracts/settings";
import * as Option from "effect/Option";
import * as Schema from "effect/Schema";
import {
  migrateMobileAppearance,
  resolveMobileAppearance,
} from "@undrstrytools/shared/mobileTheme";

import { NAVIGATION_TAB_ORDER, type NavigationTab } from "../navigation/navigationTabs.ts";

export const ThemePreference = Schema.Literals(["light", "dark"]);
export type ThemePreference = typeof ThemePreference.Type;

export function resolveAndroidNavigationStyle(manufacturer: string | null) {
  return manufacturer?.toLowerCase() === "samsung" ? "one-ui" : "material";
}

export const FollowUpBehavior = Schema.Literals(["queue", "steer"]);
export type FollowUpBehavior = typeof FollowUpBehavior.Type;

/** apps/mobile's composerEnterBehavior: what Return does in the composer with a hardware keyboard. */
export const ComposerEnterBehavior = Schema.Literals(["send", "newline"]);
export type ComposerEnterBehavior = typeof ComposerEnterBehavior.Type;

export const MicrophoneKindSchema = Schema.Literals(["wired", "bluetooth", "builtIn", "carPlay"]);

export const MicrophoneEntrySchema = Schema.Union([
  Schema.Struct({
    kind: MicrophoneKindSchema,
    uid: Schema.String,
    name: Schema.String,
  }),
  Schema.Struct({
    kind: MicrophoneKindSchema,
  }),
]);
export type MicrophonePreferenceEntry = typeof MicrophoneEntrySchema.Type;

/** A saved issue list view, as apps/mobile stores it. */
export const IssueSavedView = Schema.Struct({
  ...SavedViewIdentity.fields,
  query: Schema.String,
  state: IssueListState,
  involvement: IssueInvolvement,
  sort: IssueListSort,
  labels: Schema.Array(Schema.String),
  assignee: Schema.NullOr(
    Schema.Struct({ login: Schema.String, name: Schema.NullOr(Schema.String) }),
  ),
});
export type IssueSavedView = typeof IssueSavedView.Type;

/** The Chats list's environment and project filters, as apps/mobile saves them. */
const ThreadListFilters = Schema.Struct({
  environmentId: Schema.NullOr(EnvironmentId),
  projectKey: Schema.NullOr(Schema.String),
});

const ThreadProjectRef = Schema.Struct({
  environmentId: Schema.NonEmptyString,
  projectId: Schema.NonEmptyString,
});
export type ThreadProjectRef = typeof ThreadProjectRef.Type;

const NavigationTabSchema = Schema.Literals(NAVIGATION_TAB_ORDER);

const ThreadRowLayoutSchema = Schema.Record(Schema.String, Schema.Array(Schema.String));

const Preferences = Schema.Struct({
  theme: ThemePreference,
  toolCallVisibility: ToolCallVisibility,
  codeWordBreak: Schema.Boolean,
  followUpBehavior: FollowUpBehavior,
  composerEnterBehavior: ComposerEnterBehavior,
  projectGroupingMode: SidebarProjectGroupingMode,
  threadListFilters: ThreadListFilters,
  /** Recent Chats searches, newest first, as apps/mobile saves them. */
  threadSearchHistory: Schema.Array(Schema.String),
  issueSavedViews: Schema.Array(IssueSavedView),
  workingShelfEnabled: Schema.Boolean,
  boringSidebarEnabled: Schema.Boolean,
  useLastProjectForNewThreads: Schema.Boolean,
  lastThreadProject: Schema.NullOr(ThreadProjectRef),
  navigationTabOrder: Schema.Array(NavigationTabSchema),
  hiddenNavigationTabs: Schema.Array(NavigationTabSchema),
  threadRowLayout: ThreadRowLayoutSchema,
  threadListWorkingShelfExpanded: Schema.Boolean,
  threadListCollapsedProjectFolders: Schema.Array(Schema.String),
  threadListSnoozedShelfExpanded: Schema.Boolean,
  threadListSettledShelfExpanded: Schema.Boolean,
  /** The chosen question kind filter on the Workflows Needs-you tab. */
  workflowQuestionKind: Schema.NullOr(Schema.String),
  /** Dismissed host pressure notices, per environment and pressure kind. */
  hostPressureDismissals: Schema.Array(HostPressureDismissal),
  /** apps/mobile's preferred microphone priority list. */
  microphones: Schema.Array(MicrophoneEntrySchema),
  agentNotificationsEnabled: Schema.Boolean,
  agentActivityEnabled: Schema.Boolean,
});
export type Preferences = typeof Preferences.Type;

/** The RN app's defaults, so both clients start out alike. */
export const DEFAULT_PREFERENCES: Preferences = {
  theme: "dark",
  toolCallVisibility: "showAll",
  codeWordBreak: false,
  followUpBehavior: "steer",
  composerEnterBehavior: "send",
  projectGroupingMode: "repository",
  threadListFilters: { environmentId: null, projectKey: null },
  threadSearchHistory: [],
  issueSavedViews: [],
  workingShelfEnabled: true,
  boringSidebarEnabled: false,
  useLastProjectForNewThreads: true,
  lastThreadProject: null,
  navigationTabOrder: [],
  hiddenNavigationTabs: [],
  threadRowLayout: {},
  threadListWorkingShelfExpanded: false,
  threadListCollapsedProjectFolders: [],
  threadListSnoozedShelfExpanded: false,
  threadListSettledShelfExpanded: false,
  workflowQuestionKind: null,
  hostPressureDismissals: [],
  microphones: [],
  agentNotificationsEnabled: false,
  agentActivityEnabled: false,
};

const decodeJson = Schema.decodeUnknownOption(
  Schema.fromJsonString(Schema.Record(Schema.String, Schema.Unknown)),
);
const encodeFields = Schema.encodeSync(Preferences);

const fieldOr = <A>(schema: Schema.Schema<A>, value: unknown, fallback: A): A =>
  Schema.is(schema)(value) ? value : fallback;

function decodeNavigationTabs(value: unknown): ReadonlyArray<NavigationTab> {
  if (!Array.isArray(value)) return [];
  return value.filter(Schema.is(NavigationTabSchema));
}

function decodeThreadRowLayout(value: unknown): Readonly<Record<string, ReadonlyArray<string>>> {
  if (typeof value !== "object" || value === null || Array.isArray(value)) return {};
  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>).flatMap(([line, ids]) =>
      Array.isArray(ids) ? [[line, ids.filter((id): id is string => typeof id === "string")]] : [],
    ),
  );
}

export function readPreferencesFile(
  raw: string | undefined,
  readDevice: () => string | null | undefined,
) {
  const record = raw === undefined ? {} : Option.getOrNull(decodeJson(raw));
  const theme = resolveMobileAppearance(record?.theme, readDevice);
  const upgrade = record && migrateMobileAppearance(record, "theme", theme);
  const otherFields = Object.fromEntries(
    Object.entries(upgrade ?? record ?? {}).filter(
      ([key]) => !Object.hasOwn(Preferences.fields, key),
    ),
  );
  return { preferences: decodeFields(record ?? {}, theme), upgrade, otherFields };
}

export function decodePreferences(raw: string | undefined): Preferences {
  return readPreferencesFile(raw, () => null).preferences;
}

/** Reads each field independently so one invalid preference does not reset the rest. */
function decodeFields(record: Record<string, unknown>, theme: ThemePreference): Preferences {
  return {
    theme,
    toolCallVisibility: fieldOr(
      ToolCallVisibility,
      record.toolCallVisibility,
      DEFAULT_PREFERENCES.toolCallVisibility,
    ),
    codeWordBreak: fieldOr(Schema.Boolean, record.codeWordBreak, DEFAULT_PREFERENCES.codeWordBreak),
    followUpBehavior: fieldOr(
      FollowUpBehavior,
      record.followUpBehavior,
      DEFAULT_PREFERENCES.followUpBehavior,
    ),
    composerEnterBehavior: fieldOr(
      ComposerEnterBehavior,
      record.composerEnterBehavior,
      DEFAULT_PREFERENCES.composerEnterBehavior,
    ),
    projectGroupingMode: fieldOr(
      SidebarProjectGroupingMode,
      record.projectGroupingMode,
      DEFAULT_PREFERENCES.projectGroupingMode,
    ),
    threadListFilters: fieldOr(
      ThreadListFilters,
      record.threadListFilters,
      DEFAULT_PREFERENCES.threadListFilters,
    ),
    threadSearchHistory: readSearchQueryHistory(record.threadSearchHistory),
    issueSavedViews: Array.isArray(record.issueSavedViews)
      ? record.issueSavedViews.filter(Schema.is(IssueSavedView))
      : DEFAULT_PREFERENCES.issueSavedViews,
    workingShelfEnabled: fieldOr(
      Schema.Boolean,
      record.workingShelfEnabled,
      DEFAULT_PREFERENCES.workingShelfEnabled,
    ),
    boringSidebarEnabled: fieldOr(
      Schema.Boolean,
      record.boringSidebarEnabled,
      DEFAULT_PREFERENCES.boringSidebarEnabled,
    ),
    useLastProjectForNewThreads: fieldOr(
      Schema.Boolean,
      record.useLastProjectForNewThreads,
      DEFAULT_PREFERENCES.useLastProjectForNewThreads,
    ),
    lastThreadProject: fieldOr(
      Schema.NullOr(ThreadProjectRef),
      record.lastThreadProject,
      DEFAULT_PREFERENCES.lastThreadProject,
    ),
    navigationTabOrder: decodeNavigationTabs(record.navigationTabOrder),
    hiddenNavigationTabs: decodeNavigationTabs(record.hiddenNavigationTabs),
    threadRowLayout: decodeThreadRowLayout(record.threadRowLayout),
    threadListWorkingShelfExpanded: fieldOr(
      Schema.Boolean,
      record.threadListWorkingShelfExpanded,
      DEFAULT_PREFERENCES.threadListWorkingShelfExpanded,
    ),
    threadListCollapsedProjectFolders: Array.isArray(record.threadListCollapsedProjectFolders)
      ? [
          ...new Set(
            record.threadListCollapsedProjectFolders.filter(
              (key): key is string => typeof key === "string" && key.length > 0,
            ),
          ),
        ]
      : DEFAULT_PREFERENCES.threadListCollapsedProjectFolders,
    threadListSnoozedShelfExpanded: fieldOr(
      Schema.Boolean,
      record.threadListSnoozedShelfExpanded,
      DEFAULT_PREFERENCES.threadListSnoozedShelfExpanded,
    ),
    threadListSettledShelfExpanded: fieldOr(
      Schema.Boolean,
      record.threadListSettledShelfExpanded,
      DEFAULT_PREFERENCES.threadListSettledShelfExpanded,
    ),
    workflowQuestionKind: fieldOr(
      Schema.NullOr(Schema.String),
      record.workflowQuestionKind,
      DEFAULT_PREFERENCES.workflowQuestionKind,
    ),
    hostPressureDismissals: Array.isArray(record.hostPressureDismissals)
      ? record.hostPressureDismissals.filter(Schema.is(HostPressureDismissal))
      : DEFAULT_PREFERENCES.hostPressureDismissals,
    microphones: Array.isArray(record.microphones)
      ? record.microphones.filter(Schema.is(MicrophoneEntrySchema))
      : DEFAULT_PREFERENCES.microphones,
    // The retired account setting defaulted to true, so it cannot opt this device in.
    agentNotificationsEnabled: record.agentNotificationsEnabled === true,
    agentActivityEnabled: record.agentActivityEnabled === true,
  };
}

export const encodePreferences = (
  preferences: Preferences,
  otherFields: Readonly<Record<string, unknown>> = {},
): string => JSON.stringify({ ...otherFields, ...encodeFields(preferences) });
