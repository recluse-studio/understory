import { useAtomValue } from "@effect/atom-react";
import {
  type ComposerEnvironmentCandidate,
  matchComposerEnvironmentItems,
  matchComposerThreadItems,
} from "@undrstrytools/client-runtime/composerThreadItems";
import { offersLinkedEnvironments } from "@undrstrytools/client-runtime/link-request";
import {
  formatComposerModelMention,
  rankComposerModelMentions,
} from "@undrstrytools/client-runtime/composer-model-mentions";
import {
  dedupeProviderSkillsByName,
  getProviderSkillsForSlashMenu,
  getProviderSlashCommandsForSlashMenu,
  isProviderSkillUserInvocable,
  type ProviderSkillSourceKind,
  resolveProviderSkillSourceKind,
  resolveProviderSkillsForCwd,
  resolveProviderSlashCommandsForCwd,
} from "@undrstrytools/client-runtime/providerSkills";
import {
  AuthFilesystemReadScope,
  type ComposerContextRecord,
  type EnvironmentId,
  type EnvironmentMachineKind,
  type ProjectSearchEntriesResult,
  resolveEnvironmentMachineKind,
  type ScopedThreadRef,
  type ServerProvider,
  type ServerProviderSkill,
  type ServerProviderSlashCommand,
} from "@undrstrytools/contracts";
import {
  formatComposerContextReference,
  threadContextRecord,
} from "@undrstrytools/shared/composerContextReferences";
import {
  type ComposerTrigger,
  type ComposerTriggerKind,
  serializeComposerFileLink,
} from "@undrstrytools/shared/composerTrigger";
import { sanitizeComposerContextLabel } from "@undrstrytools/shared/composerContextReferences";
import { formatProviderSkillDisplayName } from "@undrstrytools/shared/inlineSkills";
import {
  insertRankedSearchResult,
  normalizeSearchQuery,
  scoreQueryMatch,
} from "@undrstrytools/shared/searchRanking";
import { USAGE_LIMITS_COMMAND } from "@undrstrytools/shared/usageLimits";
import { AsyncResult, Atom } from "effect/reactivity";
import { msg } from "@undrstrytools/shared/en";
import { memo, useEffect, useState } from "react";
import { Platform } from "nitro-ui-core";
import { LiquidGlassView } from "nitro-ui-glass";
import { ScrollView, ScrollViewContent, Text, View } from "nitro-ui-renderer";

import { openModelPicker, useThreadPicks } from "../modelPicker/ModelPicker.tsx";
import type { ModelOption } from "../modelPicker/modelOptions.ts";
import { ProviderIcon } from "../modelPicker/ProviderIcon.tsx";
import { MACHINE_SYMBOLS } from "../settings/EnvironmentRows.tsx";
import { type MessageResolver, useMessages } from "../../i18n/messages.ts";
import { openAppLink } from "../../navigation/rootNavigation.ts";
import { addComposerDraftRecord, setFreshSessionPending } from "../../state/composerDrafts.ts";
import { environmentPresentations } from "../../state/environments.ts";
import { peerLinkEnvironment } from "../../state/peerLinks.ts";
import { projectEnvironment } from "../../state/projects.ts";
import { providerWorkspaceSnapshotRefresh } from "../../state/providerWorkspace.ts";
import { useEnvironmentScope } from "../../state/server.ts";
import {
  environmentProjects,
  environmentThreadDetails,
  environmentThreadShells,
} from "../../state/threads.ts";
import { fileIconName, Icon } from "../../ui/Icon.tsx";
import { Pressable } from "../../ui/Pressable.tsx";
import { type Theme, useTheme } from "../../ui/theme.ts";
import { showAlert } from "../../ui/uikit.ts";
import { useComposerLocalCommands } from "./composerLocalCommands.ts";

// apps/mobile's useComposerPathSearch.
const PATH_SEARCH_DEBOUNCE_MS = 200;
const PATH_SEARCH_LIMIT = 20;
const MAX_LIST_HEIGHT = 180;

