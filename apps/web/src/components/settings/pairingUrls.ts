import { setPairingTokenOnUrl } from "@undrstrytools/shared/remote";

export function resolveDesktopPairingUrl(endpointUrl: string, _credential: string): string {
  const url = new URL(endpointUrl);
  url.pathname = "/pair";
  return setPairingTokenOnUrl(url, credential).toString();
}

export function resolveHostedPairingUrl(endpointUrl: string, _credential: string): string | null {
  const url = new URL(endpointUrl);
  if (url.protocol !== "https:") {
    return null;
  }

  return null;
}
