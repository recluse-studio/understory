import type { IssueCandidatesTarget } from "@undrstrytools/client-runtime/state/issues";
import type { DefaultBranchConfirmableAction } from "@undrstrytools/client-runtime/state/vcs";
import type {
  AssetResource,
  EnvironmentId,
  ProjectId,
  SourceControlProviderKind,
  ThreadId,
  TurnItemId,
} from "@undrstrytools/contracts";

/** The root stack: just the tabs. `Tabs` params open a screen in a tab's stack. */
export type RootRoutes = {
  Tabs:
    | {
        readonly screen: keyof TabRoutes;
        readonly params?: {
          readonly screen: keyof TabStackRoutes | keyof SettingsRoutes;
          readonly params?: object;
          /** `false` keeps the tab's root screen under `screen` when the tab first mounts. */
          readonly initial?: boolean;
        };
      }
    | undefined;
};

/** apps/mobile's Add project flow; the Chats and Settings stacks both hold it. */
export type AddProjectRoutes = {
  AddProject: { readonly environmentId?: EnvironmentId } | undefined;
  /** `source` is a forge kind or "url". */
  AddProjectRepository: { readonly environmentId: EnvironmentId; readonly source: string };
  AddProjectDestination: {
    readonly environmentId: EnvironmentId;
    readonly remoteUrl: string;
    readonly repositoryTitle: string;
    readonly repositoryName: string;
    /** Present when cloning to complete a thread handoff to this environment. */
    readonly handoff?: {
      readonly environmentId: EnvironmentId;
      readonly threadId: ThreadId;
      readonly turnItemId?: TurnItemId;
    };
    /** Prompt from a prompt-prefill link, carried into the new chat once the clone starts. */
    readonly prompt?: string;
  };
  AddProjectLocal: { readonly environmentId: EnvironmentId };
  AddProjectNew: { readonly environmentId?: EnvironmentId } | undefined;
};

