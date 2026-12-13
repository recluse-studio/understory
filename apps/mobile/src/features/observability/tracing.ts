import Constants from "expo-constants";
import {
  type ReleaseChannel,
  releaseResourceAttributes,
} from "@undrstrytools/shared/releaseResource";
import * as RelayTracing from "@undrstrytools/shared/relayTracing";

import { connectionTracesEnabled } from "./diagnosticsSetting";

export type TracingConfig = RelayTracing.RelayClientTracingConfig;

export interface TracingResource {
  readonly serviceVersion?: string;
  readonly serviceInstanceId: string;
  readonly appVariant: string;
}

const RELEASE_CHANNEL_BY_VARIANT: Readonly<Record<string, ReleaseChannel | undefined>> = {
  development: "dev",
  preview: "preview",
  production: "stable",
};

export function resolveTracingConfig(): TracingConfig | null {
  const config: Partial<Record<keyof TracingConfig, unknown>> | undefined =
    Constants.expoConfig?.extra?.observability;
  const tracesUrl = typeof config?.tracesUrl === "string" ? config.tracesUrl.trim() : "";
  const tracesDataset =
    typeof config?.tracesDataset === "string" ? config.tracesDataset.trim() : "";
  const tracesToken = typeof config?.tracesToken === "string" ? config.tracesToken.trim() : "";
  if (!tracesUrl || !tracesDataset || !tracesToken) return null;
  try {
    const url = new URL(tracesUrl);
    if (url.protocol !== "https:" || url.username || url.password) return null;
    return { tracesUrl: url.toString(), tracesDataset, tracesToken };
  } catch {
    return null;
  }
}

export function layerFromConfig(config: TracingConfig | null, resource: TracingResource) {
  const channel =
    typeof __DEV__ !== "undefined" && __DEV__
      ? "dev"
      : RELEASE_CHANNEL_BY_VARIANT[resource.appVariant];
  return RelayTracing.layer(
    config,
    {
      serviceName: "undrstrycode-mobile",
      serviceVersion: resource.serviceVersion,
      runtime: "react-native",
      serviceInstanceId: resource.serviceInstanceId,
      client: `mobile-${resource.appVariant}`,
      attributes: channel && releaseResourceAttributes(channel),
    },
    { isEnabled: connectionTracesEnabled },
  );
}

export const layer = layerFromConfig(resolveTracingConfig(), {
  serviceVersion: Constants.expoConfig?.version,
  serviceInstanceId: Constants.sessionId,
  appVariant:
    typeof Constants.expoConfig?.extra?.appVariant === "string"
      ? Constants.expoConfig.extra.appVariant
      : "unknown",
});
