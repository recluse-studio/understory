import { MarkedText } from "../errors/translatable.ts";
import {
  PullRequestActivity,
  PullRequestPreview,
  PullRequestReviewGuideResult,
  PullRequestStack,
  PullRequestListResult,
  PullRequestChecks,
  PullRequestDiffResult,
  PullRequestChangeBreakdown,
  PullRequestFilesViewedResult,
  PullRequestLinkedThreadsResult,
  type EnvironmentId,
  type ProjectId,
  type PullRequestActionInput,
  type PullRequestListInput,
  type PullRequestListStatsInput,
  type PullRequestListStatsResult,
  type PullRequestUpdateInput,
  type PullRequestDetail,
  type PullRequestDiffInput,
  type PullRequestListEntry,
  type PullRequestRef,
  type PullRequestLabel,
  type PullRequestLabelCandidateList,
  type PullRequestRefreshEvent,
  type PullRequestRefreshRepository,
  type PullRequestRefreshScope,
  type PullRequestRefreshSignal,
  type PullRequestState,
  type PullRequestSubscribeRefreshesInput,
  PullRequestOperationError,
  PullRequestSummary,
  type ThreadPullRequestLink,
  type VcsStatusResult,
} from "@undrstrytools/contracts";
import * as Effect from "effect/Effect";
import * as Schema from "effect/Schema";
import * as Stream from "effect/Stream";
import { type QueryPersistence } from "./queryPersistence.ts";
import * as Option from "effect/Option";
import { AsyncResult, Atom, AtomRegistry } from "effect/reactivity";

import {
  type AtomCommand,
  createEnvironmentCommand,
  createEnvironmentSubscriptionAtomFamily,
  createEnvironmentQueryAtomFamily,
  queryPersistenceKey,
  type QueryAnswerHandler,
} from "./runtime.ts";
import * as PullRequestDiffLoader from "./pullRequestDiffHttp.ts";
import type { EnvironmentRegistry } from "../connection/registry.ts";
import { isStalePullRequestReply } from "../pullRequestReply.ts";
import { parsePullRequestQuery } from "../pullRequestQuery.ts";
import { sourceControlClients } from "../sourceControlClients.ts";
import { reuseUnchanged } from "./serverConfigProjection.ts";

export {
  type PullRequestDiffLoadError,
  PullRequestDiffCredentialRejectedError,
} from "./pullRequestDiffHttp.ts";
export * as PullRequestDiffLoader from "./pullRequestDiffHttp.ts";

/** @public Required to name the error in consumers' inferred pull request results. */
export class EnvironmentHttpConnectionNotReadyError extends Schema.TaggedError<EnvironmentHttpConnectionNotReadyError>()(
  "EnvironmentHttpConnectionNotReadyError",
  { message: Schema.String, i18nMessage: Schema.optionalKey(MarkedText) },
) {}

const _LINKED_PULL_REQUEST_IDLE_TTL_MS = 5_000;
export const PULL_REQUEST_ACTIVITY_STALE_TIME_MS = 60_000;

function normalizePullRequestQuery<A>(
  query: (target: { readonly environmentId: EnvironmentId; readonly input: PullRequestRef }) => A,
) {
  return ({
    environmentId,
    input: { projectId, host, repository, number, allowStale, expectedAccountId },
  }: Parameters<typeof query>[0]) =>
    query({
      environmentId,
      input: {
        projectId,
        ...(host === undefined ? {} : { host }),
        repository,
        number,
        ...(allowStale === undefined ? {} : { allowStale }),
        ...(expectedAccountId === undefined ? {} : { expectedAccountId }),
      },
    });
}

function writableQuery<A, E>(
  source: Atom.Atom<AsyncResult.AsyncResult<A, E>>,
  idleTtlMs = 5 * 60_000,
) {
  return Atom.writable(
    (get) => {
      const result = get(source);
      if (result._tag === "Success" && !result.waiting) return result;
      const previous = get.self<AsyncResult.AsyncResult<A, E>>();
      const value = Option.flatMap(previous, AsyncResult.value);
      if (Option.isNone(value)) return result;
      return result._tag === "Failure"
        ? AsyncResult.failureWithPrevious(result.cause, { previous, waiting: result.waiting })
        : AsyncResult.success<A, E>(value.value, result);
    },
    (context, value: AsyncResult.AsyncResult<A, E>) => context.setSelf(value),
    (refresh) => refresh(source),
  ).pipe(Atom.setIdleTTL(idleTtlMs));
}

function _writableQueryFamily<A, E>(
  family: (target: {
    readonly environmentId: EnvironmentId;
    readonly input: PullRequestRef;
  }) => Atom.Atom<AsyncResult.AsyncResult<A, E>>,
) {
  const writable = Atom.family((source: Atom.Atom<AsyncResult.AsyncResult<A, E>>) =>
    writableQuery(source),
  );
  return normalizePullRequestQuery((target) => writable(family(target)));
}

/** Restart pre-mutation reads before patching so they cannot restore stale values. */
function _updateCached<A, E>(
  registry: AtomRegistry.AtomRegistry,
  shown: Atom.Writable<AsyncResult.AsyncResult<A, E>>,
  update: (value: A) => A,
  refresh = false,
) {
  const atom = (uneditedReaders.get(shown) ?? shown) as typeof shown;
  if (refresh || registry.get(atom).waiting) registry.refresh(atom);
  registry.update(atom, AsyncResult.map(update));
}

interface ActionReplyPatch {
  /** The read this reader is waiting on, if any. */
  readonly pendingRead: (registry: AtomRegistry.AtomRegistry) => object | undefined;
  readonly apply: (
    registry: AtomRegistry.AtomRegistry,
    environmentId: EnvironmentId,
    reference: PullRequestRef,
    reply: PullRequestSummary | undefined,
    readsBeforeSend: ReadonlySet<object>,
  ) => Effect.Effect<void>;
}

// Module-wide so readers built by separate factories, such as linked summaries, are patched too.
const actionReplyPatches = new WeakMap<object, ActionReplyPatch>();

/** What a write in flight will change, shown by every reader until the host answers. */
export interface PullRequestPendingEdit {
  readonly reference: PullRequestRef;
  readonly state?: PullRequestState;
  readonly isDraft?: boolean;
  readonly autoMergeEnabled?: boolean;
  readonly title?: string;
  readonly body?: string;
  readonly labels?: {
    readonly applied: boolean;
    readonly labels: ReadonlyArray<PullRequestLabel>;
  };
}

type EditedField = "state" | "isDraft" | "autoMergeEnabled" | "title" | "body";

interface EditableReader {
  readonly environmentId: EnvironmentId;
  readonly concerns: (reference: PullRequestRef) => boolean;
  readonly edit: (
    value: never,
    edits: ReadonlyArray<PullRequestPendingEdit>,
    pending?: ReadonlyArray<PullRequestPendingEdit>,
  ) => unknown;
}

// Module-wide like the reply patches, so separately built readers see the same writes.
export const pullRequestPendingEditsAtom = Atom.family((_environmentId: EnvironmentId | null) =>
  Atom.make<ReadonlyArray<PullRequestPendingEdit>>([]).pipe(Atom.keepAlive),
);
const editableReaders = new WeakMap<object, EditableReader>();
const editedReaders = new WeakMap<object, object>();
const uneditedReaders = new WeakMap<object, object>();

