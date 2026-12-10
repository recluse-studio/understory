import { AudioPlayer, type AudioPlayerStatus } from "app-undrstryuikit";

export type { AudioPlayerStatus };

export function createAudioPlayer(): AudioPlayer {
  return new AudioPlayer();
}
