import type { LocalAgentActivitySource } from "@undrstrytools/client-runtime/state/local-agent-activity";
import { msg } from "@undrstrytools/shared/en";

export const AGENT_ACTIVITY_WIDGET_STALE_AFTER_MS = 10 * 60_000;

export function buildAgentActivityWidgetPayload(source: LocalAgentActivitySource, now: number) {
  const updatedAt = new Date(now).toISOString();
  const aggregate = source.kind === "snapshot" ? source.aggregate : null;
  if (!aggregate) {
    return {
      props: {
        title: "Understory",
        subtitle:
          source.kind === "disabled" ? msg("Agent activity is off") : msg("No active agents"),
        activeCount: 0,
        updatedAt,
        activities: [],
      },
      expiries: [],
    };
  }

  const inFlight = aggregate.activities.some(
    (row) => row.phase !== "completed" && row.phase !== "failed",
  );
  return {
    props: { ...aggregate, updatedAt },
    expiries: inFlight ? [now + AGENT_ACTIVITY_WIDGET_STALE_AFTER_MS] : [],
  };
}
