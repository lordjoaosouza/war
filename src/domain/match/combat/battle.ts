import { rollDiceHighestFirst } from '../../random/dice.ts';
import type { RandomSource } from '../../random/random-source.ts';
import type { BattleOutcome } from '../match-event.ts';

export function fightBattle(attackDice: number, defenseDice: number, random: RandomSource): BattleOutcome {
  const attack = rollDiceHighestFirst(attackDice, random);
  const defense = rollDiceHighestFirst(defenseDice, random);
  const pairs = Math.min(attack.length, defense.length);
  const defenseLosses = defense.slice(0, pairs).filter((value, pair) => attack[pair] > value).length;
  return { attack, defense, attackLosses: pairs - defenseLosses, defenseLosses };
}
