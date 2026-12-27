import type { TunnelFailure, TunnelObstacle } from '#application/ports/tunnel.ts';

export interface GameAddresses {
  readonly players: string;
  readonly board: string;
}

export interface CliMessages {
  readonly buildingScreens: string;
  readonly shuttingDown: string;
  serverReady(address: string): string;
  matchResumed(round: number): string;
  portInUse(port: number, alternative: number): string;
  localAddresses(addresses: GameAddresses): string;
  publicAddresses(addresses: GameAddresses, localBoard: string): string;
  noPublicLink(command: string): string;
  publicLink(address: string): string;
  tunnelObstacle(obstacle: TunnelObstacle): string;
  tunnelAuthorization(link: string): string;
  tunnelFailure(failure: TunnelFailure): string;
  readonly tunnelReopening: string;
  readonly tunnelGaveUp: string;
  botDisconnected(name: string): string;
  serverUnreachable(address: string, reason: string): string;
}
