import type { Scheduler } from '../ports/scheduler.ts';
import type { Tunnel, TunnelConnection, TunnelFailure } from '../ports/tunnel.ts';
import type { InviteWatch } from './invite-watch.ts';
import type { PublishingReporter } from './publishing-reporter.ts';

const ADDRESS_CHECK_INTERVAL_MS = 1000;
const REOPEN_DELAY_STEP_MS = 2000;
const MAXIMUM_REOPENINGS = 6;

export interface GamePublisherOptions {
  readonly tunnel: Tunnel;
  readonly invites: InviteWatch;
  readonly scheduler: Scheduler;
  readonly reporter: PublishingReporter;
}

export class GamePublisher {
  private readonly tunnel: Tunnel;
  private readonly invites: InviteWatch;
  private readonly scheduler: Scheduler;
  private readonly reporter: PublishingReporter;
  private connection: TunnelConnection | null = null;
  private wasPublished = false;
  private isStopped = false;
  private reopenings = 0;

  constructor({ tunnel, invites, scheduler, reporter }: GamePublisherOptions) {
    this.tunnel = tunnel;
    this.invites = invites;
    this.scheduler = scheduler;
    this.reporter = reporter;
  }

  async publish(): Promise<void> {
    const currentInvite = await this.invites.check();
    if (currentInvite.address) return this.reporter.opened(currentInvite);
    this.reporter.connecting();
    const obstacle = await this.tunnel.findObstacle();
    if (obstacle) return this.reporter.blocked(obstacle);
    this.openTunnel();
    await this.announceAddress();
  }

  stop(): void {
    this.isStopped = true;
    this.connection?.close();
  }

  private openTunnel(): void {
    this.connection = this.tunnel.open({
      onAuthorizationNeeded: (link) => this.reporter.authorizationNeeded(link),
      onClosed: (failure) => this.handleClosing(failure),
    });
  }

  private async announceAddress(): Promise<void> {
    while (!this.isStopped && this.connection?.isRunning) {
      const invite = await this.invites.check();
      if (invite.address) {
        this.wasPublished = true;
        return this.reporter.opened(invite);
      }
      await this.wait(ADDRESS_CHECK_INTERVAL_MS);
    }
  }

  private handleClosing(failure: TunnelFailure): void {
    if (this.isStopped) return;
    if (!this.wasPublished) return this.reporter.failed(failure);
    this.reopenings++;
    if (this.reopenings > MAXIMUM_REOPENINGS) return this.reporter.gaveUp();
    this.reporter.reopening();
    this.scheduler.after(REOPEN_DELAY_STEP_MS * this.reopenings, () => {
      if (!this.isStopped) this.openTunnel();
    });
  }

  private wait(delayMs: number): Promise<void> {
    return new Promise((resolve) => this.scheduler.after(delayMs, resolve));
  }
}
