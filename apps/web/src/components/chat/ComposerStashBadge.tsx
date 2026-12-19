import { useGT } from "@undrstrytools/client-runtime/en";
import { BookmarkIcon } from "lucide-react";
import { memo } from "react";

import { cn } from "~/lib/utils";
import { ComposerBanner } from "./ComposerBanner";

export const ComposerStashBadge = memo(function ComposerStashBadge(props: {
  count: number;
  menuOpen: boolean;
  onToggleMenu: () => void;
}) {
  const gt = useGT();
  if (props.count === 0) return null;
  const count = (
    <ComposerBanner.Count
      key={props.count}
      className="text-muted-foreground motion-safe:animate-settle"
    >
      {props.count}
    </ComposerBanner.Count>
  );

  return (
    <ComposerBanner.Root
      density="comfortable"
      width="content"
      data-composer-shoulder-tab
      className="ml-auto"
    >
      <ComposerBanner.Row
        render={<button type="button" />}
        data-prompt-stash-badge="true"
        aria-label={gt`Stashed prompts: ${{ count: props.count }}. Open stash.`}
        aria-expanded={props.menuOpen}
        className={cn(
          "transition-colors duration-140",
          props.menuOpen && "pointer-events-none",
          props.menuOpen ? "text-foreground" : "text-muted-foreground hover:text-foreground",
        )}
        onPointerDown={(event) => event.preventDefault()}
        onClick={props.onToggleMenu}
      >
        <ComposerBanner.Icon>
          <BookmarkIcon />
        </ComposerBanner.Icon>
        <ComposerBanner.Content>
          {gt({ context: "noun, saved prompts set aside for later" })`Stash`}
        </ComposerBanner.Content>
        <ComposerBanner.Actions>{count}</ComposerBanner.Actions>
      </ComposerBanner.Row>
    </ComposerBanner.Root>
  );
});
