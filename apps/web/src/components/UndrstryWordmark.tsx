import { useId, type SVGProps } from "react";

import markUrl from "../assets/understory-mark.png";

export function UndrstryWordmark(props: SVGProps<SVGSVGElement>) {
  const maskId = useId();
  return (
    <svg {...props} viewBox="0 0 128 128" xmlns="http://www.w3.org/2000/svg">
      <mask id={maskId}>
        <image href={markUrl} width="128" height="128" />
      </mask>
      <rect width="128" height="128" fill="currentColor" mask={`url(#${maskId})`} />
    </svg>
  );
}
