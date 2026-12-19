import { errorDisplayMessage } from "@undrstrytools/client-runtime/errors";
import {
  type AtomCommandResult,
  isAtomCommandInterrupted,
  squashAtomCommandFailure,
} from "@undrstrytools/client-runtime/state/runtime";
import { DELAYED_MS, waitingChoices } from "@undrstrytools/client-runtime/state/waiting-choice";
import { WaitingWash } from "./WaitingWash.tsx";
import { WORKSPACE } from "@undrstrytools/shared/workspaceLayout";
import { useAtomValue } from "@effect/atom-react";
import { isPendingUserInputOptionSelected } from "@undrstrytools/client-runtime/state/pending-user-input";
import {
  approvalTextParts,
  approvalConsequence,
  safeApprovalOrder,
  FULL_ACCESS_OVERRIDE_QUESTION,
  fullAccessOverrideExplanation,
  PUSH_HOOKS_APPROVAL_QUESTION,
  pushHooksApprovalRows,
  type ThreadPendingApproval,
  type ThreadPendingUserInput,
} from "@undrstrytools/client-runtime/state/thread-requests";
import { buildPendingUserInputAnswers } from "@undrstrytools/client-runtime/state/pending-user-input";
import type { ProviderApprovalOption, ScopedThreadRef } from "@undrstrytools/contracts";
import { msg, plural, part as gtPart } from "@undrstrytools/shared/en";
import { useEffect, useState } from "react";
import { Text, TextInput, View } from "nitro-ui-renderer";

import { useMessages } from "../../i18n/messages.ts";
import {
  dismissUserInput,
  respondingRequestsAtom,
  respondToApproval,
  selectUserInputOption,
  setUserInputCustomAnswer,
  submitUserInput,
  userInputDrafts,
  userInputDraftsAtom,
} from "../../state/threadRequests.ts";
import { Button } from "../../ui/Button.tsx";
import { Icon } from "../../ui/Icon.tsx";
import { Pressable } from "../../ui/Pressable.tsx";
import { useTheme } from "../../ui/theme.ts";
import { MessageMarkdown } from "./MessageMarkdown.tsx";

const NO_LONGER_AVAILABLE = msg(
  "The provider process for this request is no longer available. Interrupt or restart the run to continue.",
);

export function Card(props: { readonly children: React.ReactNode }) {
  const theme = useTheme();
  return (
    <View
      layout={{ gap: 10, padding: 16, borderWidth: 1 }}
      style={{ background: theme.cardAlt, cornerRadius: 20, borderColor: theme.border }}
    >
      {props.children}
    </View>
  );
}

export function Eyebrow(props: { readonly children: string }) {
  const theme = useTheme();
  return (
    <Text fontSize={12} fontWeight="bold" color={theme.secondary}>
      {props.children.toUpperCase()}
    </Text>
  );
}

/** An answered request: a glyph and its one-line outcome. */
export function RequestOutcome(props: {
  readonly icon: string;
  readonly label: string;
  readonly onPress?: () => void;
}) {
  const theme = useTheme();
  const row = (
    <View
      layout={{
        minHeight: props.onPress ? WORKSPACE.touch : WORKSPACE.control,
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
        paddingLeft: 4,
        paddingRight: 4,
      }}
    >
      <Icon name={props.icon} size={13} color={theme.iconSubtle} />
      <Text fontSize={14} color={theme.muted} numberOfLines={2} layout={{ flex: 1 }}>
        {props.label}
      </Text>
    </View>
  );
  return props.onPress === undefined ? row : <Pressable onPress={props.onPress}>{row}</Pressable>;
}

export function RequestTitle(props: { readonly title: string; readonly detail?: string }) {
  const theme = useTheme();
  return (
    <View layout={{ gap: 4 }}>
      <Text font="serif" fontSize={16} fontWeight="bold" color={theme.foreground}>
        {props.title}
      </Text>
      {props.detail?.trim() ? (
        <Text fontSize={14} lineHeight={20} color={theme.muted}>
          {props.detail}
        </Text>
      ) : null}
    </View>
  );
}