/** Screens a tab pushes onto its own stack, so the tab bar stays (in the iPhone Duo's rail). */
export type DetailRoutes = AddProjectRoutes & {
  /** A new-thread draft (`state/newChat.ts`); its first message creates the thread. */
  NewChat: undefined;
  /** The draft's pickers: branch, the worktree's repository checklist, project and environment. */
  NewChatBranch: undefined;
  NewChatRepositories: undefined;
  NewChatProject: undefined;
  NewChatEnvironment: undefined;
  Thread: {
    readonly environmentId: EnvironmentId;
    readonly threadId: ThreadId;
    readonly title: string;
    readonly subtitle: string;
  };
  /** A shell of the thread's workspace; without `terminalId`, its running one or the default. */
  ThreadTerminal: {
    readonly environmentId: EnvironmentId;
    readonly threadId: ThreadId;
    readonly terminalId?: string;
  };
  /** apps/mobile's TerminalContextSheet: picks lines of captured output to attach to the draft. */
  ThreadTerminalOutput: {
    readonly environmentId: EnvironmentId;
    readonly threadId: ThreadId;
    readonly terminalId: string;
    readonly terminalLabel: string;
    readonly text: string;
  };
  /** The thread's working tree and branch changes, like apps/mobile's ReviewSheet. */
  ThreadReview: {
    readonly environmentId: EnvironmentId;
    readonly threadId: ThreadId;
  };
  /** An agent's HTML render full screen. */
  HtmlRender: {
    readonly environmentId: EnvironmentId;
    readonly threadId: ThreadId;
    readonly attachmentId: string;
    readonly title: string;
  };
  /** An MCP app full screen; the app itself is read from the stored tool call. */
  McpApp: {
    readonly environmentId: EnvironmentId;
    readonly threadId: ThreadId;
    readonly conversationThreadId?: ThreadId;
    readonly itemId: TurnItemId;
    readonly revision?: string;
    /** The app's server, for the title before the call loads. */
    readonly title: string;
  };
  /** The thread's server browser tabs, streamed; `tabId` picks one, else the latest. */
  ThreadBrowserPreview: {
    readonly environmentId: EnvironmentId;
    readonly threadId: ThreadId;
    readonly tabId?: string;
  };
  /** The thread's interactive iOS Simulator / Android Emulator streams. */
  ThreadDevicePreview: {
    readonly environmentId: EnvironmentId;
    readonly threadId: ThreadId;
    readonly deviceKey?: string;
  };
  /** An environment's localhost page in this device's webview, through its preview tunnel. */
  ThreadLocalPreview: { readonly environmentId: EnvironmentId; readonly url: string };
  /** apps/mobile's review comment sheet for the line selection the review screen holds. */
  ThreadReviewComment: { readonly environmentId: EnvironmentId; readonly threadId: ThreadId };
  /** A folder of the thread's workspace; `directory` is relative to it, the root when absent. */
  ThreadFiles: {
    readonly environmentId: EnvironmentId;
    readonly threadId: ThreadId;
    readonly directory?: string;
  };
  /** A file of the thread's workspace, relative to it or absolute. */
  ThreadFile: {
    readonly environmentId: EnvironmentId;
    readonly threadId: ThreadId;
    readonly path: string;
    /** A 1-based line the source opens at, selected, as a markdown file link names it. */
    readonly line?: number;
  };
  /** A file attached to one of the thread's messages. */
  ThreadAttachment: {
    readonly environmentId: EnvironmentId;
    readonly threadId: ThreadId;
    readonly attachment: {
      readonly id: string;
      readonly name: string;
      readonly mimeType: string;
      readonly sizeBytes: number;
    };
  };
  /** One image or a multi-image swipe gallery full screen, like apps/mobile's image preview. */
  ImagePreview: {
    readonly environmentId: EnvironmentId;
    readonly title: string;
  } & (
    | { readonly resource: AssetResource }
    /** A web image, such as one a message embeds. */
    | { readonly url: string }
    /** A multi-image swipeable pinch-to-zoom gallery. */
    | {
        readonly items: ReadonlyArray<
          { readonly title: string } & (
            | { readonly url: string }
            | { readonly resource: AssetResource }
          )
        >;
        readonly initialIndex?: number;
      }
  );
  /** apps/mobile's git overview sheet for the thread's checkout. */
  GitOverview: { readonly environmentId: EnvironmentId; readonly threadId: ThreadId };
  GitCommit: { readonly environmentId: EnvironmentId; readonly threadId: ThreadId };
  GitBranches: { readonly environmentId: EnvironmentId; readonly threadId: ThreadId };
  /** apps/mobile's GitConfirmSheet: `confirmAction` was asked for on the default branch. */
  GitConfirm: {
    readonly environmentId: EnvironmentId;
    readonly threadId: ThreadId;
    readonly confirmAction: DefaultBranchConfirmableAction;
  };
  ThreadAgents: { readonly environmentId: EnvironmentId; readonly threadId: ThreadId };
  ThreadBackgroundWork: { readonly environmentId: EnvironmentId; readonly threadId: ThreadId };
  ThreadHandoff: { readonly environmentId: EnvironmentId; readonly threadId: ThreadId };
  ThreadWorkspace: {
    readonly environmentId: EnvironmentId;
    readonly threadId: ThreadId;
    readonly mode: "project" | "scratch";
  };
  ThreadWorkspaceFolder: {
    readonly environmentId: EnvironmentId;
    readonly threadId: ThreadId;
    readonly mode: "directory" | "project-directory";
  };
  NativeChildWork: { readonly environmentId: EnvironmentId; readonly threadId: ThreadId };
  ThreadArrangement: undefined;
  /** apps/mobile's composer `/usage`: the limits behind the thread's current provider. */
  /** A linked environment's thread, read-only through `viaEnvironmentId`'s link. */
  LinkedThread: {
    readonly viaEnvironmentId: EnvironmentId;
    readonly environmentId: EnvironmentId;
    readonly threadId: ThreadId;
    readonly label: string;
    readonly title?: string;
  };
  Issue: {
    readonly environmentId: EnvironmentId;
    readonly projectId: ProjectId;
    readonly tracker: string;
    readonly host?: string;
    readonly scope: string;
    readonly issueKey: string;
    readonly title: string;
  };
  IssueEdit: Omit<DetailRoutes["Issue"], "title"> & { readonly field: "title" | "body" };
  IssueLabels: Omit<DetailRoutes["Issue"], "title">;
  IssueAssignees: Omit<DetailRoutes["Issue"], "title">;
  /** Searches the listed scopes' labels or people for the issue list's filter. */
  IssueFilterSearch: {
    readonly kind: "labels" | "assignee";
    readonly scopes: ReadonlyArray<IssueCandidatesTarget>;
  };
  /** Standalone Workflows runs list across connected environments. */
  Workflows: undefined;
  /** apps/mobile's WorkflowRun: one workflow run; `title` names it until the run loads. */
  WorkflowRun: {
    readonly environmentId: EnvironmentId;
    readonly runId: string;
    readonly title: string;
  };
  /** apps/mobile's WorkflowStep sheet: one step of a run, named by `title`. */
  WorkflowStep: {
    readonly environmentId: EnvironmentId;
    readonly runId: string;
    readonly step: string;
    readonly title: string;
  };
};

