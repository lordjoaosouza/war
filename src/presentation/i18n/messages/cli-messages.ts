import type { TunnelFailure, TunnelObstacle } from '#application/ports/tunnel.ts';

export interface GameOnThisComputer {
  readonly address: string;
  readonly port: number;
}

export interface CliMessages {
  readonly usage: string;
  unknownOptions(options: readonly string[]): string;
  readonly buildingScreens: string;
  readonly shuttingDown: string;
  serverReady(address: string): string;
  matchResumed(round: number): string;
  portInUse(port: number, alternative: number): string;
  openToNetwork(address: string | null, game: GameOnThisComputer): string;
  openToInternet(address: string, game: GameOnThisComputer): string;
  readonly tunnelConnecting: string;
  tunnelObstacle(obstacle: TunnelObstacle): string;
  tunnelLogin(link: string): string;
  tunnelAuthorization(link: string): string;
  tunnelFailure(failure: TunnelFailure): string;
  readonly tunnelReopening: string;
  readonly tunnelGaveUp: string;
  botDisconnected(name: string): string;
  serverUnreachable(address: string, reason: string): string;
}
