import { isAppActive } from "../../lib/appState";
import {
  AGENT_ACTIVITY_WIDGET_STALE_AFTER_MS,
  type AgentActivityWidgetSource,
} from "../../widgets/agentActivityWidgetTimeline";
import { publishAgentActivityWidget } from "../../widgets/publishAgentActivityWidget";

export async function syncAgentLiveActivity(source: AgentActivityWidgetSource) {
  await Promise.all([publishAgentActivityWidget(source), updateLockScreen(source)]);
}

async function updateLockScreen(source: AgentActivityWidgetSource) {
  const { default: AgentActivity } = await import("../../widgets/AgentActivity");
  // Older binaries can display Live Activities but lack dismissEnded.
  try {
    AgentActivity.dismissEnded();
  } catch (error) {
    console.warn("Could not dismiss ended Live Activities", error);
  }
  const [current, ...duplicates] = AgentActivity.getInstances();
  await Promise.all(duplicates.map((activity) => activity.end("immediate")));
  if (source.kind !== "snapshot" || !source.aggregate) {
    await current?.end("immediate");
    return;
  }
  const stale = new Date(Date.now() + AGENT_ACTIVITY_WIDGET_STALE_AFTER_MS);
  if (current) {
    await current.update(source.aggregate, stale);
  } else if (isAppActive()) {
    AgentActivity.start(source.aggregate, undefined, stale);
  }
}
