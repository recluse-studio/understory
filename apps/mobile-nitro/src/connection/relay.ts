import { DpopProof, ManagedRelay } from "@undrstrytools/client-runtime/relay";
import { RelayMobileClientId } from "@undrstrytools/contracts/relay";
import * as Effect from "effect/Effect";
import * as Layer from "effect/Layer";

import { makeLoadOrCreateProofKey } from "../cloud/dpop.ts";
import { undrstryPlatform } from "../platform/native.ts";

// Direct pairings also need this key to renew sessions, even with the managed relay disabled.
const layerDpopSigner = DpopProof.layerSigner({
  keyStore: "expo-secure-store",
  loadOrCreateKey: Effect.suspend(() => makeLoadOrCreateProofKey(undrstryPlatform())),
});

export const layer = ManagedRelay.layer({
  relayUrl: "http://relay.invalid",
  clientId: RelayMobileClientId,
}).pipe(Layer.provideMerge(layerDpopSigner));
