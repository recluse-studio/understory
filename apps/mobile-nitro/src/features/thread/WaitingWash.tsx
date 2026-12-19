import {
  CYCLES,
  CYCLE_MS,
  waitingChoices,
} from "@undrstrytools/client-runtime/state/waiting-choice";
import { WaitingChoiceView } from "app-undrstryuikit";
import { registerView, type SharedViewProps, viewPropsSetters } from "nitro-ui-renderer";
import { useCallback, useSyncExternalStore } from "react";
import { useIsFocused } from "../../lib/screenState.ts";
import { currentAppState, onAppStateChange } from "../../platform/deviceSignals.ts";
import { useTheme } from "../../ui/theme.ts";

declare module "nitro-ui-renderer" {
  interface ViewDefinitionMap {
    WaitingChoiceView: { view: WaitingChoiceView; props: SharedViewProps };
  }
}

const Background = registerView(
  "WaitingChoiceView",
  () => new WaitingChoiceView(),
  viewPropsSetters,
);

export function WaitingWash({
  choice,
}: {
  readonly choice: { readonly requestId: string; readonly createdAt: string };
}) {
  const theme = useTheme();
  const active = useSyncExternalStore(onAppStateChange, currentAppState) === "active";
  const focused = useIsFocused();
  const { requestId, createdAt } = choice;
  const ref = useCallback(
    (view: WaitingChoiceView | null) => {
      if (!view) return;
      let live = true;
      let unregister: (() => void) | undefined;
      view.setOnBlocked((blocked) => {
        if (!live) return;
        if (blocked) {
          unregister?.();
          unregister = undefined;
          waitingChoices.interrupt();
        } else {
          unregister ??= waitingChoices.register({
            requestId,
            createdAt,
            visible: () => true,
            highlight: (elapsed) => {
              if (elapsed === null) view.stop();
              else view.play(elapsed, CYCLE_MS, CYCLES);
            },
          });
        }
      });
      return () => {
        live = false;
        view.setOnBlocked(undefined);
        unregister?.();
      };
    },
    [requestId, createdAt],
  );
  if (!active || !focused) return null;
  return (
    <Background
      ref={ref}
      layout={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0 }}
      style={{ background: theme.primary, cornerRadius: 20, opacity: 0 }}
    />
  );
}
