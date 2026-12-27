import type { Stage } from '../stage.ts';
import type { Scene } from './scene.ts';

const LANDING_MS = 620;
const WITHDRAWAL_MS = 320;
const PAUSE_MS = 420;
const RUSHED_PAUSE_MS = 60;

const pauseBriefly = ({ wait }: Stage, isRushed: boolean): Promise<void> =>
  wait(isRushed ? RUSHED_PAUSE_MS : PAUSE_MS);

export const placementScene: Scene<'armiesPlaced'> = (stage, event, { isRushed }) => {
  const { board, world, sounds, battlefield, announcer, landings } = stage;
  const { territory, armies } = event;
  battlefield.leave();
  announcer.tell<'armiesPlaced'>(event);
  landings.track(world.reinforce(territory, armies, LANDING_MS, () => sounds.tokenLanded()));
  board.change(territory, armies);
  return pauseBriefly(stage, isRushed);
};

export const withdrawalScene: Scene<'armiesWithdrawn'> = (stage, event, { isRushed }) => {
  const { board, world, battlefield, announcer, movements } = stage;
  const { territory, armies } = event;
  battlefield.leave();
  announcer.tell<'armiesWithdrawn'>(event);
  movements.track(world.withdraw(territory, armies, WITHDRAWAL_MS));
  board.change(territory, -armies);
  return pauseBriefly(stage, isRushed);
};
