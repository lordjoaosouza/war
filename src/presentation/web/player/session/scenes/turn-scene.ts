import { vibrate } from '../vibration.ts';
import { isSelf, type PhoneScene } from './phone-scene.ts';

export const turnScene: PhoneScene<'turnStarted'> = ({ scene, report }, event, next) => {
  report(event, next);
  scene.forgetBattle();
  if (!isSelf(next, event.player)) return;
  scene.ownTurns.value += 1;
  vibrate('yourTurn');
};
