import { NO_INVITE, type Invite } from '#application/contracts/invite.ts';
import type { InviteLocator } from '#application/ports/invite-locator.ts';
import { findPublicAddress, readServeConfig } from './serve-config.ts';

export class FunnelInviteLocator implements InviteLocator {
  private readonly port: number;

  constructor(port: number) {
    this.port = port;
  }

  async locate(): Promise<Invite> {
    const address = findPublicAddress(await readServeConfig(), this.port);
    return address ? { reach: 'internet', address } : NO_INVITE;
  }
}
