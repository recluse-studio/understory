import { StyleSheet, View, type ActivityIndicatorProps } from "react-native";
import { useResolveClassNames, withUniwind } from "uniwind";

function BusyMark({
  animating = true,
  color,
  colorClassName: _colorClassName,
  className: _className,
  hidesWhenStopped = true,
  size = "small",
  style,
  ...viewProps
}: ActivityIndicatorProps) {
  const { color: muted } = useResolveClassNames("text-foreground-muted");
  const diameter = typeof size === "number" ? size : size === "large" ? 40 : 20;
  const dot = diameter / 5;
  return (
    <View
      accessible={animating}
      accessibilityRole="progressbar"
      accessibilityState={{ busy: animating }}
      {...viewProps}
      style={[styles.container, style]}
    >
      <View
        pointerEvents="none"
        style={[styles.row, { width: diameter, height: diameter, gap: dot / 2 }]}
      >
        {animating || !hidesWhenStopped
          ? [0, 1, 2].map((key) => (
              <View
                key={key}
                style={{
                  backgroundColor: color ?? muted,
                  width: dot,
                  height: dot,
                  borderRadius: dot / 2,
                }}
              />
            ))
          : null}
      </View>
    </View>
  );
}

export const AppActivityIndicator = withUniwind(BusyMark);

const styles = StyleSheet.create({
  container: { alignItems: "center", justifyContent: "center" },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "center" },
});
