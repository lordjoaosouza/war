import type { Invite } from '../contracts/invite.ts';

export interface InviteLocator {
  locate(): Promise<Invite>;
}