export type ServerSettingsPage = "threads" | "source-control" | "worktrees" | "maintenance";

export type SettingsRoutes = {
  Settings: undefined;
  Environments: undefined;
  Environment: { readonly environmentId: EnvironmentId };
  /** `pairingUrl` (from a pairing link) fills in the address and code. */
  AddEnvironment:
    | { readonly pairingUrl?: string; readonly expectedEnvironmentId?: EnvironmentId }
    | undefined;
  Notifications: undefined;
  General: undefined;
  Appearance: undefined;
  ThreadRows: undefined;
  NavigationTabs: undefined;
  Chat: undefined;
  Keyboard: undefined;
  Voice: undefined;
  VoiceModels: { readonly environmentId: EnvironmentId };
  CloudVoice: { readonly environmentId: EnvironmentId };
  Providers: undefined;
  ServerSettings: { readonly page: ServerSettingsPage };
  SourceControlProvider: {
    readonly environmentId: EnvironmentId;
    readonly kind: SourceControlProviderKind;
  };
  IssueTracker: {
    readonly environmentId: EnvironmentId;
    readonly tracker: string;
    readonly accountId?: string;
  };
  ScheduledTasks: undefined;
  ScheduledTask: { readonly environmentId: EnvironmentId; readonly taskId: string | null };
  ScheduledTaskBranch: undefined;
  ScheduledTaskThread: undefined;
  Projects: undefined;
  Project: { readonly groupKey: string };
  About: undefined;
  ClientStorage: undefined;
  Diagnostics: undefined;
  Licenses: undefined;
  LicenseDetail: { readonly entryKey: string };
  Labs: undefined;
  Archive: undefined;
  /** Overflow navigation tabs opened from the top of Settings when not pinned to the tab bar. */
  OverflowChats: undefined;
  OverflowIssues: undefined;
  OverflowUsage: undefined;
};

export type UsageRoutes = {
  Usage: undefined;
  UsageAccount: {
    readonly accountKey: string;
    readonly windowId: string;
    readonly windowKind: "session" | "weekly" | "monthly" | "other";
    readonly environmentIds: readonly string[] | null;
  };
};

export type TabStackRoutes = {
  Chats: undefined;
  IssueList: undefined;
} & DetailRoutes;

export type TabRoutes = {
  Chats: undefined;
  IssuesTab: undefined;
  UsageTab: undefined;
  SettingsTab: undefined;
};
