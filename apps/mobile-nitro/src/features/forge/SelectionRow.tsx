import type { ReactNode } from "react";
import { Text, View } from "nitro-ui-renderer";

import { Icon } from "../../ui/Icon.tsx";
import { Pressable } from "../../ui/Pressable.tsx";
import { useTheme } from "../../ui/theme.ts";

export function SelectionRow(props: {
  readonly title: string;
  readonly subtitle?: string;
  readonly selected: boolean;
  readonly disabled: boolean;
  readonly leading?: ReactNode;
  readonly trailing?: ReactNode;
  readonly onPress: () => void;
}) {
  const theme = useTheme();
  const content = (
    <View
      layout={{
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        minHeight: 56,
        paddingLeft: 16,
        paddingRight: 16,
        paddingTop: 10,
        paddingBottom: 10,
      }}
      style={{ opacity: props.disabled ? 0.5 : 1 }}
    >
      {props.leading}
      <View layout={{ flex: 1, gap: 2 }}>
        <Text fontSize={15} fontWeight="medium" color={theme.foreground} numberOfLines={1}>
          {props.title}
        </Text>
        {props.subtitle === undefined ? null : (
          <Text fontSize={12} color={theme.secondary} numberOfLines={2}>
            {props.subtitle}
          </Text>
        )}
      </View>
      {props.trailing ?? (
        <Icon
          name={props.selected ? "checkmark.circle.fill" : "circle"}
          size={20}
          color={props.selected ? theme.primary : theme.iconMuted}
        />
      )}
    </View>
  );
  return props.disabled ? content : <Pressable onPress={props.onPress}>{content}</Pressable>;
}
