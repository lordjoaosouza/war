import type { RoomEventOf, RoomEventType } from '#application/contracts/room-event.ts';
import type { Stage } from '../stage.ts';
import { battleScene } from './battle-scene.ts';
import { continentConqueredScene, continentLostScene } from './continent-scenes.ts';
import { dealScene } from './deal-scene.ts';
import { eliminationScene } from './elimination-scene.ts';
import { movementScene, undoneMovementScene } from './movement-scene.ts';
import { cardScene, desertionScene, returnScene } from './news-scenes.ts';
import { occupationScene } from './occupation-scene.ts';
import { phaseScene } from './phase-scene.ts';
import { placementScene, withdrawalScene } from './placement-scenes.ts';
import { rollOffScene } from './roll-off-scene.ts';
import type { Cue, Scene } from './scene.ts';
import { tradeScene } from './trade-scene.ts';
import { turnScene } from './turn-scene.ts';
import { victoryScene } from './victory-scene.ts';

const SCENES: { readonly [Type in RoomEventType]: Scene<Type> } = {
  dealerChosen: rollOffScene,
  territoriesDealt: dealScene,
  turnStarted: turnScene,
  phaseStarted: phaseScene,
  cardsTraded: tradeScene,
  armiesPlaced: placementScene,
  armiesWithdrawn: withdrawalScene,
  battleFought: battleScene,
  territoryOccupied: occupationScene,
  continentConquered: continentConqueredScene,
  continentLost: continentLostScene,
  playerEliminated: eliminationScene,
  armiesMoved: movementScene,
  movementUndone: undoneMovementScene,
  cardDrawn: cardScene,
  playerDeserted: desertionScene,
  playerReturned: returnScene,
  matchWon: victoryScene,
};

export const playScene = async <Type extends RoomEventType>(
  stage: Stage,
  event: RoomEventOf<Type>,
  cue: Cue,
): Promise<void> => SCENES[event.type as Type](stage, event, cue);