const pendingEditsByPullRequest = Atom.family((key: string) => {
  const [environmentId, reference] = JSON.parse(key) as [EnvironmentId, PullRequestRef];
  return Atom.make((get) =>
    get(pullRequestPendingEditsAtom(environmentId)).filter((edit) =>
      samePullRequest(reference, edit.reference),
    ),
  ).pipe(
    Atom.withEquality(
      (previous: ReadonlyArray<PullRequestPendingEdit>, next) =>
        previous.length === next.length && previous.every((edit, index) => edit === next[index]),
    ),
  );
});
const noPendingEdits = Atom.make<ReadonlyArray<PullRequestPendingEdit>>([]);

export function pullRequestPendingEditsFor(
  environmentId: EnvironmentId | null,
  reference: PullRequestRef | null,
): Atom.Atom<ReadonlyArray<PullRequestPendingEdit>> {
  return environmentId === null || reference === null
    ? noPendingEdits
    : pendingEditsByPullRequest(JSON.stringify([environmentId, pullRequestReference(reference)]));
}

export function pullRequestHostAnswer<A>(reader: Atom.Atom<A>): Atom.Atom<A> {
  return (uneditedReaders.get(reader) ?? reader) as Atom.Atom<A>;
}

function loadedValue<A>(registry: AtomRegistry.AtomRegistry, atom: Atom.Atom<unknown>) {
  return Option.flatMap(registry.getNodes().get(atom)?.valueOption() ?? Option.none(), (result) =>
    AsyncResult.value(result as AsyncResult.AsyncResult<A, unknown>),
  );
}

function withEdit<T extends object>(
  value: T,
  edit: PullRequestPendingEdit,
  fields: ReadonlyArray<EditedField>,
): T {
  const held = value as Record<string, unknown>;
  const changed = fields.filter(
    (field) => edit[field] !== undefined && held[field] !== edit[field],
  );
  let next =
    changed.length === 0
      ? held
      : { ...held, ...Object.fromEntries(changed.map((field) => [field, edit[field]])) };
  if (edit.autoMergeEnabled === false && next.autoMergeMethod !== undefined) {
    const { autoMergeMethod: _disarmed, ...withoutAutoMerge } = next;
    next = withoutAutoMerge;
  }
  return next as T;
}

function withLabelEdit<T extends { readonly labels: ReadonlyArray<PullRequestLabel> }>(
  value: T,
  edit: PullRequestPendingEdit,
): T {
  if (edit.labels === undefined) return value;
  const { applied, labels: changed } = edit.labels;
  const names = new Set(changed.map((label) => label.name));
  const labels = applied
    ? [
        ...value.labels,
        ...changed.filter((label) => !value.labels.some((held) => held.name === label.name)),
      ]
    : value.labels.filter((label) => !names.has(label.name));
  return labels.length === value.labels.length ? value : { ...value, labels };
}

function _withLabelCandidateEdit(
  value: PullRequestLabelCandidateList,
  edit: PullRequestPendingEdit,
): PullRequestLabelCandidateList {
  if (edit.labels === undefined) return value;
  const { applied, labels } = edit.labels;
  let changed = false;
  const candidates = value.candidates.map((candidate) => {
    if (candidate.isApplied === applied || !labels.some((label) => label.name === candidate.name))
      return candidate;
    changed = true;
    return { ...candidate, isApplied: applied };
  });
  return changed ? { ...value, candidates } : value;
}

/**
 * The reader with every write in flight for its pull request applied. Writes go to the reader
 * underneath, so a refused edit never stays behind in what the host said.
 */
function editedQuery<A, E>(
  inner: Atom.Writable<AsyncResult.AsyncResult<A, E>>,
  reader: Omit<EditableReader, "edit"> & {
    readonly edit: (
      value: A,
      edits: ReadonlyArray<PullRequestPendingEdit>,
      pending?: ReadonlyArray<PullRequestPendingEdit>,
    ) => A;
  },
  idleTtlMs = 5 * 60_000,
): Atom.Writable<AsyncResult.AsyncResult<A, E>> {
  const existing = editedReaders.get(inner);
  if (existing !== undefined) return existing as Atom.Writable<AsyncResult.AsyncResult<A, E>>;
  const shown = Atom.writable(
    (get) => {
      const result = get(inner);
      const edits = get(pullRequestPendingEditsAtom(reader.environmentId)).filter((edit) =>
        reader.concerns(edit.reference),
      );
      const value = AsyncResult.value(result);
      if (Option.isNone(value)) return result;
      const next = reader.edit(value.value, edits);
      return next === value.value ? result : AsyncResult.map(result, () => next);
    },
    (context, value: AsyncResult.AsyncResult<A, E>) => context.set(inner, value),
    (refresh) => refresh(inner),
  ).pipe(Atom.setIdleTTL(idleTtlMs));
  editableReaders.set(inner, reader as EditableReader);
  editedReaders.set(inner, shown);
  uneditedReaders.set(shown, inner);
  return shown;
}

/** Shows the command's edit from the click until it settles, queued behind others or not. */
function _showWhileInFlight<Target extends { readonly environmentId: EnvironmentId }, A, E, C>(
  command: C & AtomCommand<Target, A, E>,
  editOf: (registry: AtomRegistry.AtomRegistry, target: Target) => PullRequestPendingEdit | null,
): C {
  return {
    ...command,
    run: (registry, target) =>
      Effect.suspend(() => {
        const edit = editOf(registry, target);
        if (edit === null) return command.run(registry, target);
        const edits = pullRequestPendingEditsAtom(target.environmentId);
        return Effect.acquireUseRelease(
          Effect.sync(() => registry.update(edits, (current) => [...current, edit])),
          () => command.run(registry, target),
          () =>
            Effect.sync(() =>
              registry.update(edits, (current) => current.filter((entry) => entry !== edit)),
            ),
        );
      }),
  } satisfies AtomCommand<Target, A, E>;
}

/** Keeps an accepted edit in loaded readers once it stops being in flight. */
function _settleEdit(
  registry: AtomRegistry.AtomRegistry,
  environmentId: EnvironmentId,
  edit: PullRequestPendingEdit | null,
  readsAfterWrite = false,
) {
  if (edit === null) return;
  const pending = registry.get(pullRequestPendingEditsAtom(environmentId));
  for (const atom of registry.getNodes().keys()) {
    const reader = typeof atom === "string" ? undefined : editableReaders.get(atom);
    if (reader?.environmentId !== environmentId || !reader.concerns(edit.reference)) continue;
    const shown = loadedValue<never>(registry, atom as Atom.Atom<unknown>);
    const writable = atom as Atom.Writable<AsyncResult.AsyncResult<never, unknown>>;
    const unchanged =
      Option.isSome(shown) && reader.edit(shown.value, [edit], pending) === shown.value;
    if (unchanged) continue;
    // A read still waiting may predate the write, unless the caller started it after the commit.
    if (!readsAfterWrite && registry.get(writable).waiting) registry.refresh(writable);
    if (Option.isNone(shown)) continue;
    registry.update(
      writable,
      AsyncResult.map((value) => reader.edit(value, [edit], pending) as never),
    );
  }
}

function pullRequestReference(input: PullRequestRef): PullRequestRef {
  const { projectId, host, repository, number, expectedAccountId } = input;
  return {
    projectId,
    ...(host === undefined ? {} : { host }),
    repository,
    number,
    ...(expectedAccountId === undefined ? {} : { expectedAccountId }),
  };
}

