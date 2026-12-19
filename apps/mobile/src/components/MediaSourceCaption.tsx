import { ScrollView } from "react-native";

import { AppText } from "./ui/AppText";

export function MediaSourceCaption(props: { readonly source: string | undefined }) {
  if (!props.source) return null;
  return (
    <ScrollView
      style={{ maxHeight: 88, flexGrow: 0 }}
      contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: 8 }}
      nestedScrollEnabled
    >
      <AppText selectable className="text-xs text-foreground-muted">
        {props.source}
      </AppText>
    </ScrollView>
  );
}
