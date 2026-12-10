import type { PullRequestChangeBreakdown } from "@undrstrytools/contracts";
import { summarizeChangedFiles } from "@undrstrytools/shared/changedFileKind";
import type { ProviderFileStats } from "@undrstrytools/source-control-core/server/PullRequestProvider";

export function toChangeBreakdown(stats: ProviderFileStats): PullRequestChangeBreakdown {
  if (stats.truncated) return null;
  return summarizeChangedFiles(stats.files);
}