/** What an action changes, left out where only the host knows, as when a queue takes a merge. */
function _actionEdit(input: PullRequestActionInput): PullRequestPendingEdit | null {
  if (input.stackNumber !== undefined) return null;
  const reference = pullRequestReference(input);
  switch (input.action) {
    case "close":
      return { reference, state: "closed" };
    case "reopen":
      return { reference, state: "open" };
    case "ready":
      return { reference, isDraft: false };
    case "draft":
      return { reference, isDraft: true };
    case "enable-auto-merge":
      return { reference, autoMergeEnabled: true };
    case "disable-auto-merge":
      return { reference, autoMergeEnabled: false };
    default:
      return null;
  }
}

function _updateEdit(input: PullRequestUpdateInput): PullRequestPendingEdit | null {
  if (input.title === undefined && input.body === undefined) return null;
  return {
    reference: pullRequestReference(input),
    ...(input.title === undefined ? {} : { title: input.title }),
    ...(input.body === undefined ? {} : { body: input.body }),
  };
}

function samePullRequest(reader: PullRequestRef, acted: PullRequestRef) {
  return (
    reader.projectId === acted.projectId &&
    // A missing host is not a wildcard: one project can reach the same repository on two hosts.
    reader.host?.toLowerCase() === acted.host?.toLowerCase() &&
    reader.repository.toLowerCase() === acted.repository.toLowerCase() &&
    reader.number === acted.number &&
    reader.expectedAccountId === acted.expectedAccountId
  );
}

type PullRequestStatusOrder = Pick<PullRequestSummary, "state" | "updatedAt" | "observedAt">;

/** Positive when `incoming` is the newer answer: merged is final, then the host's date, then arrival. */
export function comparePullRequestSummaries(
  current: PullRequestStatusOrder,
  incoming: PullRequestStatusOrder,
): number {
  const merged = Number(incoming.state === "merged") - Number(current.state === "merged");
  if (merged !== 0) return merged;
  const updated = Date.parse(incoming.updatedAt) - Date.parse(current.updatedAt);
  if (updated !== 0) return updated;
  if (current.observedAt === undefined && incoming.observedAt === undefined) return 0;
  return (incoming.observedAt ?? -Infinity) - (current.observedAt ?? -Infinity);
}

export function newestPullRequestSummary(
  current: PullRequestSummary | null,
  observed: PullRequestSummary | null,
): PullRequestSummary | null {
  if (current === null) return observed;
  if (observed === null) return current;
  return comparePullRequestSummaries(current, observed) >= 0 ? observed : current;
}

export type ObservedPullRequestStatus = Pick<
  PullRequestSummary,
  "state" | "isDraft" | "title" | "updatedAt"
>;

/**
 * Overlays each saved link snapshot with a host answer at least as new, so a pull request that
 * merged since the thread last synced its links shows it. Returns `links` when nothing changes.
 */
export function reconcileThreadPullRequestSnapshots(
  links: ReadonlyArray<ThreadPullRequestLink>,
  observed: (link: ThreadPullRequestLink) => ObservedPullRequestStatus | undefined,
): ReadonlyArray<ThreadPullRequestLink> {
  let changed = false;
  const next = links.map((link) => {
    const snapshot = link.snapshot;
    const answer = observed(link);
    if (snapshot === null || answer === undefined) return link;
    // Undated snapshots still count, so a saved merged state is never replaced by an open one.
    const saved = {
      state: snapshot.state,
      updatedAt: snapshot.updatedAt ?? "1970-01-01T00:00:00.000Z",
    };
    if (comparePullRequestSummaries(saved, answer) < 0) return link;
    const isDraft = answer.isDraft ?? snapshot.isDraft;
    if (
      answer.state === snapshot.state &&
      isDraft === snapshot.isDraft &&
      answer.title === snapshot.title
    )
      return link;
    changed = true;
    return {
      ...link,
      snapshot: {
        ...snapshot,
        state: answer.state,
        isDraft,
        title: answer.title,
        updatedAt: answer.updatedAt,
      },
    };
  });
  return changed ? next : links;
}

export function applyPullRequestSummaryEdits(
  reference: PullRequestRef | null,
  summary: PullRequestSummary | null,
  edits: ReadonlyArray<PullRequestPendingEdit>,
): PullRequestSummary | null {
  if (reference === null || summary === null) return summary;
  return edits.reduce(
    (current, edit) =>
      samePullRequest(reference, edit.reference)
        ? withEdit(current, edit, ["state", "isDraft", "autoMergeEnabled", "title"])
        : current,
    summary,
  );
}

function pickDefined<T extends object, K extends keyof T>(
  source: T,
  keys: ReadonlyArray<K>,
): { [P in K]?: Exclude<T[P], undefined> } {
  const picked: { [P in K]?: T[P] } = {};
  for (const key of keys) if (source[key] !== undefined) picked[key] = source[key];
  return picked as { [P in K]?: Exclude<T[P], undefined> };
}

function listAccepts(input: PullRequestListInput, state: string, isDraft: boolean | undefined) {
  const draft = parsePullRequestQuery(input.query ?? "").filters.draft ?? input.filters?.draft;
  return (
    (input.state === "all" || input.state === state) &&
    (draft !== "only" || isDraft !== false) &&
    (draft !== "hide" || isDraft !== true)
  );
}

function listKeeps(
  input: PullRequestListInput,
  entry: PullRequestListEntry,
  pending: ReadonlyArray<PullRequestPendingEdit>,
) {
  if (listAccepts(input, entry.state, entry.isDraft)) return true;
  const edited = pending.reduce(
    (current, edit) =>
      samePullRequest(entry, edit.reference)
        ? withEdit(current, edit, ["state", "isDraft"])
        : current,
    entry,
  );
  return edited !== entry && listAccepts(input, edited.state, edited.isDraft);
}

/**
 * Listing rows with an action's reply applied, the same array when it changes none, and `refresh`
 * when the reply adds the pull request to a listing, which only a read can place.
 */
export function patchPullRequestListEntries<Entry extends PullRequestListEntry>(
  input: PullRequestListInput,
  entries: ReadonlyArray<Entry>,
  reference: PullRequestRef,
  reply: PullRequestSummary,
  pending: ReadonlyArray<PullRequestPendingEdit> = [],
): ReadonlyArray<Entry> | "refresh" {
  let found = false;
  let changed = false;
  const patched = entries.flatMap((entry): Entry[] => {
    if (!samePullRequest(entry, reference)) return [entry];
    found = true;
    if (isStalePullRequestReply(entry, reply)) return [entry];
    changed = true;
    const next = {
      ...entry,
      ...pickDefined(reply, [
        "title",
        "url",
        "author",
        "headBranch",
        "baseBranch",
        "state",
        "isDraft",
        "mergeability",
        "updatedAt",
      ]),
    };
    return listKeeps(input, next, pending) ? [next] : [];
  });
  if (!found) {
    return input.cursors === undefined && listAccepts(input, reply.state, reply.isDraft)
      ? "refresh"
      : entries;
  }
  return changed
    ? patched.sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
    : entries;
}

function editPullRequestListEntries<Entry extends PullRequestListEntry>(
  input: PullRequestListInput,
  entries: ReadonlyArray<Entry>,
  edits: ReadonlyArray<PullRequestPendingEdit>,
  pending = edits,
): ReadonlyArray<Entry> {
  let changed = false;
  const edited = entries.flatMap((entry): Entry[] => {
    const next = edits.reduce(
      (current, edit) =>
        samePullRequest(entry, edit.reference)
          ? withLabelEdit(withEdit(current, edit, ["state", "isDraft", "title"]), edit)
          : current,
      entry,
    );
    if (next === entry && listAccepts(input, next.state, next.isDraft)) return [entry];
    changed = true;
    return listKeeps(input, next, pending) ? [next] : [];
  });
  return changed ? edited : entries;
}

