import { isReachableByOthers } from './reachable-address.ts';

const HOST = /^([\w.-]+)(?::\d+)?$/;
const NAME_IN_THE_NETWORK = /^[\w-]+\.local$/i;

const leadsHere = (name: string): boolean => isReachableByOthers(name) || NAME_IN_THE_NETWORK.test(name);

export class VisitedAddress {
  private readonly onChange: () => void;
  private host: string | null = null;

  constructor(onChange: () => void) {
    this.onChange = onChange;
  }

  get latest(): string | null {
    return this.host;
  }

  note(host = ''): void {
    const name = HOST.exec(host)?.[1];
    if (!name || !leadsHere(name) || host === this.host) return;
    this.host = host;
    this.onChange();
  }
}
