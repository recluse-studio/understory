import { Platform, Switch, View } from "react-native";

import { NativeSwitch } from "./NativeSwitch";
import type { ThemedSwitchProps } from "./NativeSwitch.types";

export type { ThemedSwitchProps } from "./NativeSwitch.types";

export function ThemedSwitch(props: ThemedSwitchProps) {
  if (Platform.OS === "android") {
    return <NativeSwitch {...props} />;
  }

  return (
    <View
      accessible
      accessibilityRole="switch"
      accessibilityLabel={props.accessibilityLabel}
      accessibilityHint={props.accessibilityHint}
      accessibilityState={{ checked: Boolean(props.value), disabled: Boolean(props.disabled) }}
      onAccessibilityTap={() => {
        if (!props.disabled) props.onValueChange?.(!props.value);
      }}
      className="min-h-touch min-w-touch items-center justify-center"
      style={props.style}
      testID={props.testID}
    >
      <Switch
        accessible={false}
        disabled={props.disabled}
        onValueChange={props.onValueChange}
        value={props.value}
        hitSlop={16}
        ios_backgroundColorClassName="accent-switch-inactive-track"
        trackColorOffClassName="accent-switch-inactive-track"
        trackColorOnClassName="accent-switch-active-track"
      />
    </View>
  );
}
