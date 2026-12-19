import { WORKSPACE } from "@undrstrytools/shared/workspaceLayout";
import IconGitMerge from "@tabler/icons-react-native/IconGitMerge";
import IconGitPullRequestClosed from "@tabler/icons-react-native/IconGitPullRequestClosed";
import IconGitPullRequestDraft from "@tabler/icons-react-native/IconGitPullRequestDraft";
import type { SFSymbol } from "expo-symbols";
import { UNDERSTORY_APP_SYMBOLS } from "@undrstrytools/shared/understoryMobile";
import { SymbolView as ExpoSymbolView } from "expo-symbols";
import { withUniwind } from "uniwind";
import type { AppSymbolViewProps } from "./AppSymbol.android";
import { UnderstoryGlyph } from "./UnderstoryGlyph";

export type { SFSymbol } from "expo-symbols";
export type { AppSymbolName, AppSymbolViewProps } from "./AppSymbol.android";

const CUSTOM_ICONS = {
  "arrow.triangle.merge": IconGitMerge,
  "git.pull-request.closed": IconGitPullRequestClosed,
  "git.pull-request.draft": IconGitPullRequestDraft,
};

function AppSymbolView(props: AppSymbolViewProps) {
  const name = typeof props.name === "string" ? props.name : props.name.ios;
  const glyph = UNDERSTORY_APP_SYMBOLS[name as keyof typeof UNDERSTORY_APP_SYMBOLS];
  if (glyph) {
    return (
      <UnderstoryGlyph
        accessibilityLabel={props.accessibilityLabel}
        color={props.tintColor}
        name={glyph}
        size={props.size}
        style={props.style}
        testID={props.testID}
      />
    );
  }
  const CustomIcon = CUSTOM_ICONS[name as keyof typeof CUSTOM_ICONS];
  if (CustomIcon) {
    return (
      <CustomIcon
        accessibilityLabel={props.accessibilityLabel}
        color={props.tintColor}
        size={props.size}
        strokeWidth={WORKSPACE.stroke}
        style={props.style}
        testID={props.testID}
      />
    );
  }

  return <ExpoSymbolView {...props} name={name as SFSymbol} />;
}

export const SymbolView = withUniwind(AppSymbolView);
