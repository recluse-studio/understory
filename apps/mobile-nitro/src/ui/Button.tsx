import { WORKSPACE } from "@undrstrytools/shared/workspaceLayout";
import { Text, View } from "nitro-ui-renderer";

import { Icon } from "./Icon.tsx";
import { MenuOverlay } from "./MenuButton.tsx";
import { type Theme, useTheme } from "./theme.ts";

export type ButtonTone = "primary" | "secondary" | "danger" | "text";

function toneColors(theme: Theme, tone: ButtonTone) {
  switch (tone) {
    case "primary":
      return { background: theme.primary, foreground: theme.primaryForeground };
    case "secondary":
      return { background: theme.secondaryButton, foreground: theme.secondaryButtonForeground };
    case "danger":
      return { background: theme.dangerBackground, foreground: theme.danger };
    case "text":
      return { background: undefined, foreground: theme.primaryText };
  }
}

export function Button(props: {
  readonly label: string;
  readonly onPress: () => void;
  readonly tone?: ButtonTone;
  readonly icon?: string;
  readonly disabled?: boolean;
  readonly fullWidth?: boolean;
  readonly compact?: boolean;
}) {
  const theme = useTheme();
  const disabled = props.disabled === true;
  const colors = toneColors(theme, props.tone ?? "secondary");
  const background = disabled ? theme.subtleStrong : colors.background;
  const foreground = disabled ? theme.muted : colors.foreground;
  return (
    <View
      layout={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        minHeight: WORKSPACE.touch,
        minWidth: WORKSPACE.touch,
        paddingLeft: props.compact ? WORKSPACE.gutter : WORKSPACE.wideGutter,
        paddingRight: props.compact ? WORKSPACE.gutter : WORKSPACE.wideGutter,
        alignSelf: props.fullWidth ? "stretch" : "flex-start",
      }}
      style={background === undefined ? {} : { background, cornerRadius: WORKSPACE.radius.button }}
    >
      {props.icon ? <Icon name={props.icon} size={WORKSPACE.icon} color={foreground} /> : null}
      <Text
        fontSize={16}
        fontWeight="medium"
        color={foreground}
        textAlign="center"
        layout={{ flexShrink: 1 }}
      >
        {props.label}
      </Text>
      {disabled ? null : <MenuOverlay accessibilityTitle={props.label} onPress={props.onPress} />}
    </View>
  );
}
