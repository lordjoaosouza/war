import { sceneDuration } from '#application/pacing/scene-duration.ts';
import type { PhoneScene } from './phone-scene.ts';

export const rollOffScene: PhoneScene<'dealerChosen'> = ({ scene, wait }, event) => {
  scene.opening.value = 'rollOff';
  return wait(sceneDuration(event));
};

export const dealScene: PhoneScene<'territoriesDealt'> = async ({ scene, wait }, event) => {
  scene.opening.value = 'deal';
  await wait(sceneDuration(event));
  scene.opening.value = null;
};
