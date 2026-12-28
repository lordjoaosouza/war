import { BlockList, isIPv4 } from 'node:net';

const HIDDEN_FROM_OTHERS = new BlockList();
HIDDEN_FROM_OTHERS.addAddress('0.0.0.0');
HIDDEN_FROM_OTHERS.addSubnet('127.0.0.0', 8);
HIDDEN_FROM_OTHERS.addSubnet('169.254.0.0', 16);
HIDDEN_FROM_OTHERS.addSubnet('100.64.0.0', 10);

export const isReachableByOthers = (address: string): boolean =>
  isIPv4(address) && !HIDDEN_FROM_OTHERS.check(address);
