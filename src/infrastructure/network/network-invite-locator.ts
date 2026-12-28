import type { Invite } from '#application/contracts/invite.ts';
import type { InviteLocator } from '#application/ports/invite-locator.ts';
import type { VisitedAddress } from './visited-address.ts';

export interface NetworkInviteLocatorOptions {
  readonly port: number;
  readonly visited: VisitedAddress;
  readonly findAddress: () => Promise<string | null>;
}

export class NetworkInviteLocator implements InviteLocator {
  private readonly port: number;
  private readonly visited: VisitedAddress;
  private readonly findAddress: () => Promise<string | null>;

  constructor({ port, visited, findAddress }: NetworkInviteLocatorOptions) {
    this.port = port;
    this.visited = visited;
    this.findAddress = findAddress;
  }

  async locate(): Promise<Invite> {
    const address = await this.findAddress();
    const host = address ? `${address}:${this.port}` : this.visited.latest;
    return { reach: 'network', address: host && `http://${host}` };
  }
}
