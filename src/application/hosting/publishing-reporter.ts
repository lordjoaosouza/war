import type { TunnelFailure, TunnelObstacle } from '../ports/tunnel.ts';

export interface PublishingReporter {
  published(address: string): void;
  blocked(obstacle: TunnelObstacle): void;
  authorizationNeeded(link: string): void;
  failed(failure: TunnelFailure): void;
  reopening(): void;
  gaveUp(): void;
}
