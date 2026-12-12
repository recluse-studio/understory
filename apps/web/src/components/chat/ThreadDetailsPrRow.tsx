import type { EnvironmentProject } from "@undrstrytools/client-runtime/state/shell";
import type { EnvironmentId, PullRequestRef } from "@undrstrytools/contracts";
import { ArrowUpRightIcon } from "lucide-react";
import type { MouseEvent as ReactMouseEvent } from "react";

import type { ComposerThreadTarget } from "~/composerDraftStore";
import { type PrStatusIndicator, type ThreadPr } from "../ThreadStatusIndicators";
import { ThreadDetailsControl } from "./ThreadDetailsControl";

export function ThreadDetailsPrRow({
  pr,
  number,
  status: _status,
  label,
  onOpen,
}: {
  environmentId: EnvironmentId;
  pr: ThreadPr;
  number: number;
  reference?: Pick<PullRequestRef, "host" | "repository" | "number"> | null;
  status: PrStatusIndicator | null;
  project: EnvironmentProject | null;
  label: string;
  onOpen: (event: ReactMouseEvent<HTMLElement>) => void;
  onActed?: () => void;
  onStopWatching?: (() => void) | undefined;
  composerTarget?: ComposerThreadTarget | undefined;
}) {
  return (
    <ThreadDetailsControl part="row" onClick={onOpen}>
      <ArrowUpRightIcon className="size-3.5 shrink-0" />
      <span className="truncate">{pr?.title || `${label} #${number}`}</span>
    </ThreadDetailsControl>
  );
}
