import { useId } from "react";
import type { ColorValue } from "react-native";
import Svg, { Defs, Image, Mask, Rect } from "react-native-svg";
import { withUniwind } from "uniwind";

const ThemedRect = withUniwind(Rect);
const MARK = require("../../assets/understory-mark.png");

export function UndrstryWordmark(props: {
  readonly height: number;
  readonly color?: ColorValue;
  readonly colorClassName?: string;
}) {
  const maskId = useId().replace(/:/g, "");
  return (
    <Svg
      accessibilityLabel="Understory"
      height={props.height}
      width={props.height}
      viewBox="0 0 128 128"
    >
      <Defs>
        <Mask id={maskId}>
          <Image href={MARK} width={128} height={128} />
        </Mask>
      </Defs>
      <ThemedRect
        width={128}
        height={128}
        color={props.color}
        colorClassName={props.colorClassName}
        fill="currentColor"
        mask={`url(#${maskId})`}
      />
    </Svg>
  );
}
