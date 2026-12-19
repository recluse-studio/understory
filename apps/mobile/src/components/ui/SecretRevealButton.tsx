import { useGT } from "@undrstrytools/client-runtime/en";
import { Pressable } from "react-native";

import { SymbolView } from "./AppSymbol";

/** Eye toggle that shows or hides a secret field's typed text. */
export function SecretRevealButton(props: {
  readonly revealed: boolean;
  readonly onPress: () => void;
}) {
  const gt = useGT();
  return (
    <Pressable
      onPress={props.onPress}
      accessibilityRole="button"
      accessibilityLabel={props.revealed ? gt`Hide secret` : gt`Show secret`}
      className="size-touch items-center justify-center rounded-full"
    >
      <SymbolView
        name={props.revealed ? "eye.slash" : "eye"}
        size={24}
        tintColorClassName="accent-icon-muted"
      />
    </Pressable>
  );
}