type CommandItem =
  | {
      readonly id: string;
      readonly type: "model-picker";
      readonly label: string;
      readonly description: string;
    }
  | {
      readonly id: string;
      /** Undrstry's own commands, which the composer runs rather than sends. */
      readonly type: "command";
      readonly command: "side" | "btw" | "clear" | "usage";
      readonly label: string;
      readonly description: string;
    }
  | {
      readonly id: string;
      readonly type: "provider-slash-command";
      readonly command: ServerProviderSlashCommand;
      readonly label: string;
      readonly description: string;
    }
  | {
      readonly id: string;
      readonly type: "skill";
      readonly skill: ServerProviderSkill;
      readonly label: string;
      readonly description: string;
    }
  | {
      readonly id: string;
      readonly type: "path";
      readonly path: string;
      readonly kind: "file" | "directory";
      readonly label: string;
      readonly description: string;
    }
  | {
      readonly id: string;
      readonly type: "model";
      readonly option: ModelOption;
      readonly label: string;
      readonly description: string;
    }
  | {
      readonly id: string;
      readonly type: "thread";
      readonly thread: ScopedThreadRef;
      readonly label: string;
      readonly description: string;
    }
  | {
      readonly id: string;
      readonly type: "environment";
      readonly environmentId: EnvironmentId;
      readonly machine: EnvironmentMachineKind;
      readonly label: string;
      readonly description: string;
    };

/** Replaces the trigger's range of the draft with `replacement`. */
export type ComposerMenuEdit = (trigger: ComposerTrigger, replacement: string) => void;

const IDLE_REFRESH = Atom.make<unknown>(null);
const NO_PROJECT = Atom.make(null);
const NO_WORKTREE = Atom.make<string | null>(null);
const NO_ENTRIES = Atom.make(AsyncResult.initial<ProjectSearchEntriesResult, never>(false));
const NO_SHELLS = Atom.make([]);
const NO_PRESENTATIONS = Atom.make(new Map());
const NO_PEER_LINK_NAMES = Atom.make(
  AsyncResult.initial<{
    readonly links: ReadonlyArray<{
      readonly environmentId: EnvironmentId;
      readonly label: string;
    }>;
  }>(),
);

/** apps/mobile's composerSlashSkillSearch: lower is better, null when the skill does not match. */
function scoreSlashSkillQuery(skill: ServerProviderSkill, query: string): number | null {
  if (!skill.enabled) return null;
  const skillQuery =
    query === "skill" ? "" : query.startsWith("skill:") ? query.slice("skill:".length) : query;
  if (!skillQuery) return 0;
  const scores = [
    scoreQueryMatch({
      value: skill.name.toLowerCase(),
      query: skillQuery,
      exactBase: 0,
      prefixBase: 2,
      boundaryBase: 4,
      includesBase: 6,
      boundaryMarkers: ["-", "_", "/"],
    }),
    scoreQueryMatch({
      value: skill.displayName?.toLowerCase() ?? "",
      query: skillQuery,
      exactBase: 1,
      prefixBase: 3,
      boundaryBase: 5,
      includesBase: 7,
    }),
    scoreQueryMatch({
      value: skill.shortDescription?.toLowerCase() ?? "",
      query: skillQuery,
      exactBase: 20,
      prefixBase: 22,
      boundaryBase: 24,
      includesBase: 26,
    }),
    scoreQueryMatch({
      value: skill.description?.toLowerCase() ?? "",
      query: skillQuery,
      exactBase: 30,
      prefixBase: 32,
      boundaryBase: 34,
      includesBase: 36,
    }),
  ].filter((score): score is number => score !== null);
  return scores.length > 0 ? Math.min(...scores) : null;
}

function skillItem(skill: ServerProviderSkill, label: string): CommandItem {
  return {
    id: `skill:${skill.name}`,
    type: "skill",
    skill,
    label,
    description: skill.shortDescription ?? skill.description ?? "",
  };
}

