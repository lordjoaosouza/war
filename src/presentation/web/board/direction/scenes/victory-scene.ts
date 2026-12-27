import { openCeremony } from '../room-changes/open-ceremony.ts';
import type { Scene } from './scene.ts';

const CAMERA_FLIGHT_MS = 1200;
const SUSPENSE_MS = 900;

export const victoryScene: Scene<'matchWon'> = async (stage, { player }, { after }) => {
  const { view, battlefield, announcer, wait } = stage;
  battlefield.leave(CAMERA_FLIGHT_MS);
  announcer.silence();
  await wait(SUSPENSE_MS);
  if (after.stage === 'ceremony') openCeremony(stage, after.ceremony, false);
  if (view.turn.value) view.turn.value = { ...view.turn.value, player, phase: 'finished' };
};
