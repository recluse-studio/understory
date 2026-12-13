import { mFallback, msg, type Msg } from "./en.ts";
import type { M } from "./en.ts";

import type { SearchMatchHintField } from "./paletteSearch.ts";

const MATCH_HINT_LABELS: Readonly<Record<SearchMatchHintField, string | Msg>> = {
  "pull-request": msg({ context: "abbreviation of pull request" })`PR`,
  branch: msg("Branch"),
  project: msg("Project"),
  environment: msg("Environment"),
  reference: msg("ID or link"),
};

/** @public */
export function searchMatchHintLabel(field: SearchMatchHintField, resolve: M = mFallback): string {
  return resolve(MATCH_HINT_LABELS[field]);
}