export function editHeldPullRequestListEntries<Entry extends PullRequestListEntry>(
  input: PullRequestListInput,
  entries: ReadonlyArray<Entry>,
  editsOf: (entry: Entry) => ReadonlyArray<PullRequestPendingEdit>,
  pending?: ReadonlyArray<PullRequestPendingEdit>,
): ReadonlyArray<Entry> {
  let changed = false;
  const shown = entries.flatMap((entry) => {
    const edits = editsOf(entry);
    const next = editPullRequestListEntries(input, [entry], edits, pending);
    if (next[0] !== entry) changed = true;
    return next;
  });
  return changed ? shown : entries;
}

export function heldPullRequestListEntriesAtom<Entry extends PullRequestListEntry>(
  environmentId: EnvironmentId,
  input: PullRequestListInput,
  entries: ReadonlyArray<Entry>,
) {
  return actionPatchedQuery(() => Atom.make(AsyncResult.success(entries)), {
    label: "pull-requests:held-list-entries",
    concerns: (_input: PullRequestListInput, reference) =>
      entries.some((entry) => samePullRequest(entry, reference)),
    edit: editPullRequestListEntries<Entry>,
    patch: patchPullRequestListEntries<Entry>,
  })({ environmentId, input });
}

function _patchListWithReply(
  input: PullRequestListInput,
  value: PullRequestListResult,
  reference: PullRequestRef,
  reply: PullRequestSummary,
  pending: ReadonlyArray<PullRequestPendingEdit>,
): PullRequestListResult | "refresh" {
  const entries = patchPullRequestListEntries(input, value.entries, reference, reply, pending);
  if (entries === "refresh") return entries;
  return entries === value.entries ? value : { ...value, entries };
}

/**
 * The query atom for one target, writable so an action's reply can replace what it shows. The
 * patch is saved and announced the way an answer would be, so cold starts and snapshots see it.
 */
function actionPatchedQuery<Input, A, E>(
  source: (target: {
    readonly environmentId: EnvironmentId;
    readonly input: Input;
  }) => Atom.Atom<AsyncResult.AsyncResult<A, E>>,
  options: {
    readonly label: string;
    readonly persistence?: QueryPersistence<A> | undefined;
    readonly onAnswer?: QueryAnswerHandler<Input, A> | undefined;
    readonly idleTtlMs?: number | undefined;
    readonly concerns: (input: Input, reference: PullRequestRef) => boolean;
    readonly patch: (
      input: Input,
      value: A,
      reference: PullRequestRef,
      reply: PullRequestSummary,
      pending: ReadonlyArray<PullRequestPendingEdit>,
    ) => A | "refresh";
    /** Fields the reply lacks also changed, so the patched value shows while a read fetches them. */
    readonly rereads?: (value: A, reply: PullRequestSummary) => boolean;
    /** Re-read when the host's reply did not carry the pull request. */
    readonly rereadWithoutReply?: boolean;
    /** False for reads the refresh stream does not restart; defaults to true. */
    readonly refreshedByServer?: (input: Input) => boolean;
    /** Shows a write in flight; absent where the reader holds nothing such a write changes. */
    readonly edit?: (
      input: Input,
      value: A,
      edits: ReadonlyArray<PullRequestPendingEdit>,
      pending?: ReadonlyArray<PullRequestPendingEdit>,
    ) => A;
  },
) {
  const writable = Atom.family((atom: Atom.Atom<AsyncResult.AsyncResult<A, E>>) =>
    writableQuery(atom, options.idleTtlMs),
  );
  return (target: { readonly environmentId: EnvironmentId; readonly input: Input }) => {
    const query = source(target);
    const atom = writable(query);
    const edit = options.edit;
    const reader =
      edit === undefined
        ? atom
        : editedQuery(
            atom,
            {
              environmentId: target.environmentId,
              concerns: (reference) => options.concerns(target.input, reference),
              edit: (value, edits, pending) => edit(target.input, value, edits, pending),
            },
            options.idleTtlMs,
          );
    if (actionReplyPatches.has(atom)) return reader;
    const pendingRead = (registry: AtomRegistry.AtomRegistry) => {
      const result = Option.getOrUndefined(
        registry.getNodes().get(query)?.valueOption() ?? Option.none(),
      ) as AsyncResult.AsyncResult<A, E> | undefined;
      return result?.waiting === true ? result : undefined;
    };
    actionReplyPatches.set(atom, {
      pendingRead,
      apply: Effect.fnUntraced(
        function* (registry, environmentId, reference, reply, readsBeforeSend) {
          if (environmentId !== target.environmentId || !options.concerns(target.input, reference))
            return;
          const pending = pendingRead(registry);
          // A read sent before the action may miss its result, and so may one sent before the host
          // committed. The server's post-commit refresh restarts that one, but not a read outside
          // its stream, whose re-read need not even show as waiting, so a mounted one the reply
          // changes restarts here.
          const unrefreshed = options.refreshedByServer?.(target.input) === false;
          const freshRead = pending !== undefined && !unrefreshed && !readsBeforeSend.has(pending);
          const reread = () => (freshRead ? undefined : registry.refresh(atom));
          if (reply === undefined) {
            return options.rereadWithoutReply === true ? reread() : undefined;
          }
          const shown = Option.flatMap(
            registry.getNodes().get(atom)?.valueOption() ?? Option.none(),
            (current: AsyncResult.AsyncResult<A, E>) => AsyncResult.value(current),
          );
          if (Option.isNone(shown)) return reread();
          const patched = options.patch(
            target.input,
            shown.value,
            reference,
            reply,
            registry.get(pullRequestPendingEditsAtom(environmentId)),
          );
          if (patched === "refresh") return reread();
          const lacking = options.rereads?.(shown.value, reply) === true;
          const next = reuseUnchanged(shown.value, patched);
          if (next === shown.value)
            return lacking || (unrefreshed && pending !== undefined) ? reread() : undefined;
          yield* options.onAnswer?.(target, next, registry) ?? Effect.void;
          const mounted = [atom, reader].some(
            (shownBy) => (registry.getNodes().get(shownBy)?.listeners.size ?? 0) > 0,
          );
          if (!freshRead && (pending !== undefined || lacking || (unrefreshed && mounted)))
            registry.refresh(atom);
          registry.update(
            atom,
            AsyncResult.map(() => next),
          );
          if (options.persistence !== undefined) {
            yield* options.persistence.save(
              environmentId,
              queryPersistenceKey(options.label, target.input),
              next,
            );
          }
        },
      ),
    });
    return reader;
  };
}

const PULL_REQUEST_REFRESH_LOG_LIMIT = 64;

export interface PullRequestRefreshLog {
  readonly latestRevision: number;
  readonly evictedRevision: number;
  readonly lastSignal: PullRequestRefreshEvent | undefined;
  readonly events: ReadonlyArray<PullRequestRefreshEvent>;
}

export const EMPTY_PULL_REQUEST_REFRESH_LOG: PullRequestRefreshLog = {
  latestRevision: 0,
  evictedRevision: 0,
  lastSignal: undefined,
  events: [],
};

export interface ScopedPullRequestRefreshState {
  readonly scannedRevision: number;
  readonly matchingRevision: number;
}

function normalizePullRequestRefreshSignal(
  signal: PullRequestRefreshSignal,
): PullRequestRefreshEvent {
  return typeof signal === "number" ? { revision: signal } : signal;
}

