import type { RoomEventOf, RoomEventType } from '#application/contracts/room-event.ts';
import type { PlayerSnapshot } from '../player-snapshot.ts';
import { battleScene } from './battle-scene.ts';
import { marchScene } from './march-scene.ts';
import { newsScene } from './news-scene.ts';
import { dealScene, rollOffScene } from './opening-scenes.ts';
import type { PhoneScene, PhoneStage } from './phone-scene.ts';
import { turnScene } from './turn-scene.ts';

const SCENES: { readonly [Type in RoomEventType]?: PhoneScene<Type> } = {
  dealerChosen: rollOffScene,
  territoriesDealt: dealScene,
  turnStarted: turnScene,
  battleFought: battleScene,
  territoryOccupied: marchScene,
  armiesMoved: marchScene,
  movementUndone: marchScene,
};

export const playPhoneScene = async <Type extends RoomEventType>(
  stage: PhoneStage,
  event: RoomEventOf<Type>,
  next: PlayerSnapshot,
): Promise<void> => (SCENES[event.type as Type] ?? newsScene)(stage, event, next);