export function RequestError(props: { readonly message: string | null }) {
  const theme = useTheme();
  return props.message === null ? null : (
    <Text fontSize={14} color={theme.danger}>
      {props.message}
    </Text>
  );
}

export function RequestNote(props: { readonly children: string }) {
  const theme = useTheme();
  return (
    <Text fontSize={12} lineHeight={17} color={theme.muted}>
      {props.children}
    </Text>
  );
}

/** A single-line field in a request card or sheet. Its text is the caller's to keep. */
export function RequestField(props: {
  readonly placeholder: string;
  readonly defaultValue?: string;
  readonly editable: boolean;
  readonly onChange: (text: string) => void;
}) {
  const theme = useTheme();
  return (
    <TextInput
      placeholder={props.placeholder}
      defaultValue={props.defaultValue ?? ""}
      onTextChanged={(change) => props.onChange(change.text)}
      onBeforeTextChange={(edit) => (props.editable ? edit.proposedText : edit.text)}
      layout={{
        height: WORKSPACE.touch,
        paddingLeft: WORKSPACE.gutter,
        paddingRight: WORKSPACE.gutter,
        borderWidth: 1,
      }}
      style={{
        background: theme.inputBackground,
        cornerRadius: WORKSPACE.radius.field,
        borderColor: theme.inputBorder,
      }}
    />
  );
}

function useAnswerFeedback(responding: boolean) {
  const m = useMessages();
  const [error, setError] = useState<string | null>(null);
  const report = async (outcome: Promise<AtomCommandResult<unknown, unknown> | undefined>) => {
    setError(null);
    const result = await outcome;
    if (result?._tag === "Failure" && !isAtomCommandInterrupted(result)) {
      setError(
        errorDisplayMessage(squashAtomCommandFailure(result), m) ??
          m(msg("Could not confirm the answer. Check this request before trying again.")),
      );
    }
  };
  const [delayed, setDelayed] = useState(false);
  useEffect(() => {
    if (!responding) return;
    const timer = setTimeout(() => setDelayed(true), DELAYED_MS);
    return () => {
      clearTimeout(timer);
      setDelayed(false);
    };
  }, [responding]);
  return { delayed: responding && delayed, error, report };
}

