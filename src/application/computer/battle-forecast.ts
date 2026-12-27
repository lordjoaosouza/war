import { compareDice, type BattleLosses } from '#domain/match/combat/battle.ts';
import { MAXIMUM_DICE } from '#domain/match/match-limits.ts';

export interface BattleForecast {
  readonly victory: number;
  readonly attackersLeft: number;
  readonly defendersLeft: number;
}

interface Exchange extends BattleLosses {
  readonly odds: number;
}

const DIE_VALUES = [6, 5, 4, 3, 2, 1];
const LARGEST_STACK = 45;

const diceFor = (armies: number): number => Math.min(armies, MAXIMUM_DICE);

const average = (total: number, weight: number): number => (weight > 0 ? total / weight : 0);

const rollsOf = (dice: number): number[][] =>
  dice === 0
    ? [[]]
    : rollsOf(dice - 1).flatMap((roll) => DIE_VALUES.map((value) => [...roll, value].sort((a, b) => b - a)));

function exchangesOf(attackDice: number, defenseDice: number): Exchange[] {
  const defenses = rollsOf(defenseDice);
  const losses = rollsOf(attackDice).flatMap((attack) => defenses.map((defense) => compareDice(attack, defense)));
  const byDefenseLosses = Object.values(Object.groupBy(losses, ({ defenseLosses }) => defenseLosses));
  return byDefenseLosses.map((equal) => ({ ...equal![0], odds: equal!.length / losses.length }));
}

function continueBattle(
  table: readonly (readonly BattleForecast[])[],
  exchanges: readonly Exchange[],
  attackers: number,
  defenders: number,
): BattleForecast {
  let victory = 0;
  let attackersLeft = 0;
  let defendersLeft = 0;
  for (const { odds, attackLosses, defenseLosses } of exchanges) {
    const next = table[attackers - attackLosses][defenders - defenseLosses];
    victory += odds * next.victory;
    attackersLeft += odds * next.victory * next.attackersLeft;
    defendersLeft += odds * (1 - next.victory) * next.defendersLeft;
  }
  return {
    victory,
    attackersLeft: average(attackersLeft, victory),
    defendersLeft: average(defendersLeft, 1 - victory),
  };
}

function forecastEveryBattle(): BattleForecast[][] {
  const diceCounts = Array.from({ length: MAXIMUM_DICE + 1 }, (_, dice) => dice);
  const exchanges = diceCounts.map((attack) => diceCounts.map((defense) => exchangesOf(attack, defense)));
  const table: BattleForecast[][] = [];
  for (let attackers = 0; attackers <= LARGEST_STACK; attackers++) {
    table.push([{ victory: 1, attackersLeft: attackers, defendersLeft: 0 }]);
    for (let defenders = 1; defenders <= LARGEST_STACK; defenders++) {
      const exchange = exchanges[diceFor(attackers)][diceFor(defenders)];
      table[attackers].push(
        attackers === 0
          ? { victory: 0, attackersLeft: 0, defendersLeft: defenders }
          : continueBattle(table, exchange, attackers, defenders),
      );
    }
  }
  return table;
}

const FORECASTS = forecastEveryBattle();

export function forecastBattle(attackers: number, defenders: number): BattleForecast {
  const scale = Math.max(attackers, defenders) / LARGEST_STACK;
  if (scale <= 1) return FORECASTS[attackers][defenders];
  const scaledDefenders = Math.min(LARGEST_STACK, Math.ceil(defenders / scale));
  const { victory, attackersLeft, defendersLeft } = FORECASTS[Math.round(attackers / scale)][scaledDefenders];
  return { victory, attackersLeft: attackersLeft * scale, defendersLeft: defendersLeft * scale };
}
