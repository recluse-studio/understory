import { WORKSPACE } from "@undrstrytools/shared/workspaceLayout";
import { useState } from "react";
import { I18nManager, Platform, Pressable, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
  withTiming,
} from "react-native-reanimated";

import { segmentedControlColors } from "./segmentedControlColors";
import { AppText } from "./AppText";
import { useControlTheme } from "./useControlTheme";
import type { SegmentedControlProps } from "./SegmentedControl.types";

export type { SegmentedControlProps } from "./SegmentedControl.types";

export function SegmentedControl<Value extends string | number>(
  props: SegmentedControlProps<Value>,
) {
  const { colorScheme, colors } = useControlTheme();
  const [width, setWidth] = useState(0);
  const reduceMotion = useReducedMotion();
  const selectedIndex = props.options.findIndex((option) => option.value === props.selected);
  const segmentWidth = props.options.length
    ? Math.max(0, width - 2 * WORKSPACE.grid) / props.options.length
    : 0;
  const direction = I18nManager.isRTL ? -1 : 1;
  // The index animates, not the offset, so a resize moves the selection without sliding it.
  const selectedPosition = useDerivedValue(() =>
    withTiming(selectedIndex, { duration: reduceMotion ? 0 : 160 }),
  );
  const selectionStyle = useAnimatedStyle(() => ({
    width: segmentWidth,
    transform: [{ translateX: selectedPosition.value * segmentWidth * direction }],
  }));
  const { trackColor, selectedColor, selectedTextColor, mutedColor } = segmentedControlColors(
    colors,
    colorScheme,
    props.variant,
    Platform.OS,
  );

  return (
    <View collapsable={false} className={props.className}>
      <View
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        className="flex-row rounded-full p-1"
        style={{ backgroundColor: trackColor }}
      >
        {selectedIndex >= 0 && width > 0 ? (
          <Animated.View
            pointerEvents="none"
            className="absolute bottom-1 start-1 top-1 rounded-full"
            style={[
              {
                backgroundColor: selectedColor,
              },
              selectionStyle,
            ]}
          />
        ) : null}
        {props.options.map((option) => {
          const selected = option.value === props.selected;
          return (
            <Pressable
              key={`${typeof option.value}:${option.value}`}
              accessibilityRole={props.role ?? "button"}
              accessibilityLabel={option.accessibilityLabel ?? option.label}
              accessibilityState={{ selected }}
              onPress={() => props.onSelect(option.value)}
              className="min-h-touch flex-1 items-center justify-center rounded-full py-1 active:opacity-70"
              style={{ paddingHorizontal: props.size === "compact" ? 4 : 8 }}
            >
              <AppText
                textRole="footnote"
                className={selected ? "font-undrstry-bold" : "font-undrstry-medium"}
                style={{
                  color: selected ? selectedTextColor : mutedColor,
                }}
              >
                {option.label}
              </AppText>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
