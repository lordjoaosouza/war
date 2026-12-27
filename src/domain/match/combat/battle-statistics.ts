import type { BattleOutcome } from '../match-event.ts';
import type { PlayerStatistics } from '../match.ts';

function recordDice(statistics: PlayerStatistics, dice: readonly number[]): void {
  statistics.diceTotal += dice.reduce((sum, value) => sum + value, 0);
  statistics.diceRolled += dice.length;
}

export function recordBattle(attacker: PlayerStatistics, defender: PlayerStatistics, outcome: BattleOutcome): void {
  recordDice(attacker, outcome.attack);
  recordDice(defender, outcome.defense);
  defender.attackersRepelled += outcome.attackLosses;
}
