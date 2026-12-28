import { InviteWatch } from '#application/hosting/invite-watch.ts';
import type { InviteLocator } from '#application/ports/invite-locator.ts';
import type { Room } from '#application/room/room.ts';
import { findComputerAddress } from '#infrastructure/network/computer-address.ts';
import { FixedInviteLocator } from '#infrastructure/network/fixed-invite-locator.ts';
import { NetworkInviteLocator } from '#infrastructure/network/network-invite-locator.ts';
import { VisitedAddress } from '#infrastructure/network/visited-address.ts';
import { FunnelInviteLocator } from '#infrastructure/tailscale/funnel-invite-locator.ts';
import type { Access, GameServerSettings } from './settings.ts';

export interface InviteService {
  readonly invites: InviteWatch;
  readonly onVisit: (host: string | undefined) => void;
}

const LOCATORS: Readonly<Record<Access, (port: number, visited: VisitedAddress) => InviteLocator>> = {
  local: (port, visited) => new NetworkInviteLocator({ port, visited, findAddress: findComputerAddress }),
  tailscale: (port) => new FunnelInviteLocator(port),
};

export function inviteServiceFor(
  { access, publicAddress }: GameServerSettings,
  port: number,
  room: Room,
): InviteService {
  const visited = new VisitedAddress(() => void invites.check());
  const locator = publicAddress ? new FixedInviteLocator(publicAddress) : LOCATORS[access](port, visited);
  const invites = new InviteWatch(locator, room);
  return { invites, onVisit: (host) => visited.note(host) };
}
