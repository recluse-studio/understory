import type { ComponentProps } from "react";

import { cn } from "../../lib/utils";

export function SettingsGroup({
  variant = "grouped",
  divided = true,
  className,
  ...props
}: ComponentProps<"div"> & {
  variant?: "grouped" | "plain";
  divided?: boolean;
}) {
  return (
    <div
      data-slot="settings-group"
      {...props}
      className={cn(
        "relative overflow-visible text-(--poise-ink) selection:bg-(--poise-bone)/15",
        variant === "grouped"
          ? "rounded-(--poise-panel) bg-(--poise-lift) forced-colors:border forced-colors:border-current"
          : "space-y-1",
        variant === "grouped" &&
          divided &&
          "*:not-first:border-t *:not-first:border-(--poise-bone)/8 [&>[data-slot=settings-row]]:rounded-none",
        className,
      )}
    />
  );
}