function samePullRequestRefreshScope(
  left: PullRequestRefreshScope | undefined,
  right: PullRequestRefreshScope | undefined,
): boolean {
  if (left === right) return true;
  if (left === undefined || right === undefined) return false;
  if (left.projectId !== right.projectId) return false;
  const leftProjectIds = left.projectIds;
  const rightProjectIds = right.projectIds;
  if (leftProjectIds !== rightProjectIds) {
    if (
      leftProjectIds === undefined ||
      rightProjectIds === undefined ||
      leftProjectIds.length !== rightProjectIds.length ||
      leftProjectIds.some((id, index) => id !== rightProjectIds[index])
    ) {
      return false;
    }
  }
  const leftRepos = left.repositories;
  const rightRepos = right.repositories;
  if (leftRepos !== rightRepos) {
    if (
      leftRepos === undefined ||
      rightRepos === undefined ||
      leftRepos.length !== rightRepos.length ||
      leftRepos.some(
        (repo, index) =>
          repo.host !== rightRepos[index]?.host ||
          repo.repository !== rightRepos[index]?.repository,
      )
    ) {
      return false;
    }
  }
  const leftRef = left.reference;
  const rightRef = right.reference;
  if (leftRef === rightRef) return true;
  if (leftRef === undefined || rightRef === undefined) return false;
  return (
    leftRef.projectId === rightRef.projectId &&
    leftRef.host === rightRef.host &&
    leftRef.repository === rightRef.repository &&
    leftRef.number === rightRef.number
  );
}

export function appendPullRequestRefreshLog(
  log: PullRequestRefreshLog,
  signal: PullRequestRefreshSignal,
): PullRequestRefreshLog {
  const raw = normalizePullRequestRefreshSignal(signal);
  // Some streams seed revision 0 before the first real refresh; preserve baseline 0 without fabricating revision 1.
  if (raw.revision === 0 && log.lastSignal === undefined && log.latestRevision === 0) {
    return log;
  }
  const previousSignal = log.lastSignal;
  // Quiet reconnect replays the same raw server signal; ignore it so mounted queries do not refetch.
  if (
    previousSignal !== undefined &&
    raw.revision === previousSignal.revision &&
    raw.streamId === previousSignal.streamId &&
    raw.reason === previousSignal.reason &&
    samePullRequestRefreshScope(raw.scope, previousSignal.scope)
  ) {
    return log;
  }
  // An initial signal past revision 1, stream generation change, revision gap, or reset means
  // earlier scopes may have been missed.
  const missedIntermediate =
    previousSignal === undefined
      ? raw.revision > 1
      : raw.streamId !== previousSignal.streamId ||
        raw.revision <= previousSignal.revision ||
        raw.revision > previousSignal.revision + 1;
  const nextRevision = raw.revision > log.latestRevision ? raw.revision : log.latestRevision + 1;
  const recorded: PullRequestRefreshEvent = missedIntermediate
    ? { revision: nextRevision }
    : nextRevision === raw.revision
      ? raw
      : { ...raw, revision: nextRevision };
  if (log.events.length >= PULL_REQUEST_REFRESH_LOG_LIMIT) {
    const dropCount = log.events.length - PULL_REQUEST_REFRESH_LOG_LIMIT + 1;
    const dropped = log.events[dropCount - 1];
    return {
      latestRevision: nextRevision,
      evictedRevision:
        dropped === undefined
          ? log.evictedRevision
          : Math.max(log.evictedRevision, dropped.revision),
      lastSignal: raw,
      events: [...log.events.slice(dropCount), recorded],
    };
  }
  return {
    latestRevision: nextRevision,
    evictedRevision: log.evictedRevision,
    lastSignal: raw,
    events: [...log.events, recorded],
  };
}

export function advanceScopedPullRequestRefreshState(
  previous: ScopedPullRequestRefreshState | undefined,
  log: PullRequestRefreshLog,
  matches: (event: PullRequestRefreshEvent) => boolean,
): ScopedPullRequestRefreshState {
  if (log.latestRevision === 0) {
    return previous ?? { scannedRevision: 0, matchingRevision: 0 };
  }
  if (previous === undefined) {
    let matching = 0;
    for (const event of log.events) {
      if (matches(event)) matching = event.revision;
    }
    return {
      scannedRevision: log.latestRevision,
      matchingRevision: matching === 0 ? log.evictedRevision : matching,
    };
  }
  if (log.latestRevision <= previous.scannedRevision) {
    return previous;
  }
  if (log.evictedRevision > previous.scannedRevision) {
    return {
      scannedRevision: log.latestRevision,
      matchingRevision: log.latestRevision,
    };
  }
  let matching = previous.matchingRevision;
  for (const event of log.events) {
    if (event.revision > previous.scannedRevision && matches(event)) {
      matching = event.revision;
    }
  }
  return {
    scannedRevision: log.latestRevision,
    matchingRevision: matching,
  };
}

function samePullRequestRepository(
  left: Pick<PullRequestRef, "host" | "repository">,
  right: Pick<PullRequestRef, "host" | "repository">,
): boolean {
  const leftRepo = left.repository.toLowerCase();
  const rightRepo = right.repository.toLowerCase();
  const leftHost = left.host?.toLowerCase();
  const rightHost = right.host?.toLowerCase();
  if (
    leftRepo === rightRepo &&
    (leftHost === undefined || rightHost === undefined || leftHost === rightHost)
  ) {
    return true;
  }
  if (leftHost !== undefined && rightHost !== undefined) {
    return (
      sourceControlClients.canonicalRepositoryKey(`${leftHost}/${leftRepo}`) ===
      sourceControlClients.canonicalRepositoryKey(`${rightHost}/${rightRepo}`)
    );
  }
  return false;
}

function scopeMatchesRepository(
  repositories: ReadonlyArray<PullRequestRefreshRepository>,
  target: Pick<PullRequestRef, "host" | "repository">,
): boolean {
  return repositories.some((entry) => samePullRequestRepository(entry, target));
}

function scopeMatchesProject(
  scope: PullRequestRefreshScope,
  projectId: ProjectId,
  resolvedProjectId?: ProjectId,
): boolean {
  if (scope.projectIds !== undefined) {
    return (
      scope.projectIds.includes(projectId) ||
      (resolvedProjectId !== undefined && scope.projectIds.includes(resolvedProjectId))
    );
  }
  if (scope.projectId !== undefined) {
    return (
      scope.projectId === projectId ||
      (resolvedProjectId !== undefined && scope.projectId === resolvedProjectId)
    );
  }
  return true;
}

function scopeMatchesUnknownServingHost(
  scope: PullRequestRefreshScope,
  target: Pick<PullRequestRef, "host">,
): boolean {
  if (target.host === undefined) return false;
  if (scope.repositories === undefined || scope.repositories.length === 0) {
    return true;
  }
  const targetHost = target.host.toLowerCase();
  return scope.repositories.some((entry) => entry.host.toLowerCase() === targetHost);
}

