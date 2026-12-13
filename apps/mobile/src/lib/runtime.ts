import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";
import * as ManagedRuntime from "effect/ManagedRuntime";
import * as SecureRandom from "effect/crypto/SecureRandom";
import { getRandomValues } from "expo-crypto";

import { ManagedRelay } from "@undrstrytools/client-runtime/relay";
import { layerRemoteHttpClient } from "@undrstrytools/client-runtime/rpc";

import * as Tracing from "../features/observability/tracing";
import * as NativeWebSocket from "../native/nativeWebSocket";
import * as Persistence from "../persistence/layer";
import { disposeOnFoundationReplace, type FoundationHotModule } from "./foundation-fast-refresh";
import { whenProtectedDataAvailable } from "./protectedData";

declare const module: { readonly hot?: FoundationHotModule } | undefined;

const layerHttpClient = layerRemoteHttpClient(fetch);
const layerSecureRandom = Layer.succeed(
  SecureRandom.SecureRandom,
  SecureRandom.make((size) => getRandomValues(new Uint8Array(size))),
);

const layerDisabledDpopSigner = Layer.succeed(
  ManagedRelay.ManagedRelayDpopSigner,
  ManagedRelay.ManagedRelayDpopSigner.of({
    thumbprint: Effect.fail(
      new ManagedRelay.ManagedRelayDpopKeyLoadError({
        keyStore: "expo-secure-store",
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
  clientId: "undrstry-mobile",
});

type RuntimeLayerSource =
  | typeof layerDisabledManagedRelay
  | typeof NativeWebSocket.layer
  | typeof layerDisabledDpopSigner
  | typeof layerHttpClient
  | typeof layerSecureRandom
  | typeof Persistence.layer
  | typeof Tracing.layer;

const layerRuntime = Layer.mergeAll(
  layerDisabledManagedRelay,
  NativeWebSocket.layer,
  layerSecureRandom,
).pipe(
  Layer.provideMerge(layerDisabledDpopSigner),
  Layer.provideMerge(layerHttpClient),
  Layer.provideMerge(Tracing.layer.pipe(Layer.provide(layerHttpClient))),
  Layer.provideMerge(Persistence.layer),
  // These layers read the keychain and the database while they build, and a
  // failed build is kept for the life of the process.
  Layer.provide(Layer.effectDiscard(Effect.promise(whenProtectedDataAvailable))),
);

export const runtime: ManagedRuntime.ManagedRuntime<
  Layer.Success<RuntimeLayerSource>,
  Layer.Error<RuntimeLayerSource>
> = ManagedRuntime.make(layerRuntime);

export const layer: Layer.Layer<
  Layer.Success<RuntimeLayerSource>,
  Layer.Error<RuntimeLayerSource>
> = Layer.effectContext(runtime.contextEffect);

disposeOnFoundationReplace(typeof module === "undefined" ? undefined : module.hot, () =>
  runtime.dispose(),
);
