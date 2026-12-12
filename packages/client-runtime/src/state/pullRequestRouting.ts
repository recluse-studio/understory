import type { EnvironmentId, ProjectId, PullRequestRef } from "@undrstrytools/contracts";
import {
  requestGuarded as request,
  type EnvironmentRpcInput,
  type EnvironmentUnaryRpcTag,
} from "../rpc/client.ts";

export interface PullRequestRouterOptions {
  readonly onServingProject?: (
    environmentId: EnvironmentId,
    reference: PullRequestRef,
    servingProjectId: ProjectId | undefined,
  ) => void;
}

export function createPullRequestRouter(_options?: PullRequestRouterOptions) {
  return <T extends EnvironmentUnaryRpcTag>(
    tag: T,
    input: EnvironmentRpcInput<T>,
    sourceRead?: ReturnType<typeof request<T>>,
  ) => sourceRead ?? request(tag, input);
}
