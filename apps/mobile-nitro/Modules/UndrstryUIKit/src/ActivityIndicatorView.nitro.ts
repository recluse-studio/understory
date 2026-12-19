import { Android, iOS } from "nitro-core";
import type { View } from "nitro-ui-renderer/hybrids";

export * from "#nitro/ActivityIndicatorView";

/** Still progress mark for work without a known percentage. */
@iOS({ language: "swift", implementation: { className: "HybridActivityIndicatorView" } })
@Android({ language: "kotlin", implementation: { className: "HybridActivityIndicatorView" } })
export declare class ActivityIndicatorView extends View {
  public constructor();
}