/** apps/mobile's PendingApprovalCard: what the agent asks to do and the provider's choices. */
export function PendingApprovalCard(props: {
  readonly threadRef: ScopedThreadRef;
  readonly approval: ThreadPendingApproval;
  readonly online: boolean;
  readonly canOperate: boolean;
}) {
  const theme = useTheme();
  const m = useMessages();
  const { approval } = props;
  const responding = useAtomValue(respondingRequestsAtom)[approval.requestId] === true;
  const [explanationOpen, setExplanationOpen] = useState(false);
  const options: ReadonlyArray<ProviderApprovalOption> = approval.options ?? [
    { decision: "accept", label: m(msg("Allow once")) },
    { decision: "acceptForSession", label: m(msg("Allow session")) },
    {
      decision: "decline",
      label: m(msg({ context: "verb, rejects the approval request" })`Decline`),
    },
  ];
  const warning = options.find((option) => option.warning)?.warning;
  const { delayed, error, report } = useAnswerFeedback(responding);
  const canRespond = approval.responseCapability === "live";
  const { pushHooks } = approval;
  const detail = !pushHooks && approval.detail ? approvalTextParts(approval.detail) : null;
  const detailText = (parts: ReadonlyArray<{ readonly text: string }>) =>
    parts.map((part) => part.text).join("");
  return (
    <Card>
      {canRespond && props.online && props.canOperate && !responding ? (
        <WaitingWash choice={approval} />
      ) : null}
      <Eyebrow>{m(msg("Approval needed"))}</Eyebrow>
      <Text font="serif" fontSize={18} fontWeight="bold" color={theme.foreground}>
        {pushHooks ? m(PUSH_HOOKS_APPROVAL_QUESTION) : (approval.appName ?? approval.requestKind)}
      </Text>
      {pushHooks ? (
        <View layout={{ gap: 6 }}>
          {pushHooksApprovalRows(pushHooks, m).map((row) => (
            <View key={`${row.label}:${row.code}`} layout={{ gap: 2 }}>
              <Text fontSize={12} color={theme.muted}>
                {row.label}
              </Text>
              <Text fontSize={14} lineHeight={20} color={theme.foreground}>
                {row.name ? `${row.name}  ${row.code}` : row.code}
              </Text>
            </View>
          ))}
        </View>
      ) : detail ? (
        <>
          <Text fontSize={14} lineHeight={20} color={theme.secondary} numberOfLines={12}>
            {detailText(detail.parts)}
          </Text>
          {detail.hiddenLength > 0 ? (
            <>
              <Text fontSize={12} lineHeight={18} color={theme.warningForeground}>
                {m(
                  msg`${plural({ count: detail.hiddenLength }, { one: gtPart`… ${{ hidden: detail.hiddenLength.toLocaleString() }} character in the middle is not shown.`, other: gtPart`… ${{ hidden: detail.hiddenLength.toLocaleString() }} characters in the middle are not shown.` })} The text ends with:`,
                )}
              </Text>
              <Text fontSize={14} lineHeight={20} color={theme.secondary} numberOfLines={12}>
                {detailText(detail.tail)}
              </Text>
            </>
          ) : null}
        </>
      ) : null}
      {approval.reason ? (
        <Text fontSize={12} lineHeight={18} color={theme.warningForeground}>
          {approval.reason}
        </Text>
      ) : null}
      {approval.fullAccessOverride ? (
        <Pressable onPress={() => setExplanationOpen((open) => !open)} layout={{ gap: 4 }}>
          <Text fontSize={12} fontWeight="bold" color={theme.secondary}>
            {m(FULL_ACCESS_OVERRIDE_QUESTION)}
          </Text>
          {explanationOpen ? (
            <Text fontSize={12} lineHeight={18} color={theme.muted}>
              {fullAccessOverrideExplanation(approval.fullAccessOverride, m)}
            </Text>
          ) : null}
        </Pressable>
      ) : null}
      {canRespond ? null : (
        <Text fontSize={14} lineHeight={20} color={theme.muted}>
          {m(NO_LONGER_AVAILABLE)}
        </Text>
      )}
      {warning ? (
        <Text fontSize={12} lineHeight={18} color={theme.warningForeground}>
          {warning}
        </Text>
      ) : null}
      {props.online && props.canOperate && canRespond ? (
        <Text fontSize={14} lineHeight={20} color={theme.secondary}>
          {responding
            ? m(
                delayed
                  ? msg("Still checking the decision. Check your connection.")
                  : msg("Confirming decision…"),
              )
            : approvalConsequence(approval, m)}
        </Text>
      ) : null}
      <View layout={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
        {safeApprovalOrder(options).map((option) => (
          <View key={option.decision} layout={{ flexGrow: 1, flexShrink: 1, width: 146 }}>
            <Button
              compact
              label={option.label}
              tone={option.decision === "accept" ? "primary" : "secondary"}
              disabled={!canRespond || responding || !props.online || !props.canOperate}
              onPress={() =>
                void report(respondToApproval(props.threadRef, approval.requestId, option.decision))
              }
              fullWidth
            />
          </View>
        ))}
      </View>
      <RequestError message={error} />
      {props.online && props.canOperate ? null : (
        <Text fontSize={12} color={theme.muted}>
          {m(
            props.online
              ? msg("This connection cannot respond to approvals.")
              : responding
                ? msg("Reconnecting to check the decision…")
                : msg("Reconnect to answer this request."),
          )}
        </Text>
      )}
    </Card>
  );
}

/**
 * apps/mobile's PendingUserInputCard: the agent's questions with their options and a written
 * answer, collapsible to a bar so the thread stays readable while the user thinks.
 */
export function PendingUserInputCard(props: {
  readonly threadRef: ScopedThreadRef;
  readonly request: ThreadPendingUserInput;
  readonly online: boolean;
  readonly canOperate: boolean;
  /** Present while a run can be stopped; the card's Stop stands in for the composer's. */
  readonly onStop: (() => void) | null;
}) {
  const theme = useTheme();
  const m = useMessages();
  const { request } = props;
  const [collapsed, setCollapsed] = useState(false);
  const drafts = userInputDrafts(useAtomValue(userInputDraftsAtom), props.threadRef, request);
  const responding = useAtomValue(respondingRequestsAtom)[request.requestId] === true;
  const answers = buildPendingUserInputAnswers(request.questions, drafts);
  const { delayed, error, report } = useAnswerFeedback(responding);
  const canRespond = request.responseCapability !== "not_resumable";
  const disabled = !canRespond || responding;
  const count = request.questions.length;
  const stop =
    props.onStop === null ? null : (
      <Pressable
        onPress={() => {
          if (props.canOperate) props.onStop?.();
        }}
        layout={{
          width: WORKSPACE.touch,
          height: WORKSPACE.touch,
          alignItems: "center",
          justifyContent: "center",
        }}
        style={{ background: theme.dangerBackground, cornerRadius: 18 }}
      >
        <Icon name="stop.fill" size={13} color={theme.danger} />
      </Pressable>
    );

  if (collapsed) {
    return (
      <View
        layout={{
          flexDirection: "row",
          alignItems: "center",
          gap: 8,
          paddingTop: 6,
          paddingBottom: 6,
          paddingLeft: 16,
          paddingRight: 6,
          borderWidth: 1,
        }}
        style={{
          background: theme.cardAlt,
          cornerRadius: WORKSPACE.radius.panel,
          borderColor: theme.border,
        }}
      >
        <Pressable
          onPress={() => setCollapsed(false)}
          layout={{
            flex: 1,
            minHeight: WORKSPACE.touch,
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
          }}
        >
          <Eyebrow>{m(msg("User input needed"))}</Eyebrow>
          <Text fontSize={12} color={theme.muted}>
            {m(
              msg`${plural({ count }, { one: gtPart`${{ count }} question`, other: gtPart`${{ count }} questions` })}`,
            )}
          </Text>
          <View layout={{ flex: 1 }} />
          <Icon name="chevron.up" size={12} color={theme.iconSubtle} />
        </Pressable>
        {stop}
      </View>
    );
  }

  return (
    <Card>
      {!disabled && props.online && props.canOperate ? <WaitingWash choice={request} /> : null}
      <View layout={{ flexDirection: "row", alignItems: "flex-start", gap: 8 }}>
        <Pressable
          onPress={() => setCollapsed(true)}
          layout={{ flex: 1, flexDirection: "row", alignItems: "flex-start", gap: 8 }}
        >
          <View layout={{ flex: 1, gap: 10 }}>
            <Eyebrow>{m(msg("User input needed"))}</Eyebrow>
            <Text font="serif" fontSize={18} fontWeight="bold" color={theme.foreground}>
              {m(msg("Fill in the pending answers"))}
            </Text>
          </View>
          <View
            layout={{
              width: WORKSPACE.touch,
              height: WORKSPACE.touch,
              alignItems: "center",
              justifyContent: "center",
            }}
            style={{ background: theme.subtleStrong, cornerRadius: WORKSPACE.radius.button }}
          >
            <Icon name="chevron.down" size={13} color={theme.iconSubtle} />
          </View>
        </Pressable>
        {stop}
      </View>
      {canRespond ? null : (
        <Text fontSize={14} lineHeight={20} color={theme.muted}>
          {m(NO_LONGER_AVAILABLE)}
        </Text>
      )}
      {request.questions.map((question) => {
        const draft = drafts[question.id];
        return (
          <View key={question.id} layout={{ gap: 8, paddingTop: 4 }}>
            <Text fontSize={12} fontWeight="bold" color={theme.muted}>
              {question.header.toUpperCase()}
            </Text>
            <MessageMarkdown threadRef={props.threadRef} text={question.question} />
            <View layout={{ gap: 8 }}>
              {question.options.map((option) => {
                const value = option.value ?? option.label.trim();
                const selected = isPendingUserInputOptionSelected(question, draft, value);
                const description =
                  option.description !== option.label ? option.description : undefined;
                return (
                  <View key={value} layout={{ gap: 6 }}>
                    <Pressable
                      onPress={() => {
                        if (!disabled)
                          selectUserInputOption(props.threadRef, request, question, value);
                      }}
                      layout={{
                        minHeight: WORKSPACE.touch,
                        gap: 2,
                        paddingLeft: WORKSPACE.gutter,
                        paddingRight: WORKSPACE.gutter,
                        paddingTop: 12,
                        paddingBottom: 12,
                        borderWidth: 1,
                      }}
                      style={{
                        background: selected ? `${theme.primary}1a` : theme.inputBackground,
                        cornerRadius: WORKSPACE.radius.field,
                        borderColor: selected ? theme.primary : theme.border,
                      }}
                    >
                      <Text
                        fontSize={14}
                        fontWeight="bold"
                        color={selected ? theme.foreground : theme.secondary}
                      >
                        {option.label}
                      </Text>
                      {description ? (
                        <Text fontSize={14} lineHeight={20} color={theme.muted}>
                          {description}
                        </Text>
                      ) : null}
                    </Pressable>
                    {option.preview ? (
                      <View layout={{ paddingLeft: WORKSPACE.gutter, paddingRight: 14 }}>
                        <MessageMarkdown threadRef={props.threadRef} text={option.preview} />
                      </View>
                    ) : null}
                  </View>
                );
              })}
            </View>
            {question.allowCustomAnswer !== false ? (
              <TextInput
                multiline
                defaultValue={draft?.customAnswer ?? ""}
                placeholder={m(msg("Or type a custom answer"))}
                onTextChanged={(change) => {
                  waitingChoices.interrupt();
                  setUserInputCustomAnswer(props.threadRef, request, question, change.text);
                }}
                layout={{
                  minHeight: WORKSPACE.touch,
                  maxHeight: 140,
                  height: undefined,
                  paddingLeft: WORKSPACE.gutter,
                  paddingRight: WORKSPACE.gutter,
                  paddingTop: 12,
                  paddingBottom: 12,
                  borderWidth: 1,
                }}
                style={{
                  background: theme.inputBackground,
                  cornerRadius: WORKSPACE.radius.field,
                  borderColor: theme.inputBorder,
                }}
              />
            ) : null}
          </View>
        );
      })}
      <Button
        label={
          responding
            ? m(delayed ? msg("Still checking. Check your connection.") : msg("Confirming answer…"))
            : m(msg("Submit answers"))
        }
        fullWidth
        tone={answers ? "primary" : "secondary"}
        disabled={!props.online || !props.canOperate || disabled || answers === null}
        onPress={() => void report(submitUserInput(props.threadRef, request))}
      />
      {request.dismissible ? (
        <Button
          label={m(msg("Dismiss without answering"))}
          tone="text"
          fullWidth
          disabled={!props.online || !props.canOperate || responding}
          onPress={() => void report(dismissUserInput(props.threadRef, request))}
        />
      ) : null}
      <RequestError message={error} />
      {props.online && props.canOperate ? null : (
        <Text fontSize={12} color={theme.tertiary}>
          {m(
            props.online
              ? msg("This connection cannot submit answers.")
              : msg("Your answers are here. Reconnect to submit them."),
          )}
        </Text>
      )}
    </Card>
  );
}
