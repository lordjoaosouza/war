import { rollDie } from '../../random/dice.ts';
import type { RandomSource } from '../../random/random-source.ts';
import type { Roll } from '../match-event.ts';
import type { PlayerId } from '../match.ts';

export interface RollOff {
  readonly rounds: readonly (readonly Roll[])[];
  readonly winner: PlayerId;
}

export function rollOff(players: readonly PlayerId[], random: RandomSource): RollOff {
  const rounds: Roll[][] = [];
  let contenders = players;
  while (contenders.length > 1) {
    const rolls = contenders.map((player) => ({ player, value: rollDie(random) }));
    const highest = Math.max(...rolls.map(({ value }) => value));
    rounds.push(rolls);
    contenders = rolls.filter(({ value }) => value === highest).map(({ player }) => player);
  }
  return { rounds, winner: contenders[0] };
}
