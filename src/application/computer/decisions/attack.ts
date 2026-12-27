import { MAXIMUM_DICE } from '#domain/match/match-limits.ts';
import { GUARD_ARMIES } from '#domain/match/turn/fortification.ts';
import { bestOf } from '../best-of.ts';
import { territoryAt } from '../board-map.ts';
import { lateRounds } from '../outlook.ts';
import type { Decision, Situation } from '../situation.ts';
import { WORTHWHILE_GAIN, type Assault } from '../strategist.ts';

const EXTRA_BATTLES_PER_LATE_ROUND = 0.5;
const STEPS_AHEAD = 2;
const WORST_OPENING = -4;
const PROMISING_ODDS = 0.25;

const isTired = ({ match, temperament, battlesFought }: Situation): boolean =>
  battlesFought >= temperament.battlesPerTurn + lateRounds(match.round) * EXTRA_BATTLES_PER_LATE_ROUND;

function gainFromFollowingUp({ strategist, temperament }: Situation, assault: Assault): number {
  const { from, to, victory, gain, conquest } = assault;
  if (temperament.foresight === 0 || gain < WORST_OPENING || victory < PROMISING_ODDS) return 0;
  const prospects = [from, to].map((base) => strategist.prospects(conquest, base, STEPS_AHEAD));
  return temperament.foresight * victory * Math.max(...prospects);
}

export const decideAttack: Decision = (situation) => {
  if (isTired(situation)) return { type: 'finishAttack' };
  const { position, strategist, whim } = situation;
  const scored = strategist
    .assaults(position, position.ownSpots)
    .map((assault) => ({ ...assault, score: assault.gain + gainFromFollowingUp(situation, assault) + whim() }))
    .filter(({ score }) => score > WORTHWHILE_GAIN);
  const chosen = bestOf(scored, ({ score }) => score);
  if (!chosen) return { type: 'finishAttack' };
  const { from, to } = chosen;
  const dice = Math.min(MAXIMUM_DICE, position.armies[from] - GUARD_ARMIES);
  return { type: 'attack', from: territoryAt(from), to: territoryAt(to), dice };
};
