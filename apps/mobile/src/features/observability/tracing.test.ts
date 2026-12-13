import { expect, it } from "@effect/vitest";
import * as Cause from "effect/Cause";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";
import { vi } from "vite-plus/test";

import { layerRemoteHttpClient } from "@undrstrytools/client-runtime/rpc";
import { withRelayClientTracing } from "@undrstrytools/shared/relayTracing";

import { setConnectionTracesEnabled } from "./diagnosticsSetting";
import * as Tracing from "./tracing";

const extra = vi.hoisted(() => ({ observability: undefined as unknown }));
vi.mock("expo-constants", () => ({ default: { expoConfig: { extra } } }));
vi.mock("../../persistence/imperative", () => ({
  loadPreferences: async () => ({ connectionTracesEnabled: false }),
}));

it("only enables a complete HTTPS tracing destination without URL credentials", () => {
  const config = {
    tracesUrl: "https://traces.example.test/ingest",
    tracesDataset: "mobile",
    tracesToken: "ingest-token",
  };
  for (const observability of [
    undefined,
    { ...config, tracesDataset: " " },
    { ...config, tracesToken: 1 },
    { ...config, tracesUrl: "http://traces.example.test" },
    { ...config, tracesUrl: "https://user:password@traces.example.test" },
    { ...config, tracesUrl: "invalid" },
  ]) {
    extra.observability = observability;
    expect(Tracing.resolveTracingConfig()).toBeNull();
  }
  extra.observability = {
    ...config,
    tracesUrl: " " + config.tracesUrl,
    tracesToken: " ingest-token ",
  };
  expect(Tracing.resolveTracingConfig()).toEqual(config);
  extra.observability = undefined;
});

const layerTracingTo = (fetchFn: typeof fetch) =>
  Tracing.layerFromConfig(
    {
      tracesUrl: "https://api.axiom.test/v1/traces",
      tracesDataset: "mobile-traces",
      tracesToken: "public-ingest-token",
    },
    {
      appVariant: "test",
      serviceInstanceId: "test-instance",
      serviceVersion: "1.2.3",
    },
  ).pipe(Layer.provide(layerRemoteHttpClient(fetchFn)));

it.effect.each([false, true])("gates relay sends and preserves typed failures (%s)", (enabled) => {
  setConnectionTracesEnabled(enabled);
  const fetchFn = vi.fn<typeof fetch>(async () => new Response(null, { status: 202 }));
  const layerTracing = layerTracingTo(fetchFn);
  const failure = { durationNanos: 1n };
  const layerTracedApplication = Layer.effectDiscard(
    Effect.fail(failure).pipe(
      Effect.withSpan("mobile.test.failed-span"),
      withRelayClientTracing,
      Effect.exit,
      Effect.flatMap((exit) => {
        const reason = exit._tag === "Failure" ? exit.cause.reasons[0] : undefined;
        return reason && Cause.isFailReason(reason)
          ? Effect.sync(() => {
              expect(reason.error).toBe(failure);
            })
          : Effect.die(new Error("Expected the original typed failure."));
      }),
    ),
  ).pipe(Layer.provide(layerTracing));

  return Layer.build(layerTracedApplication).pipe(
    Effect.scoped,
    Effect.andThen(
      Effect.sync(() => {
        expect(fetchFn).toHaveBeenCalledTimes(Number(enabled));
        if (!enabled) return;
        expect(new TextDecoder().decode(fetchFn.mock.calls[0]?.[1]?.body as Uint8Array)).toContain(
          "mobile.test.failed-span",
        );
      }),
    ),
  );
});
