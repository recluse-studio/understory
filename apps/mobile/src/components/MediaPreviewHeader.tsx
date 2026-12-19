import { Pressable, View } from "react-native";

import type { useMediaActions } from "../state/mediaActions";
import { SymbolView } from "./ui/AppSymbol";
import { AppText } from "./ui/AppText";
import { MediaActionsMenu } from "./MediaActionsMenu";
import { MediaSourceCaption } from "./MediaSourceCaption";

export function MediaPreviewHeader(props: {
  readonly title: string;
  readonly media: ReturnType<typeof useMediaActions>;
  readonly closeAccessibilityLabel: string;
  readonly onClose: () => void;
}) {
  return (
    <>
      <View className="min-h-touch flex-row items-center gap-2 bg-header pl-3 pr-1">
        <AppText
          className="min-w-0 flex-1 font-prose text-base text-header-foreground"
          numberOfLines={2}
        >
          {props.title}
        </AppText>
        <MediaActionsMenu media={props.media} inModal />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={props.closeAccessibilityLabel}
          onPress={props.onClose}
          className="size-touch items-center justify-center rounded-full active:bg-wash-press"
        >
          <SymbolView
            name="xmark"
            size={24}
            tintColorClassName="accent-header-foreground"
            type="monochrome"
          />
        </Pressable>
      </View>
      <MediaSourceCaption source={props.media.title} />
    </>
  );
}
