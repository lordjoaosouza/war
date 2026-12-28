import type { Invite } from '#application/contracts/invite.ts';
import type { InviteLocator } from '#application/ports/invite-locator.ts';

const ADDRESS_IN_THE_NETWORK = /^http:\/\/[\d.]+(:\d+)?$/;
const TRAILING_SLASHES = /\/+$/;

export class FixedInviteLocator implements InviteLocator {
  private readonly invite: Invite;

  constructor(publicAddress: string) {
    const address = publicAddress.replace(TRAILING_SLASHES, '');
    this.invite = { reach: ADDRESS_IN_THE_NETWORK.test(address) ? 'network' : 'internet', address };
  }

  async locate(): Promise<Invite> {
    return this.invite;
  }
}
