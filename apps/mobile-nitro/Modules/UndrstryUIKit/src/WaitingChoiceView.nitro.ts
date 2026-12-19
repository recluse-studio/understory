import { Android, iOS } from "nitro-core";
import type { View } from "nitro-ui-renderer/hybrids";

export * from "#nitro/WaitingChoiceView";

@iOS({ language: "swift", implementation: { className: "HybridWaitingChoiceView" } })
@Android({ language: "kotlin", implementation: { className: "HybridWaitingChoiceView" } })
export declare class WaitingChoiceView extends View {
  public constructor();
  setOnBlocked(listener: ((blocked: boolean) => void) | undefined): void;
  play(elapsedMs: number, cycleMs: number, cycles: number): void;
  stop(): void;
}