export function pullRequestRefreshMatchesRef(
  event: PullRequestRefreshEvent,
  target: PullRequestRef,
  resolvedProjectId?: ProjectId,
): boolean {
  const scope = event.scope;
  if (scope === undefined) return true;
  if (scope.reference !== undefined) {
    if (scope.reference.number !== target.number) return false;
    if (samePullRequestRepository(scope.reference, target)) {
      return true;
    }
    return scope.repositories !== undefined && scopeMatchesRepository(scope.repositories, target);
  }
  if (scope.repositories !== undefined && scopeMatchesRepository(scope.repositories, target)) {
    return true;
  }
  if (scope.projectIds !== undefined || scope.projectId !== undefined) {
    if (scopeMatchesProject(scope, target.projectId, resolvedProjectId)) {
      return true;
    }
    // Without a known serving project, cross-project reads can route through any same-host checkout.
    if (resolvedProjectId === undefined) {
      return scopeMatchesUnknownServingHost(scope, target);
    }
    return false;
  }
  return true;
}

export function pullRequestRefreshMatchesStack(
  event: PullRequestRefreshEvent,
  target: PullRequestRef,
  resolvedProjectId?: ProjectId,
): boolean {
  const scope = event.scope;
  if (scope === undefined) return true;
  if (scope.reference !== undefined) {
    if (
      samePullRequestRepository(scope.reference, target) ||
      (scope.repositories !== undefined && scopeMatchesRepository(scope.repositories, target))
    ) {
      return true;
    }
    if (scope.projectIds !== undefined) {
      return (
        scope.projectIds.includes(target.projectId) ||
        (resolvedProjectId !== undefined && scope.projectIds.includes(resolvedProjectId))
      );
    }
    return (
      scope.reference.projectId === target.projectId ||
      (resolvedProjectId !== undefined && scope.reference.projectId === resolvedProjectId)
    );
  }
  if (scope.repositories !== undefined && scopeMatchesRepository(scope.repositories, target)) {
    return true;
  }
  if (scope.projectIds !== undefined || scope.projectId !== undefined) {
    if (scopeMatchesProject(scope, target.projectId, resolvedProjectId)) {
      return true;
    }
    // Without a known serving project, cross-project reads can route through any same-host checkout.
    if (resolvedProjectId === undefined) {
      return scopeMatchesUnknownServingHost(scope, target);
    }
    return false;
  }
  return true;
}

export function pullRequestRefreshMatchesList(
  event: PullRequestRefreshEvent,
  input: Pick<PullRequestListInput, "projectId" | "projectIds" | "host">,
): boolean {
  // Plain non-push turns leave server `listingsEpoch` untouched, so re-reading lists only re-transfers cached bytes.
  if (event.reason === "turn") return false;
  const scope = event.scope;
  if (scope === undefined) return true;
  if (input.host !== undefined) {
    const inputHost = input.host.toLowerCase();
    if (scope.repositories !== undefined && scope.repositories.length > 0) {
      if (!scope.repositories.some((repo) => repo.host.toLowerCase() === inputHost)) {
        return false;
      }
    } else if (
      scope.reference?.host !== undefined &&
      scope.reference.host.toLowerCase() !== inputHost
    ) {
      return false;
    }
  }
  if (scope.projectIds !== undefined) {
    if (input.projectId !== undefined && !scope.projectIds.includes(input.projectId)) {
      return false;
    }
    if (
      input.projectIds !== undefined &&
      !input.projectIds.some((id) => scope.projectIds!.includes(id))
    ) {
      return false;
    }
    return true;
  }
  // Without full repository membership from the server, another checkout may share this reference's repo.
  if (scope.reference !== undefined) {
    return true;
  }
  const projectId = scope.projectId;
  if (projectId === undefined) return true;
  if (input.projectId !== undefined && input.projectId !== projectId) {
    return false;
  }
  if (input.projectIds !== undefined && !input.projectIds.includes(projectId)) {
    return false;
  }
  return true;
}

export function pullRequestRefreshMatchesListStats(
  event: PullRequestRefreshEvent,
  input: Pick<PullRequestListStatsInput, "refs">,
  resolveProjectId?: (ref: PullRequestRef) => ProjectId | undefined,
): boolean {
  if (input.refs.length === 0) return false;
  if (event.scope === undefined) return true;
  return input.refs.some((ref) =>
    // listStats only queries each ref's own project checkout, never cross-project host fallback.
    pullRequestRefreshMatchesRef(event, ref, resolveProjectId?.(ref) ?? ref.projectId),
  );
}

type PullRequestRefreshLogFamily = (target: {
  readonly environmentId: EnvironmentId;
  readonly input: PullRequestSubscribeRefreshesInput;
}) => Atom.Atom<AsyncResult.AsyncResult<PullRequestRefreshLog, unknown>>;

type PullRequestRefreshRevisionFamily = (target: {
  readonly environmentId: EnvironmentId;
  readonly input: PullRequestSubscribeRefreshesInput;
}) => Atom.Atom<AsyncResult.AsyncResult<number, unknown>>;

const refreshLogsByFamily = new WeakMap<object, PullRequestRefreshLogFamily>();
const servingProjectsByFamily = new WeakMap<object, Map<string, ProjectId>>();
const SERVING_PROJECT_CACHE_LIMIT = 512;

function servingProjectsFor(refreshes: PullRequestRefreshRevisionFamily): Map<string, ProjectId> {
  let map = servingProjectsByFamily.get(refreshes);
  if (map === undefined) {
    map = new Map<string, ProjectId>();
    servingProjectsByFamily.set(refreshes, map);
  }
  return map;
}

function _recordServingProject(
  refreshes: PullRequestRefreshRevisionFamily,
  environmentId: EnvironmentId,
  input: PullRequestRef,
  resolvedProjectId: ProjectId | undefined,
): void {
  const map = servingProjectsFor(refreshes);
  const key = refRefreshKey(environmentId, input);
  map.delete(key);
  if (resolvedProjectId === undefined) return;
  map.set(key, resolvedProjectId);
  if (map.size > SERVING_PROJECT_CACHE_LIMIT) {
    const oldest = map.keys().next().value;
    if (oldest !== undefined) map.delete(oldest);
  }
}

function refRefreshKey(environmentId: EnvironmentId, input: PullRequestRef): string {
  return JSON.stringify([
    environmentId,
    {
      projectId: input.projectId,
      ...(input.host === undefined ? {} : { host: input.host.toLowerCase() }),
      repository: input.repository.toLowerCase(),
      number: input.number,
    },
  ]);
}

function listRefreshKey(environmentId: EnvironmentId, input: PullRequestListInput): string {
  return JSON.stringify([
    environmentId,
    {
      ...(input.projectId === undefined ? {} : { projectId: input.projectId }),
      ...(input.projectIds === undefined ? {} : { projectIds: input.projectIds }),
      ...(input.host === undefined ? {} : { host: input.host.toLowerCase() }),
    },
  ]);
}

function listStatsRefreshKey(
  environmentId: EnvironmentId,
  input: PullRequestListStatsInput,
): string {
  return JSON.stringify([
    environmentId,
    {
      refs: input.refs.map((ref) => ({
        projectId: ref.projectId,
        ...(ref.host === undefined ? {} : { host: ref.host.toLowerCase() }),
        repository: ref.repository.toLowerCase(),
        number: ref.number,
      })),
    },
  ]);
}

