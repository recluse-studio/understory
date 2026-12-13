import * as ManagedRuntime from "effect/ManagedRuntime";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";
import * as SecureRandom from "effect/crypto/SecureRandom";
import * as Socket from "effect/socket/Socket";

import { ManagedRelay } from "@undrstrytools/client-runtime/relay";
import { layerRemoteHttpClient } from "@undrstrytools/client-runtime/rpc";
import * as PrimaryEnvironmentHttpClient from "../environments/primary/httpClient";
import * as PrimaryEnvironmentHttpLayer from "../environments/primary/httpLayer";
import * as ClientTracer from "../observability/clientTracer";

const layerHttpClient = layerRemoteHttpClient((input, init) => globalThis.fetch(input, init));

const layerDisabledDpopSigner = Layer.succeed(
  ManagedRelay.ManagedRelayDpopSigner,
  ManagedRelay.ManagedRelayDpopSigner.of({
    thumbprint: Effect.fail(
      new ManagedRelay.ManagedRelayDpopKeyLoadError({
        keyStore: "indexed-db",
        cause: new Error("Undrstry Connect is disabled in this build."),
      }),
    ),
    createProof: Effect.fn("ManagedRelayDpopSigner.createProof")(({ method, url }) =>
      Effect.fail(
        new ManagedRelay.ManagedRelayDpopProofCreationError({
          method,
          url,
          cause: new Error("Undrstry Connect is disabled in this build."),
        }),
      ),
    ),
  }),
);

const layerDisabledManagedRelay = ManagedRelay.layer({
  relayUrl: "http://relay.invalid",
  clientId: "undrstry-web",
}).pipe(Layer.provide(Layer.mergeAll(layerHttpClient, layerDisabledDpopSigner)));

type RuntimeLayerSource =
  | typeof layerHttpClient
  | typeof SecureRandom.layerWebCrypto
  | typeof layerDisabledDpopSigner
  | typeof layerDisabledManagedRelay
  | typeof Socket.layerWebSocketConstructorGlobal
  | typeof ClientTracer.layer;

const primaryHttpRuntime = ManagedRuntime.make(
  PrimaryEnvironmentHttpClient.layer.pipe(Layer.provide(PrimaryEnvironmentHttpLayer.layer)),
);

export type PrimaryHttpEffectRunner = <A, E>(
  effect: Effect.Effect<A, E, PrimaryEnvironmentHttpClient.PrimaryEnvironmentHttpClient>,
) => Promise<A>;

const livePrimaryHttpRunner: PrimaryHttpEffectRunner = (effect) =>
  primaryHttpRuntime.runPromise(effect);

let primaryHttpRunner = livePrimaryHttpRunner;

export const runPrimaryHttp = <A, E>(
  effect: Effect.Effect<A, E, PrimaryEnvironmentHttpClient.PrimaryEnvironmentHttpClient>,
) => primaryHttpRunner(effect);

export function __setPrimaryHttpRunnerForTests(runner?: PrimaryHttpEffectRunner): void {
  primaryHttpRunner = runner ?? livePrimaryHttpRunner;
}

const layerRuntime = Layer.mergeAll(
  layerHttpClient,
  SecureRandom.layerWebCrypto,
  layerDisabledDpopSigner,
  layerDisabledManagedRelay,
  Socket.layerWebSocketConstructorGlobal,
  ClientTracer.layer,
);

export const runtime: ManagedRuntime.ManagedRuntime<
  Layer.Success<RuntimeLayerSource>,
  Layer.Error<RuntimeLayerSource>
> = ManagedRuntime.make(layerRuntime);

export const layer: Layer.Layer<
  Layer.Success<RuntimeLayerSource>,
  Layer.Error<RuntimeLayerSource>
> = Layer.effectContext(runtime.contextEffect);
