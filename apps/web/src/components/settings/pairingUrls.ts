import { setPairingTokenOnUrl } from "@undrstrytools/shared/remote";

export function resolveDesktopPairingUrl(endpointUrl: string, credential: string): string {
  return setPairingTokenOnUrl(new URL("/pair", endpointUrl), credential).toString();
}
