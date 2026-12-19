import { type ClassValue, clsx } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

// A weight utility must not displace the reading or monospace family.
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-weight": ["font-undrstry-medium", "font-undrstry-bold", "font-undrstry-extrabold"],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
