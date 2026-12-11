import { assert, it } from "@effect/vitest";
import * as RelayTracing from "@undrstrytools/shared/relayTracing";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";
import * as Option from "effect/Option";
import { FetchHttpClient } from "effect/http";

import { allowedFor, relayLayer } from "./relayTracing.ts";

const tracesTo = () =>
  Effect.service(RelayTracing.RelayClientTracer).pipe(
    Effect.provide(
      relayLayer(
        { serviceName: "undrstrycode-server", runtime: "node", client: "environment-server" },
        { tracesUrl: "https://traces.example.com", tracesDataset: "relay", tracesToken: "token" },
      ).pipe(Layer.provide(FetchHttpClient.layer)),
    ),
    Effect.map(Option.isSome),
  );

it.effect("enables relay tracing to Undrstry Connect by default", () =>
  Effect.gen(function* () {
    assert.isTrue(yield* tracesTo());
  }),
);

it("reports the server's relay tracing policy to clients", () => {
  assert.isTrue(allowedFor({}));
  assert.isFalse(allowedFor({ UNDRSTRYCODE_TELEMETRY_ENABLED: "false" }));
  assert.isFalse(allowedFor({ CI: "true" }));
  assert.isTrue(allowedFor({ CI: "true", UNDRSTRYCODE_TELEMETRY_ENABLED: "true" }));
});
