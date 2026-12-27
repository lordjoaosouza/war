import type { InviteLocator } from '#application/ports/invite-locator.ts';
import { findPublicAddress, readServeConfig } from './serve-config.ts';

export class FunnelInviteLocator implements InviteLocator {
  private readonly port: number;

  constructor(port: number) {
    this.port = port;
  }

  async locate(): Promise<string | null> {
    return findPublicAddress(await readServeConfig(), this.port);
  }
}
