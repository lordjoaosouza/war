import type { Invite } from '../contracts/invite.ts';
import type { InviteLocator } from '../ports/invite-locator.ts';

export interface InviteHolder {
  updateInvite(invite: Invite): void;
}

export class InviteWatch {
  private readonly locator: InviteLocator;
  private readonly holder: InviteHolder;

  constructor(locator: InviteLocator, holder: InviteHolder) {
    this.locator = locator;
    this.holder = holder;
  }

  async check(): Promise<Invite> {
    const invite = await this.locator.locate();
    this.holder.updateInvite(invite);
    return invite;
  }
}
