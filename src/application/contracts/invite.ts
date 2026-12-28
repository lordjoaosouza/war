export type Invite =
  | { readonly reach: 'computer'; readonly address: null }
  | { readonly reach: 'network'; readonly address: string | null }
  | { readonly reach: 'internet'; readonly address: string };

export const NO_INVITE: Invite = { reach: 'computer', address: null };

export const isSameInvite = (one: Invite, other: Invite): boolean =>
  one.reach === other.reach && one.address === other.address;
