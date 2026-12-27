import { batch } from '@preact/signals';
import { battleRevealDelay, sceneDuration } from '#application/pacing/scene-duration.ts';
import type { BattleFought } from '#domain/match/match-event.ts';
import type { PlayerSnapshot } from '../player-snapshot.ts';
import { vibrate } from '../vibration.ts';
import { isSelf, type PhoneScene } from './phone-scene.ts';

function feelResult({ player, defender, conquered, defenseLosses }: BattleFought, next: PlayerSnapshot): void {
  if (isSelf(next, defender) && defenseLosses) vibrate(conquered ? 'territoryLost' : 'armyLost');
  if (isSelf(next, player) && conquered) vibrate('territoryTaken');
}

export const battleScene: PhoneScene<'battleFought'> = async (stage, battle, next) => {
  const { scene, wait } = stage;
  const revealMs = battleRevealDelay(battle);
  scene.rollingBattle.value = battle;
  await wait(revealMs);
  batch(() => {
    scene.rollingBattle.value = null;
    scene.lastBattle.value = battle;
    stage.report(battle, next);
    stage.keepMatchOnScreen(next);
  });
  feelResult(battle, next);
  await wait(sceneDuration(battle) - revealMs);
};
