import { rollDiceHighestFirst } from '../../random/dice.ts';
import type { RandomSource } from '../../random/random-source.ts';
import type { BattleOutcome } from '../match-event.ts';

export type BattleLosses = Pick<BattleOutcome, 'attackLosses' | 'defenseLosses'>;

export function compareDice(attack: readonly number[], defense: readonly number[]): BattleLosses {
  const pairs = Math.min(attack.length, defense.length);
  const defenseLosses = defense.slice(0, pairs).filter((value, pair) => attack[pair] > value).length;
  return { attackLosses: pairs - defenseLosses, defenseLosses };
}

export function fightBattle(attackDice: number, defenseDice: number, random: RandomSource): BattleOutcome {
  const attack = rollDiceHighestFirst(attackDice, random);
  const defense = rollDiceHighestFirst(defenseDice, random);
  return { attack, defense, ...compareDice(attack, defense) };
}
