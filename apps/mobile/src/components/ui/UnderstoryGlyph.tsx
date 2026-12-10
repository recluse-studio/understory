import { UNDERSTORY_ICONS, type UnderstoryIconName } from "@undrstrytools/shared/understoryIcons";
import type { ColorValue, StyleProp, ViewStyle } from "react-native";
import Svg, { Circle, Ellipse, Path, Rect } from "react-native-svg";

const ELEMENTS = { path: Path, circle: Circle, ellipse: Ellipse, rect: Rect };

/** A design-book line icon on its 24 grid: a 1.5 line with round ends, in the tint. */
export function UnderstoryGlyph(props: {
  readonly name: UnderstoryIconName;
  readonly color?: ColorValue | undefined;
  readonly size?: number | undefined;
  readonly accessibilityLabel?: string | undefined;
  readonly style?: StyleProp<ViewStyle>;
  readonly testID?: string | undefined;
}) {
  const size = props.size ?? 24;
  return (
    <Svg
      accessibilityLabel={props.accessibilityLabel}
      color={props.color}
      fill="none"
      height={size}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={1.5}
      style={props.style}
      testID={props.testID}
      viewBox="0 0 24 24"
      width={size}
    >
      {UNDERSTORY_ICONS[props.name].map(([tag, attributes]) => {
        const Element = ELEMENTS[tag];
        return <Element key={`${tag}${JSON.stringify(attributes)}`} {...attributes} />;
      })}
    </Svg>
  );
}
