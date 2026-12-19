import { Pressable } from "react-native";
import type { FloatingActionButtonProps } from "./FloatingActionButton.types";
import { AppText } from "./AppText";
import { SymbolView } from "./AppSymbol";
import { cn } from "../../lib/cn";

export function FloatingActionButton(props: FloatingActionButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={props.label}
      onPress={props.onPress}
      className={cn(
        "min-h-touch min-w-touch flex-row items-center justify-center gap-2 rounded-full px-5",
        props.tone === "primary" ? "bg-primary" : "bg-secondary",
        props.className,
      )}
      style={props.style}
    >
      <SymbolView
        name={props.icon}
        size={24}
        tintColorClassName={
          props.tone === "primary" ? "accent-primary-foreground" : "accent-secondary-foreground"
        }
      />
      {props.variant === "extended" && props.expanded !== false ? (
        <AppText
          textRole="footnote"
          className={cn(
            props.tone === "primary" ? "text-primary-foreground" : "text-secondary-foreground",
          )}
        >
          {props.label}
        </AppText>
      ) : null}
    </Pressable>
  );
}
