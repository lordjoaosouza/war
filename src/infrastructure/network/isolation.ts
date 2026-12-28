import { readFileSync, readdirSync } from 'node:fs';
import { release } from 'node:os';
import { join } from 'node:path';

const VIRTUAL_MACHINE_KERNEL = /linuxkit|microsoft|orbstack/i;
const CARDS_DIRECTORY = '/sys/class/net';

function readIndex(card: string, file: 'ifindex' | 'iflink'): string | null {
  try {
    return readFileSync(join(CARDS_DIRECTORY, card, file), 'utf8').trim();
  } catch {
    return null;
  }
}

function cardsInSight(): string[] {
  try {
    return readdirSync(CARDS_DIRECTORY);
  } catch {
    return [];
  }
}

export const isVirtualMachine = (): boolean => VIRTUAL_MACHINE_KERNEL.test(release());

export function isWiredToAnotherSystem(card: string): boolean {
  const otherEnd = readIndex(card, 'iflink');
  return otherEnd !== null && !cardsInSight().some((name) => readIndex(name, 'ifindex') === otherEnd);
}
