export type TunnelObstacle = 'notInstalled' | 'disconnected' | 'loginFailed' | 'noFreePort';

export interface TunnelFailure {
  readonly kind: 'permissionDenied' | 'httpsDisabled' | 'unknown';
  readonly output: string;
}

export interface TunnelObserver {
  onAuthorizationNeeded(link: string): void;
  onClosed(failure: TunnelFailure): void;
}

export interface TunnelConnection {
  readonly isRunning: boolean;
  close(): void;
}

export interface Tunnel {
  findObstacle(): Promise<TunnelObstacle | null>;
  open(observer: TunnelObserver): TunnelConnection;
}
