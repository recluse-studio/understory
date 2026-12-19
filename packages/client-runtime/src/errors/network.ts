import { msg } from "@undrstrytools/shared/en";

export const NETWORK_BLOCKING_HINT = msg(
  "Check the network address and confirm this device can reach the computer over the local network, Tailscale or SSH.",
);

/** For a host that stopped answering on an open connection, so the network path was already working. */
export const UNRESPONSIVE_HOST_HINT = msg("It may be overloaded, asleep, or off the network.");