function createScopedRefreshAtom<Input>(
  refreshes: PullRequestRefreshRevisionFamily,
  label: string,
  keyOf: (environmentId: EnvironmentId, input: Input) => string,
  matches: (environmentId: EnvironmentId, input: Input, event: PullRequestRefreshEvent) => boolean,
): (target: { readonly environmentId: EnvironmentId; readonly input: Input }) => Atom.Atom<number> {
  const refreshLog = refreshLogsByFamily.get(refreshes);
  if (refreshLog === undefined) {
    const fallback = Atom.family((environmentId: EnvironmentId) =>
      Atom.make((get) =>
        AsyncResult.getOrElse(get(refreshes({ environmentId, input: {} })), () => 0),
      ).pipe(Atom.setIdleTTL(5 * 60_000)),
    );
    return ({ environmentId }) => fallback(environmentId);
  }
  const states = Atom.family((key: string) => {
    const [environmentId, input] = JSON.parse(key) as [EnvironmentId, Input];
    const logAtom = refreshLog({ environmentId, input: { scoped: true } });
    return Atom.make((get): ScopedPullRequestRefreshState => {
      const previous = Option.getOrUndefined(get.self<ScopedPullRequestRefreshState>());
      const result = get(logAtom);
      if (result._tag !== "Success") {
        return previous ?? { scannedRevision: 0, matchingRevision: 0 };
      }
      return advanceScopedPullRequestRefreshState(previous, result.value, (event) =>
        matches(environmentId, input, event),
      );
    }).pipe(Atom.setIdleTTL(5 * 60_000));
  });
  const revisions = Atom.family((key: string) => {
    const stateAtom = states(key);
    return Atom.make((get) => get(stateAtom).matchingRevision).pipe(
      Atom.setIdleTTL(5 * 60_000),
      Atom.withLabel(`${label}:${key}`),
    );
  });
  return (target) => revisions(keyOf(target.environmentId, target.input));
}

function _refRefreshTriggerFor(refreshes: PullRequestRefreshRevisionFamily) {
  const servingProjects = servingProjectsFor(refreshes);
  return createScopedRefreshAtom<PullRequestRef>(
    refreshes,
    "environment-data:pull-requests:refresh:ref",
    refRefreshKey,
    (environmentId, target, event) =>
      pullRequestRefreshMatchesRef(
        event,
        target,
        servingProjects.get(refRefreshKey(environmentId, target)),
      ),
  );
}

function _stackRefreshTriggerFor(refreshes: PullRequestRefreshRevisionFamily) {
  const servingProjects = servingProjectsFor(refreshes);
  return createScopedRefreshAtom<PullRequestRef>(
    refreshes,
    "environment-data:pull-requests:refresh:stack",
    refRefreshKey,
    (environmentId, target, event) =>
      pullRequestRefreshMatchesStack(
        event,
        target,
        servingProjects.get(refRefreshKey(environmentId, target)),
      ),
  );
}

function _listRefreshTriggerFor(refreshes: PullRequestRefreshRevisionFamily) {
  return createScopedRefreshAtom<PullRequestListInput>(
    refreshes,
    "environment-data:pull-requests:refresh:list",
    listRefreshKey,
    (_environmentId, input, event) => pullRequestRefreshMatchesList(event, input),
  );
}

function _listStatsRefreshTriggerFor(refreshes: PullRequestRefreshRevisionFamily) {
  const servingProjects = servingProjectsFor(refreshes);
  return createScopedRefreshAtom<PullRequestListStatsInput>(
    refreshes,
    "environment-data:pull-requests:refresh:list-stats",
    listStatsRefreshKey,
    (environmentId, input, event) =>
      pullRequestRefreshMatchesListStats(event, input, (ref) =>
        servingProjects.get(refRefreshKey(environmentId, ref)),
      ),
  );
}

const pullRequestsRemovedError = () =>
  Effect.fail(
    new PullRequestOperationError({
      operation: "removed",
      detail: "Pull request workbench has been removed.",
    }),
  );

function makePullRequestRefreshAtomFamily<R, E>(
  runtime: Atom.AtomRuntime<EnvironmentRegistry | R, E>,
) {
  const refreshLog = createEnvironmentSubscriptionAtomFamily(runtime, {
    label: "environment-data:pull-requests:turn-refreshes",
    subscribe: (_input: PullRequestSubscribeRefreshesInput) =>
      Stream.make(EMPTY_PULL_REQUEST_REFRESH_LOG),
  });
  const revisionsByEnvironment = Atom.family((environmentId: EnvironmentId) =>
    Atom.make((get) =>
      AsyncResult.map(
        get(refreshLog({ environmentId, input: { scoped: true } })),
        (log) => log.latestRevision,
      ),
    ).pipe(Atom.setIdleTTL(5 * 60_000)),
  );
  const refreshes = (target: {
    readonly environmentId: EnvironmentId;
    readonly input: PullRequestSubscribeRefreshesInput;
  }) => revisionsByEnvironment(target.environmentId);
  refreshLogsByFamily.set(refreshes, refreshLog);
  return refreshes;
}

const refreshFamiliesByRuntime = new WeakMap<
  object,
  ReturnType<typeof makePullRequestRefreshAtomFamily>
>();

function createPullRequestRefreshAtomFamily<R, E>(
  runtime: Atom.AtomRuntime<EnvironmentRegistry | R, E>,
): ReturnType<typeof makePullRequestRefreshAtomFamily<R, E>> {
  const existing = refreshFamiliesByRuntime.get(runtime);
  if (existing) return existing as ReturnType<typeof makePullRequestRefreshAtomFamily<R, E>>;
  const refreshes = makePullRequestRefreshAtomFamily(runtime);
  refreshFamiliesByRuntime.set(runtime, refreshes);
  return refreshes;
}

function makeLinkedThreadRefreshesAtomFamily<R, E>(
  _runtime: Atom.AtomRuntime<EnvironmentRegistry | R, E>,
) {
  const revision = Atom.family((environmentId: EnvironmentId) =>
    Atom.make<string | null>(null).pipe(
      Atom.withLabel(`environment-data:linked-thread-refreshes:revision:${environmentId}`),
    ),
  );
  return (environmentId: EnvironmentId) => revision(environmentId);
}

const linkedThreadRefreshFamiliesByRuntime = new WeakMap<
  object,
  ReturnType<typeof makeLinkedThreadRefreshesAtomFamily>
>();

export function createLinkedThreadRefreshesAtomFamily<R, E>(
  runtime: Atom.AtomRuntime<EnvironmentRegistry | R, E>,
): ReturnType<typeof makeLinkedThreadRefreshesAtomFamily<R, E>> {
  const existing = linkedThreadRefreshFamiliesByRuntime.get(runtime);
  if (existing) {
    return existing as ReturnType<typeof makeLinkedThreadRefreshesAtomFamily<R, E>>;
  }
  const family = makeLinkedThreadRefreshesAtomFamily(runtime);
  linkedThreadRefreshFamiliesByRuntime.set(runtime, family);
  return family;
}

export function createLinkedPullRequestSummaryAtomFamily<R, E>(
  runtime: Atom.AtomRuntime<EnvironmentRegistry | R, E>,
  _refreshes = createPullRequestRefreshAtomFamily(runtime),
  _onAnswer?: QueryAnswerHandler<PullRequestRef, PullRequestSummary>,
) {
  return normalizePullRequestQuery(
    createEnvironmentQueryAtomFamily(runtime, {
      label: "environment-data:pull-requests:summary",
      execute: (
        _input: PullRequestRef,
      ): Effect.Effect<PullRequestSummary, PullRequestOperationError> => pullRequestsRemovedError(),
    }),
  );
}

export interface PullRequestAnswerHandlers {
  readonly list?: QueryAnswerHandler<PullRequestListInput, PullRequestListResult>;
  readonly listStats?: QueryAnswerHandler<PullRequestListStatsInput, PullRequestListStatsResult>;
  readonly detail?: QueryAnswerHandler<PullRequestRef, PullRequestDetail>;
  readonly preview?: QueryAnswerHandler<PullRequestRef, PullRequestPreview>;
  readonly checks?: QueryAnswerHandler<PullRequestRef, PullRequestChecks>;
  readonly stack?: QueryAnswerHandler<PullRequestRef, PullRequestStack | null>;
}

