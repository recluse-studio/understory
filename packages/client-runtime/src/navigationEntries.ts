import { msg } from "@undrstrytools/shared/en";

export const OPTIONAL_NAVIGATION_ENTRIES = ["issues", "usage"] as const;

export const NAVIGATION_ENTRY_LABELS = {
  issues: msg({ context: "sidebar link to the list of issues" })`Issues`,
  usage: msg("Usage"),
};
