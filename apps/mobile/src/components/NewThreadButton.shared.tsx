import { useGT } from "@undrstrytools/client-runtime/en";
import type { StyleProp, ViewStyle } from "react-native";

import { FloatingActionButton } from "./ui/FloatingActionButton";

export function NewThreadButton(props: {
  readonly onPress: () => void;
  readonly extended?: boolean;
  readonly expanded?: boolean;
  readonly className?: string;
  readonly style?: StyleProp<ViewStyle>;
}) {
  const gt = useGT();
  return (
    <FloatingActionButton
      {...props}
      icon="square.and.pencil"
      label={gt`New thread`}
      tone="primary"
      variant={props.extended ? "extended" : "large"}
    />
  );
}
