import type { Invite } from '../contracts/invite.ts';
import type { TunnelFailure, TunnelObstacle } from '../ports/tunnel.ts';

export interface PublishingReporter {
  connecting(): void;
  opened(invite: Invite): void;
  blocked(obstacle: TunnelObstacle): void;
  loginNeeded(link: string): void;
  authorizationNeeded(link: string): void;
  failed(failure: TunnelFailure): void;
  reopening(): void;
  gaveUp(): void;
}