type LocalCommands = ReturnType<typeof useComposerLocalCommands>;

/** `/`: apps/mobile's Undrstry and provider commands, then skills. */
function slashItems(input: {
  readonly trigger: ComposerTrigger;
  readonly provider: ServerProvider | null;
  readonly cwd: string | null;
  readonly hasThread: boolean;
  readonly local: LocalCommands;
  readonly resolve: MessageResolver;
}): CommandItem[] {
  const { resolve } = input;
  const query = input.trigger.query.toLowerCase();
  const items: CommandItem[] = "model".includes(query)
    ? [
        {
          id: "cmd:model",
          type: "model-picker",
          label: "/model",
          description: resolve(msg("Switch model")),
        },
      ]
    : [];
  const skills = input.provider ? resolveProviderSkillsForCwd(input.provider, input.cwd) : [];
  const visibleSkills = getProviderSkillsForSlashMenu(skills, true);
  const local = (command: "side" | "btw" | "clear" | "usage", description: string) => {
    if (command.includes(query)) {
      items.push({
        id: `cmd:${command}`,
        type: "command",
        command,
        label: `/${command}`,
        description,
      });
    }
  };
  // Providers expand commands only at the start of a message, and Undrstry's own run only there too.
  if (input.trigger.rangeStart === 0 && input.local.sideChatUnavailableReason === null) {
    local("side", resolve(msg("Ask a side question in a new side chat")));
    local("btw", resolve(msg("Same as /side")));
  }
  if (input.trigger.rangeStart === 0 && input.local.offersFreshSession) {
    local("clear", resolve(msg("Start a fresh session")));
  }
  if (input.trigger.rangeStart === 0 && input.provider) {
    const commands = getProviderSlashCommandsForSlashMenu(
      resolveProviderSlashCommandsForCwd(input.provider, input.cwd),
      visibleSkills,
    );
    for (const command of commands) {
      if (!command.name.toLowerCase().includes(query)) continue;
      if (command.name === "clear" && input.local.offersFreshSession) continue;
      // Opens the Usage tab; sent as text, the provider would not know it.
      if (command.name === USAGE_LIMITS_COMMAND.name) {
        if (input.local.offersUsageLimits) local("usage", command.description ?? "");
        continue;
      }
      if (command.name === "compact" && !input.local.hasCompactableConversation) continue;
      if (!input.hasThread && input.provider.driver === "codex" && command.name === "feedback") {
        continue;
      }
      items.push({
        id: `pcmd:${command.name}`,
        type: "provider-slash-command",
        command,
        label: `/${command.name}`,
        description: command.description ?? "",
      });
    }
  }
  const ranked = visibleSkills
    .flatMap((skill) => {
      const score = scoreSlashSkillQuery(skill, query);
      return score === null ? [] : [{ skill, score }];
    })
    .sort((left, right) => left.score - right.score)
    .map(({ skill }) => skillItem(skill, `skill:${skill.name}`));
  return [...items, ...ranked];
}

