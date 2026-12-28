import { isReachableByOthers } from './reachable-address.ts';

export interface NetworkCard {
  readonly name: string;
  readonly address: string;
}

const VIRTUAL_CARDS = [
  'br-',
  'bridge',
  'cni',
  'docker',
  'lxc',
  'lxd',
  'podman',
  'ppp',
  'tailscale',
  'tap',
  'tun',
  'utun',
  'vboxnet',
  'veth',
  'virbr',
  'virtualbox',
  'vmnet',
  'vmware',
  'wg',
  'zerotier',
  'zt',
];

const isVirtual = (name: string): boolean => VIRTUAL_CARDS.some((prefix) => name.toLowerCase().startsWith(prefix));

export function chooseAddress(cards: readonly NetworkCard[], outgoingAddress: string | null): string | null {
  const candidates = cards
    .filter(({ name, address }) => !isVirtual(name) && isReachableByOthers(address))
    .map(({ address }) => address);
  return candidates.find((address) => address === outgoingAddress) ?? candidates[0] ?? null;
}
