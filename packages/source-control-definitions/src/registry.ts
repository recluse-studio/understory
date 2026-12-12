import { makeSourceControlDefinitionRegistry } from "@undrstrytools/source-control-core/shared/definition";
import * as CursorOrigin from "@undrstrytools/source-control-cursor-origin/shared/definition";
import * as GitHub from "@undrstrytools/source-control-github/shared/definition";

/**
 * GitHub comes first as the client default for unknown hosts. Cursor Origin claims URLs first
 * because GitHub accepts the same routes on any hostname.
 */
export const builtInSourceControlDefinitions = makeSourceControlDefinitionRegistry(
  [GitHub.definition, CursorOrigin.definition],
  {
    claimChangeRequestUrlsFirst: [CursorOrigin.definition.kind],
    recognizeRemotesIn: [CursorOrigin.definition.kind, GitHub.definition.kind],
  },
);