/** `$`: apps/mobile's skill ranking, 20 at most. */
function skillItems(trigger: ComposerTrigger, provider: ServerProvider | null, cwd: string | null) {
  const skills = dedupeProviderSkillsByName(
    (provider ? resolveProviderSkillsForCwd(provider, cwd) : []).filter(
      isProviderSkillUserInvocable,
    ),
  );
  const query = normalizeSearchQuery(trigger.query, { trimLeadingPattern: /^\p{Sc}+/u });
  if (!query) {
    return skills.slice(0, 20).map((skill) => skillItem(skill, skill.displayName ?? skill.name));
  }
  const ranked: Array<{ item: ServerProviderSkill; score: number; tieBreaker: string }> = [];
  for (const skill of skills) {
    const displayLabel = (skill.displayName ?? skill.name).toLowerCase();
    const scores = [
      scoreQueryMatch({
        value: skill.name.toLowerCase(),
        query,
        exactBase: 0,
        prefixBase: 2,
        boundaryBase: 4,
        includesBase: 6,
        fuzzyBase: 100,
        boundaryMarkers: ["-", "_", "/"],
      }),
      scoreQueryMatch({
        value: displayLabel,
        query,
        exactBase: 1,
        prefixBase: 3,
        boundaryBase: 5,
        includesBase: 7,
        fuzzyBase: 110,
      }),
      scoreQueryMatch({
        value: skill.shortDescription?.toLowerCase() ?? "",
        query,
        exactBase: 20,
        prefixBase: 22,
        boundaryBase: 24,
        includesBase: 26,
      }),
      scoreQueryMatch({
        value: skill.description?.toLowerCase() ?? "",
        query,
        exactBase: 30,
        prefixBase: 32,
        boundaryBase: 34,
        includesBase: 36,
      }),
    ].filter((score): score is number => score !== null);
    if (scores.length > 0) {
      insertRankedSearchResult(
        ranked,
        {
          item: skill,
          score: Math.min(...scores),
          tieBreaker: `${displayLabel}\u0000${skill.name}`,
        },
        20,
      );
    }
  }
  return ranked.map(({ item }) => skillItem(item, item.displayName ?? item.name));
}

/** `@` models: any ready provider's, as apps/mobile mentions them. */
function modelItems(
  options: ReadonlyArray<ModelOption>,
  providers: ReadonlyArray<ServerProvider>,
  query: string,
): CommandItem[] {
  const ready = new Set(
    providers
      .filter(
        (provider) =>
          provider.installed &&
          provider.status === "ready" &&
          provider.auth.status !== "unauthenticated" &&
          provider.availability !== "unavailable",
      )
      .map((provider) => provider.instanceId),
  );
  return rankComposerModelMentions(
    options.filter((option) => ready.has(option.selection.instanceId) && !option.isLegacy),
    query,
    (option) => ({
      name: option.label,
      driverKind: option.driver,
      providerDisplayName: option.providerLabel,
    }),
  ).map((option) => ({
    id: `model:${option.key}`,
    type: "model",
    option,
    label: option.label,
    description: option.providerLabel,
  }));
}

function replacementFor(item: CommandItem): string {
  switch (item.type) {
    case "command":
      return item.command === "side" || item.command === "btw" ? `/${item.command} ` : "";
    case "thread":
    case "environment":
      return "";
    case "path":
      return `${serializeComposerFileLink(item.path)} `;
    case "skill":
      return `$${item.skill.name} `;
    case "provider-slash-command":
      return `/${item.command.name} `;
    case "model":
      return `${formatComposerModelMention(item.option.selection.instanceId, item.option.selection.model)} `;
    case "model-picker":
      return "";
  }
}

/** The project's files matching an `@` query, debounced and only where the session reads files. */
function usePathSearch(environmentId: EnvironmentId, cwd: string | null, query: string | null) {
  const canReadFiles = useEnvironmentScope(environmentId, AuthFilesystemReadScope);
  const target = cwd === null || query === null ? null : `${cwd}\u0000${query.trim()}`;
  const [settled, setSettled] = useState(target);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(target), PATH_SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [target]);
  const [settledCwd, settledQuery] = settled?.split("\u0000") ?? [];
  const result = useAtomValue(
    canReadFiles && settledCwd !== undefined && settledQuery !== undefined
      ? projectEnvironment.searchEntries({
          environmentId,
          input: {
            cwd: settledCwd,
            query: settledQuery.slice(0, 256).replace(/[\uD800-\uDBFF]$/, ""),
            limit: PATH_SEARCH_LIMIT,
          },
        })
      : NO_ENTRIES,
  );
  const sameCheckout = settledCwd === cwd;
  return sameCheckout ? (AsyncResult.getOrElse(result, () => null)?.entries ?? []) : [];
}

const SKILL_SOURCE_SYMBOL: Record<ProviderSkillSourceKind, string> = {
  app: "square.grid.2x2",
  repo: "folder",
  project: "folder",
  personal: "person.crop.circle",
  system: "gearshape",
  other: "cube",
};

