import { ChevronRightIcon } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";

import { LRUCache } from "~/lib/lruCache";
import { cn } from "~/lib/utils";
import { Collapsible, CollapsiblePanel, CollapsibleTrigger } from "../ui/collapsible";

export function PullRequestMetaRow({
  icon,
  label,
  children,
}: {
  icon: ReactNode;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="grid min-h-7 min-w-0 grid-cols-[6rem_minmax(0,1fr)] items-center gap-2 text-xs sm:min-h-6">
      <span className="flex items-center gap-1.5 text-muted-foreground">
        {icon}
        {label}
      </span>
      <span className="min-w-0 text-foreground">{children}</span>
    </div>
  );
}

const openSections = new LRUCache<boolean>(256, 64 * 1024);

export function PullRequestSection({
  title,
  name,
  openKey,
  defaultOpen = true,
  keepMounted = false,
  revealCount = 0,
  actions,
  children,
}: {
  title: string;
  name?: string;
  openKey?: string;
  defaultOpen?: boolean;
  keepMounted?: boolean;
  revealCount?: number;
  actions?: ReactNode;
  children: ReactNode;
}) {
  const [open, setOpen] = useState<boolean | "revealed">(() =>
    openKey === undefined ? defaultOpen : (openSections.get(openKey) ?? defaultOpen),
  );
  const [seenRevealCount, setSeenRevealCount] = useState(0);
  if (revealCount !== seenRevealCount) {
    setSeenRevealCount(revealCount);
    if (revealCount > seenRevealCount) {
      if (openKey !== undefined) openSections.set(openKey, true, 8 + openKey.length * 2);
      setOpen("revealed");
    }
  }
  const headingRef = useRef<HTMLDivElement>(null);
  const setOpenWithScrollAnchor = (nextOpen: boolean) => {
    if (openKey !== undefined) openSections.set(openKey, nextOpen, 8 + openKey.length * 2);
    setOpen(nextOpen);
  };
  return (
    <Collapsible
      open={open !== false}
      onOpenChange={setOpenWithScrollAnchor}
      render={<section aria-label={title} />}
      data-pull-request-summary-section={name ?? ""}
    >
      <div
        ref={headingRef}
        className="sticky top-0 z-10 flex w-full items-center bg-background pr-4"
      >
        <CollapsibleTrigger className="flex min-w-0 flex-1 items-center gap-1.5 px-4 py-3 text-left text-xs font-medium text-muted-foreground hover:text-foreground">
          <span>{title}</span>
          <ChevronRightIcon
            aria-hidden
            className={cn(
              "size-3.5 text-muted-foreground/60 transition-transform",
              open && "rotate-90",
            )}
          />
        </CollapsibleTrigger>
        {actions}
      </div>
      <CollapsiblePanel keepMounted={keepMounted} animate={open !== "revealed"}>
        <div className="px-4 pb-4">{children}</div>
      </CollapsiblePanel>
    </Collapsible>
  );
}