export function createPullRequestStackAtomFamily<R, E>(
  runtime: Atom.AtomRuntime<EnvironmentRegistry | R, E>,
  _refreshes = createPullRequestRefreshAtomFamily(runtime),
  _onAnswer?: QueryAnswerHandler<PullRequestRef, PullRequestStack | null>,
) {
  const stack = normalizePullRequestQuery(
    createEnvironmentQueryAtomFamily(runtime, {
      label: "environment-data:pull-requests:stack",
      execute: (
        _input: PullRequestRef,
      ): Effect.Effect<PullRequestStack | null, PullRequestOperationError> => Effect.succeed(null),
    }),
  );
  const answered = (_target: {
    readonly environmentId: EnvironmentId;
    readonly input: PullRequestRef;
  }) => Atom.make(false);
  return Object.assign(stack, { answered });
}

export function pullRequestDetailToVcsStatus(
  detail: PullRequestDetail | PullRequestSummary,
): NonNullable<VcsStatusResult["pr"]> {
  return {
    number: detail.number,
    title: detail.title,
    url: detail.url,
    baseRef: detail.baseBranch,
    headRef: detail.headBranch,
    state: detail.state,
    ...(detail.isDraft === true ? { isDraft: true } : {}),
    updatedAt: detail.updatedAt,
  };
}

export function createPullRequestEnvironmentAtoms<R, E>(
  runtime: Atom.AtomRuntime<
    EnvironmentRegistry | PullRequestDiffLoader.PullRequestDiffLoader | R,
    E
  >,
  _onAnswer: PullRequestAnswerHandlers = {},
) {
  const refreshes = createPullRequestRefreshAtomFamily(runtime);
  const refreshesForRef = normalizePullRequestQuery((target) =>
    refreshes({ environmentId: target.environmentId, input: {} }),
  );
  const makeRemovedQuery = <Input, A>(label: string) =>
    createEnvironmentQueryAtomFamily(runtime, {
      label,
      execute: (_input: Input): Effect.Effect<A, PullRequestOperationError> =>
        pullRequestsRemovedError(),
    });
  const makeRemovedCommand = <Input, A>(label: string) =>
    createEnvironmentCommand(runtime, {
      label,
      execute: (_input: Input): Effect.Effect<A, PullRequestOperationError> =>
        pullRequestsRemovedError(),
    });
  const detail = normalizePullRequestQuery(
    makeRemovedQuery<PullRequestRef, PullRequestDetail>("environment-data:pull-requests:detail"),
  );
  const detailReadVersion = (_target: {
    readonly environmentId: EnvironmentId;
    readonly input: PullRequestRef;
  }) => Atom.make(0);
  const preview = normalizePullRequestQuery(
    makeRemovedQuery<PullRequestRef, PullRequestPreview>("environment-data:pull-requests:preview"),
  );
  const previewCard = normalizePullRequestQuery(
    makeRemovedQuery<PullRequestRef, PullRequestPreview>(
      "environment-data:pull-requests:preview-card",
    ),
  );
  const checks = normalizePullRequestQuery(
    makeRemovedQuery<PullRequestRef, PullRequestChecks>("environment-data:pull-requests:checks"),
  );
  const activity = normalizePullRequestQuery(
    makeRemovedQuery<PullRequestRef, PullRequestActivity>(
      "environment-data:pull-requests:activity",
    ),
  );
  const reviewGuide = normalizePullRequestQuery(
    makeRemovedQuery<PullRequestRef, PullRequestReviewGuideResult>(
      "environment-data:pull-requests:review-guide",
    ),
  );
  const labelCandidates = normalizePullRequestQuery(
    makeRemovedQuery<PullRequestRef, PullRequestLabelCandidateList>(
      "environment-data:pull-requests:label-candidates",
    ),
  );
  return {
    refreshes,
    refreshesForRef,
    linkedThreads: makeRemovedQuery<PullRequestRef, PullRequestLinkedThreadsResult>(
      "environment-data:pull-requests:linked-threads",
    ),
    linkedThreadsUncached: makeRemovedQuery<PullRequestRef, PullRequestLinkedThreadsResult>(
      "environment-data:pull-requests:linked-threads-uncached",
    ),
    list: makeRemovedQuery<PullRequestListInput, PullRequestListResult>(
      "environment-data:pull-requests:list",
    ),
    listStats: makeRemovedQuery<PullRequestListStatsInput, PullRequestListStatsResult>(
      "environment-data:pull-requests:list-stats",
    ),
    filterOptions: makeRemovedQuery<unknown, unknown>(
      "environment-data:pull-requests:filter-options",
    ),
    detail,
    detailReadVersion,
    preview,
    previewCard,
    checks,
    activity,
    threadComments: makeRemovedCommand<unknown, unknown>(
      "environment-data:pull-requests:thread-comments",
    ),
    diff: makeRemovedQuery<
      PullRequestDiffInput & { readonly cacheHeadSha?: string },
      PullRequestDiffResult
    >("environment-data:pull-requests:diff"),
    diffFileContents: makeRemovedCommand<unknown, unknown>(
      "environment-data:pull-requests:diff-file-contents",
    ),
    filesViewed: normalizePullRequestQuery(
      makeRemovedQuery<PullRequestRef, PullRequestFilesViewedResult>(
        "environment-data:pull-requests:files-viewed",
      ),
    ),
    changeBreakdown: normalizePullRequestQuery(
      makeRemovedQuery<PullRequestRef, PullRequestChangeBreakdown>(
        "environment-data:pull-requests:change-breakdown",
      ),
    ),
    setFilesViewed: makeRemovedCommand<unknown, unknown>(
      "environment-data:pull-requests:set-files-viewed",
    ),
    runAction: makeRemovedCommand<PullRequestActionInput, unknown>(
      "environment-data:pull-requests:run-action",
    ),
    update: makeRemovedCommand<PullRequestUpdateInput, unknown>(
      "environment-data:pull-requests:update",
    ),
    comment: makeRemovedCommand<unknown, unknown>("environment-data:pull-requests:comment"),
    updateComment: makeRemovedCommand<unknown, unknown>(
      "environment-data:pull-requests:update-comment",
    ),
    submitReview: makeRemovedCommand<unknown, unknown>(
      "environment-data:pull-requests:submit-review",
    ),
    replyToThread: makeRemovedCommand<unknown, unknown>(
      "environment-data:pull-requests:reply-to-thread",
    ),
    requestReviewers: makeRemovedCommand<unknown, unknown>(
      "environment-data:pull-requests:request-reviewers",
    ),
    reviewGuide,
    generateReviewGuide: makeRemovedCommand<unknown, PullRequestReviewGuideResult>(
      "environment-data:pull-requests:generate-review-guide",
    ),
    labelCandidates,
    setLabels: makeRemovedCommand<unknown, unknown>("environment-data:pull-requests:set-labels"),
    setThreadResolution: makeRemovedCommand<unknown, unknown>(
      "environment-data:pull-requests:set-thread-resolution",
    ),
    setReaction: makeRemovedCommand<unknown, unknown>(
      "environment-data:pull-requests:set-reaction",
    ),
    invalidate: makeRemovedCommand<unknown, unknown>("environment-data:pull-requests:invalidate"),
  };
}