function ItemIcon(props: { readonly item: CommandItem; readonly theme: Theme }) {
  const { item, theme } = props;
  if (item.type === "model") return <ProviderIcon driver={item.option.driver} size={16} />;
  if (item.type === "thread") return <Icon name="text.bubble" size={14} color={theme.iconSubtle} />;
  if (item.type === "environment") {
    return <Icon name={MACHINE_SYMBOLS[item.machine]} size={14} color={theme.iconSubtle} />;
  }
  const name =
    item.type === "path"
      ? item.kind === "directory"
        ? "folder"
        : fileIconName(item.path)
      : item.type === "skill"
        ? SKILL_SOURCE_SYMBOL[resolveProviderSkillSourceKind(item.skill)]
        : "terminal";
  return <Icon name={name} size={item.type === "path" ? 16 : 14} color={theme.iconSubtle} />;
}

function groupLabel(
  kind: ComposerTriggerKind,
  items: ReadonlyArray<CommandItem>,
  resolve: MessageResolver,
): string | null {
  switch (kind) {
    case "slash-command":
      return resolve(msg("Commands"));
    case "skill":
      return resolve(msg("Skills"));
    case "path":
      return items.every((item) => item.type === "path")
        ? resolve(msg("Files"))
        : resolve(msg("Mentions"));
  }
}

function Row(props: {
  readonly item: CommandItem;
  readonly slashSkill: boolean;
  readonly onPress: () => void;
}) {
  const theme = useTheme();
  const { item } = props;
  return (
    <Pressable
      onPress={props.onPress}
      layout={{
        flexDirection: "row",
        alignItems: "center",
        gap: 10,
        paddingLeft: 14,
        paddingRight: 14,
        paddingTop: 10,
        paddingBottom: 10,
      }}
    >
      <ItemIcon item={item} theme={theme} />
      {props.slashSkill && item.type === "skill" ? (
        <View layout={{ flexDirection: "row", flexShrink: 0 }}>
          <Text fontSize={16} fontWeight="medium" color={theme.muted} numberOfLines={1}>
            skill:
          </Text>
          <Text fontSize={16} fontWeight="medium" color={theme.foreground} numberOfLines={1}>
            {formatProviderSkillDisplayName(item.skill)}
          </Text>
        </View>
      ) : (
        <Text
          fontSize={16}
          fontWeight="medium"
          color={theme.foreground}
          numberOfLines={1}
          layout={{ flexShrink: item.type === "thread" ? 1 : 0 }}
        >
          {item.label}
        </Text>
      )}
      {item.description === "" ? null : (
        <Text
          fontSize={13}
          color={theme.muted}
          numberOfLines={1}
          ellipsizeMode="tail"
          layout={{ flex: 1, minWidth: 0 }}
        >
          {item.description}
        </Text>
      )}
    </Pressable>
  );
}

