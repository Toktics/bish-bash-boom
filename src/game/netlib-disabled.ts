/**
 * Zero-Poki stub aliased in place of @poki/netlib during `--mode crazygames` builds
 * so no competitor signaling URLs (poki.io) ever enter a CrazyGames submission ZIP.
 */
export class Network {
  constructor(_gameID: string) {
    throw new Error('Online rooms unavailable in this build');
  }
}
