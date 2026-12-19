import { Pressable } from "react-native";

import { cn } from "../../lib/cn";
import type { PaneListItemProps } from "./PaneListItem.types";
export type { PaneListItemProps } from "./PaneListItem.types";

/** A selectable entry in a pane's navigation list, such as a changed file. */
export function PaneListItem(props: PaneListItemProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: props.selected }}
      className={cn(
        "mt-1 min-h-touch justify-center rounded-md px-3 py-2 active:bg-wash-press",
        props.selected && "border-l-4 border-focus bg-thread-selected pl-2",
      )}
      onPress={props.onPress}
    >
      {props.children}
    </Pressable>
  );
}
