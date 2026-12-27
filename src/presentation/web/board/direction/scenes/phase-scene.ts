import type { ReinforcementPool } from '#domain/match/match.ts';
import type { Scene } from './scene.ts';

const EMPTY_POOL: Readonly<ReinforcementPool> = { free: 0, byContinent: {} };

export const phaseScene: Scene<'phaseStarted'> = ({ view, battlefield }, { phase }) => {
  if (view.turn.value) view.turn.value = { ...view.turn.value, phase, pool: EMPTY_POOL };
  if (phase !== 'occupation') battlefield.leave();
};
