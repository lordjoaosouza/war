import { MAXIMUM_DICE } from '#domain/match/match-limits.ts';
import { GUARD_ARMIES } from '#domain/match/turn/fortification.ts';
import { appraise } from './appraisal.ts';
import { forecastBattle } from './battle-forecast.ts';
import { bestOf } from './best-of.ts';
import type { Spot } from './board-map.ts';
import type { Outlook } from './outlook.ts';
import type { Position } from './position.ts';

export interface Assault {
  readonly from: Spot;
  readonly to: Spot;
  readonly victory: number;
  readonly gain: number;
  readonly conquest: Position;
}

export const WORTHWHILE_GAIN = 0.3;

const HOPELESS_ODDS = 0.02;

const wholeArmies = (armies: number): number => Math.max(1, Math.round(armies));

export class Strategist {
  private readonly outlook: Outlook;

  constructor(outlook: Outlook) {
    this.outlook = outlook;
  }

  valueOf(position: Position): number {
    return appraise(position, this.outlook);
  }

  assaults(position: Position, bases: readonly Spot[]): Assault[] {
    const currentValue = this.valueOf(position);
    return bases
      .filter((from) => position.armies[from] > GUARD_ARMIES)
      .flatMap((from) => position.enemiesAround(from).map((to) => this.plan(position, from, to, currentValue)))
      .filter((assault) => assault !== null);
  }

  prospects(position: Position, base: Spot, steps: number): number {
    const bases = [base];
    let current = position;
    let odds = 1;
    let total = 0;
    for (let step = 0; step < steps; step++) {
      const next = bestOf(this.assaults(current, bases), ({ gain }) => gain);
      if (!next || next.gain <= WORTHWHILE_GAIN) break;
      total += odds * next.gain;
      odds *= next.victory;
      current = next.conquest;
      bases.push(next.to);
    }
    return total;
  }

  private plan(position: Position, from: Spot, to: Spot, currentValue: number): Assault | null {
    const attackers = position.armies[from] - GUARD_ARMIES;
    const { victory, attackersLeft, defendersLeft } = forecastBattle(attackers, position.armies[to]);
    if (victory < HOPELESS_ODDS) return null;
    const conquest = this.bestConquest(position, from, to, wholeArmies(attackersLeft));
    const defeat = position.withArmies([
      [from, GUARD_ARMIES],
      [to, wholeArmies(defendersLeft)],
    ]);
    const expectedValue = victory * this.valueOf(conquest) + (1 - victory) * this.valueOf(defeat);
    return { from, to, victory, gain: expectedValue - currentValue, conquest };
  }

  private bestConquest(position: Position, from: Spot, to: Spot, survivors: number): Position {
    const conquered = position.conquer(to);
    const garrisons = new Set([1, Math.min(MAXIMUM_DICE, survivors)]);
    const options = [...garrisons].map((garrison) =>
      conquered.withArmies([
        [from, survivors - garrison + GUARD_ARMIES],
        [to, garrison],
      ]),
    );
    return bestOf(options, (option) => this.valueOf(option))!;
  }
}
