import { useAtomValue } from "@effect/atom-react";
import type { ToolCallVisibility } from "@undrstrytools/contracts/settings";
import { msg, type Msg } from "@undrstrytools/shared/en";
import { View } from "nitro-ui-renderer";

import { useMessages } from "../../i18n/messages.ts";
import { preferencesAtom, savePreferences } from "../../state/preferences.ts";
import type { ThemePreference } from "../../state/preferences.logic.ts";
import { GroupedSection } from "../../ui/Grouped.tsx";
import { ScrollPage } from "../../ui/ScrollPage.tsx";
import { useTheme } from "../../ui/theme.ts";
import { ChoiceRow, Note, ToggleRow } from "./controls.tsx";

const MODES: ReadonlyArray<{ readonly id: ThemePreference; readonly label: string | Msg }> = [
  { id: "light", label: msg({ context: "light appearance" })`Light` },
  { id: "dark", label: msg({ context: "dark appearance" })`Dark` },
];

const TOOL_CALL_VISIBILITY_OPTIONS: ReadonlyArray<{
  readonly value: ToolCallVisibility;
  readonly label: string | Msg;
}> = [
  { value: "showAll", label: msg("Show all") },
  { value: "hideSuccessful", label: msg("Hide successful") },
  { value: "hideAll", label: msg("Hide all") },
  { value: "zen", label: msg({ context: "tool call visibility: only final answers" })`Zen` },
];

export function AppearanceScreen() {
  const preferences = useAtomValue(preferencesAtom);
  const theme = useTheme();
  const m = useMessages();

  return (
    <ScrollPage
      gap={24}
      paddingTop={12}
      paddingBottom={32}
      paddingHorizontal={20}
      background={theme.screen}
    >
      <GroupedSection key="mode" title={m(msg("Appearance"))}>
        {MODES.map((mode) => (
          <ChoiceRow
            key={mode.id}
            title={m(mode.label)}
            selected={preferences.theme === mode.id}
            onPress={() => void savePreferences({ theme: mode.id })}
          />
        ))}
      </GroupedSection>

      <View key="tool-calls" layout={{ gap: 8 }}>
        <GroupedSection title={m(msg("Tool calls in chat"))}>
          {TOOL_CALL_VISIBILITY_OPTIONS.map((option) => (
            <ChoiceRow
              key={option.value}
              title={m(option.label)}
              selected={preferences.toolCallVisibility === option.value}
              onPress={() => void savePreferences({ toolCallVisibility: option.value })}
            />
          ))}
        </GroupedSection>
        <Note>
          {m(
            msg(
              "Hide the commands, edits, and searches agents run. Hide successful keeps failures. Zen shows only final answers. Approvals, questions, and errors always show.",
            ),
          )}
        </Note>
      </View>

      <GroupedSection key="code" title={m(msg("Code & Diffs"))}>
        <ToggleRow
          title={m(msg("Word break"))}
          value={preferences.codeWordBreak}
          onChange={(codeWordBreak) => void savePreferences({ codeWordBreak })}
        />
      </GroupedSection>
    </ScrollPage>
  );
}
