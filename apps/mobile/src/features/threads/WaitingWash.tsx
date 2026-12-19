import {
  CYCLES,
  CYCLE_MS,
  waitingChoices,
} from "@undrstrytools/client-runtime/state/waiting-choice";
import { useIsFocused } from "@react-navigation/native";
import { useLayoutEffect, useRef } from "react";
import { Animated, useAnimatedValue, type ViewInstance } from "react-native";
import { useAppActive, useReduceMotionEnabled } from "../../lib/appState";

// Read the native layout only at the quiet deadline, including clipped child approvals.
function isVisible(view: ViewInstance | null) {
  if (!view?.isConnected) return false;
  let { top, bottom, left, right } = view.getBoundingClientRect();
  for (let parent = view.parentElement; parent; parent = parent.parentElement) {
    const bounds = parent.getBoundingClientRect();
    if (!bounds.width || !bounds.height) continue;
    top = Math.max(top, bounds.top);
    bottom = Math.min(bottom, bounds.bottom);
    left = Math.max(left, bounds.left);
    right = Math.min(right, bounds.right);
    if (top >= bottom || left >= right) return false;
  }
  return top < bottom && left < right;
}

export function WaitingWash({
  choice,
}: {
  readonly choice: { readonly requestId: string; readonly createdAt: string };
}) {
  const { requestId, createdAt } = choice;
  const active = useAppActive();
  const focused = useIsFocused();
  const reduced = useReduceMotionEnabled();
  const view = useRef<ViewInstance>(null);
  const opacity = useAnimatedValue(0, { useNativeDriver: true });

  // oxlint-disable-next-line undrstrycode/no-unreasoned-state-sync -- drive only the visible request's background on the native compositor
  useLayoutEffect(() => {
    if (!active || !focused || reduced) return;
    return waitingChoices.register({
      requestId,
      createdAt,
      visible: () => isVisible(view.current),
      highlight: (elapsed) => {
        opacity.stopAnimation();
        opacity.setValue(0);
        if (elapsed === null) return;
        const duration = CYCLES * CYCLE_MS - elapsed;
        Animated.timing(opacity, {
          toValue: 0.08,
          duration,
          easing: (t) => (1 - Math.cos((2 * Math.PI * (elapsed + t * duration)) / CYCLE_MS)) / 2,
          isInteraction: false,
          useNativeDriver: true,
        }).start();
      },
    });
  }, [active, createdAt, focused, opacity, reduced, requestId]);

  return (
    <Animated.View
      ref={view}
      pointerEvents="none"
      className="absolute inset-0 rounded-[20px] bg-primary"
      style={{ opacity }}
    />
  );
}
