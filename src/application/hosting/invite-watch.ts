import type { InviteLocator } from '../ports/invite-locator.ts';

export interface InviteHolder {
  updateInvite(invite: string | null): void;
}

export class InviteWatch {
  private readonly locator: InviteLocator;
  private readonly holder: InviteHolder;

  constructor(locator: InviteLocator, holder: InviteHolder) {
    this.locator = locator;
    this.holder = holder;
  }

  async check(): Promise<string | null> {
    const invite = await this.locator.locate();
    this.holder.updateInvite(invite);
    return invite;
  }
}