function MenuPopover(props: {
  readonly threadRef: ScopedThreadRef;
  readonly draftKey: string;
  readonly trigger: ComposerTrigger;
  readonly provider: ServerProvider | null;
  readonly providers: ReadonlyArray<ServerProvider>;
  readonly options: ReadonlyArray<ModelOption>;
  readonly cwd: string | null;
  readonly hasThread: boolean;
  readonly local: LocalCommands;
  readonly mentionsEnvironments: boolean;
  readonly onEdit: ComposerMenuEdit;
}) {
  const theme = useTheme();
  const m = useMessages();
  const { trigger } = props;
  const environmentId = props.threadRef.environmentId;
  const pathEntries = usePathSearch(
    environmentId,
    trigger.kind === "path" ? props.cwd : null,
    trigger.kind === "path" ? trigger.query : null,
  );
  // Thread mentions rank by recency as of when the menu opened.
  const [now] = useState(() => Date.now());
  const shells = useAtomValue(
    trigger.kind === "path" && trigger.query.trim() !== ""
      ? environmentThreadShells.threadShellsAtom
      : NO_SHELLS,
  );
  const presentations = useAtomValue(
    trigger.kind === "path" && props.mentionsEnvironments
      ? environmentPresentations.presentationsAtom
      : NO_PRESENTATIONS,
  );
  const environments: ComposerEnvironmentCandidate[] = [...presentations].map(
    ([candidateId, presentation]) => ({
      environmentId: candidateId,
      label: presentation.entry.target.label,
      machine: resolveEnvironmentMachineKind(presentation.serverConfig),
    }),
  );
  const peerLinkNamesResult = useAtomValue(
    trigger.kind === "path" && props.mentionsEnvironments
      ? peerLinkEnvironment.names({ environmentId, input: {} })
      : NO_PEER_LINK_NAMES,
  );
  const linkedEnvironments = new Map<EnvironmentId, string>(
    (AsyncResult.getOrElse(peerLinkNamesResult, () => null)?.links ?? []).map((link) => [
      link.environmentId,
      link.label,
    ]),
  );
  const items: CommandItem[] =
    trigger.kind === "slash-command"
      ? slashItems({
          trigger,
          provider: props.provider,
          cwd: props.cwd,
          hasThread: props.hasThread,
          local: props.local,
          resolve: m,
        })
      : trigger.kind === "skill"
        ? skillItems(trigger, props.provider, props.cwd)
        : [
            ...matchComposerThreadItems(
              {
                shells,
                environmentId,
                linkedEnvironments,
                excludeThreadId: props.hasThread ? props.threadRef.threadId : null,
                query: trigger.query,
                now,
              },
              m,
            ),
            ...matchComposerEnvironmentItems(
              {
                environments,
                linkedEnvironments,
                environmentId,
                query: trigger.query,
              },
              m,
            ),
            ...modelItems(props.options, props.providers, trigger.query),
            ...pathEntries.map((entry): CommandItem => {
              const parts = entry.path.normalize("NFC").split("/");
              return {
                id: `path:${entry.path}`,
                type: "path",
                path: entry.path,
                kind: entry.kind,
                label: parts[parts.length - 1] ?? entry.path,
                description: parts.length > 1 ? parts.slice(0, -1).join("/") : "",
              };
            }),
          ];
  if (items.length === 0) return null;
  const label = groupLabel(trigger.kind, items, m)?.toLocaleUpperCase() ?? null;
  // Mentions put their chip in the text and the record it names in the draft's context.
  const attach = (record: ComposerContextRecord) => {
    if (!addComposerDraftRecord(props.draftKey, record)) {
      void showAlert(
        m(msg("Too many context items")),
        m(msg("Remove some context from the draft and try again.")),
      );
      return;
    }
    props.onEdit(trigger, `${formatComposerContextReference(record)} `);
  };
  const select = (item: CommandItem) => {
    switch (item.type) {
      case "thread": {
        const shell = shells.find(
          (candidate) =>
            candidate.environmentId === item.thread.environmentId &&
            candidate.id === item.thread.threadId,
        );
        if (shell) attach(threadContextRecord(item.thread, shell.title));
        return;
      }
      case "environment":
        attach({
          version: 1,
          kind: "environment",
          contextId: `environment_${item.environmentId}` as ComposerContextRecord["contextId"],
          label: sanitizeComposerContextLabel(item.label, "environment"),
          environmentId: item.environmentId,
        });
        return;
      default:
        break;
    }
    props.onEdit(trigger, replacementFor(item));
    if (item.type === "model-picker") openModelPicker(props.threadRef);
    if (item.type === "command" && item.command === "clear") {
      setFreshSessionPending(props.draftKey, true);
    }
    if (item.type === "command" && item.command === "usage") openAppLink({ kind: "usage" });
  };
  return (
    <View
      style={{
        cornerRadius: 16,
        ...(Platform.OS === "android"
          ? { background: theme.glassFallback, borderWidth: 1, borderColor: theme.border }
          : {}),
      }}
      layout={{ overflow: "hidden" }}
    >
      {Platform.OS === "android" ? null : (
        <LiquidGlassView
          effect="clear"
          tintColor={theme.glassSurface}
          interactive={false}
          isUserInteractionEnabled={false}
          layout={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
        />
      )}
      {label === null ? null : (
        <Text
          fontSize={12}
          fontWeight="bold"
          color={theme.muted}
          layout={{ paddingLeft: 14, paddingRight: 14, paddingTop: 10, paddingBottom: 4 }}
        >
          {label}
        </Text>
      )}
      <ScrollView layout={{ flex: undefined, maxHeight: MAX_LIST_HEIGHT }}>
        <ScrollViewContent>
          {items.map((item, index) => (
            <View key={item.id}>
              {index === 0 ? null : (
                <View layout={{ height: 0.5 }} style={{ background: theme.border }} />
              )}
              <Row
                item={item}
                slashSkill={trigger.kind === "slash-command" && item.type === "skill"}
                onPress={() => select(item)}
              />
            </View>
          ))}
        </ScrollViewContent>
      </ScrollView>
    </View>
  );
}

/** The project a composer's thread belongs to and the checkout its files and skills come from. */
export function useComposerWorkspace(threadRef: ScopedThreadRef, hasThread: boolean) {
  const picks = useThreadPicks(threadRef);
  const environmentId = threadRef.environmentId;
  const project = useAtomValue(
    picks.projectId
      ? environmentProjects.projectAtom({ environmentId, projectId: picks.projectId })
      : NO_PROJECT,
  );
  const worktree = useAtomValue(
    hasThread ? environmentThreadDetails.worktreePathAtom(threadRef) : NO_WORKTREE,
  );
  return { project, cwd: worktree ?? (project?.workspaceRoot || null) };
}

/**
 * apps/mobile's composer command menu: `/` commands and skills, `$` skills, `@` threads, machines,
 * models and files, in a glass popover above the composer. Mounted with the
 * composer so the provider's skills for this checkout are scanned before the first `/`; it
 * re-renders only when the trigger changes.
 */
export const ComposerCommandMenu = memo(
  function ComposerCommandMenu(props: {
    readonly threadRef: ScopedThreadRef;
    /** The composer's draft, which mention records join. */
    readonly draftKey: string;
    /** Null hides the popover. */
    readonly trigger: ComposerTrigger | null;
    /** Whether the composer is an existing thread's rather than a new-thread draft's. */
    readonly hasThread: boolean;
    /** Must keep its identity across renders. */
    readonly onEdit: ComposerMenuEdit;
  }) {
    const picks = useThreadPicks(props.threadRef);
    const local = useComposerLocalCommands(props.threadRef, props.hasThread);
    const environmentId = props.threadRef.environmentId;
    const { cwd } = useComposerWorkspace(props.threadRef, props.hasThread);
    const providers = picks.config?.providers ?? [];
    const provider =
      providers.find((candidate) => candidate.instanceId === picks.selection?.instanceId) ?? null;
    useAtomValue(
      cwd && provider
        ? providerWorkspaceSnapshotRefresh({ environmentId, instanceId: provider.instanceId, cwd })
        : IDLE_REFRESH,
    );
    if (props.trigger === null) return null;
    return (
      <MenuPopover
        threadRef={props.threadRef}
        draftKey={props.draftKey}
        trigger={props.trigger}
        provider={provider}
        providers={providers}
        options={picks.options}
        cwd={cwd}
        hasThread={props.hasThread}
        local={local}
        mentionsEnvironments={offersLinkedEnvironments(picks.config)}
        onEdit={props.onEdit}
      />
    );
  },
  (previous, next) =>
    previous.trigger === next.trigger &&
    previous.hasThread === next.hasThread &&
    previous.onEdit === next.onEdit &&
    previous.draftKey === next.draftKey &&
    previous.threadRef.environmentId === next.threadRef.environmentId &&
    previous.threadRef.threadId === next.threadRef.threadId,
);
