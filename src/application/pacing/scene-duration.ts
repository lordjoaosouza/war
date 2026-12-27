import type { BattleFought } from '#domain/match/match-event.ts';
import type { PacedEvents } from '../contracts/paced-events.ts';
import type { RoomEvent, RoomEventOf, RoomEventType } from '../contracts/room-event.ts';
import { SCENE_TIMING, battleTiming } from './scene-timing.ts';

const pairsCompared = ({ attack, defense }: BattleFought): number => Math.min(attack.length, defense.length);

export function battleRevealDelay(battle: BattleFought): number {
  const { aimMs, rollMs, alignMs, comparePairMs } = battleTiming(battle.sameRouteAsBefore);
  return aimMs + rollMs + alignMs + pairsCompared(battle) * comparePairMs;
}

const battleDuration = (battle: BattleFought): number =>
  battleRevealDelay(battle) + battleTiming(battle.sameRouteAsBefore).aftermathMs;

const DURATIONS: { readonly [Type in RoomEventType]?: (event: RoomEventOf<Type>) => number } = {
  dealerChosen: ({ rounds }) => SCENE_TIMING.rollOffMs + (rounds.length - 1) * SCENE_TIMING.tieBreakMs,
  territoriesDealt: ({ deal }) => deal.length * SCENE_TIMING.dealPerCardMs + SCENE_TIMING.objectivesMs,
  turnStarted: () => SCENE_TIMING.turnMs,
  cardsTraded: () => SCENE_TIMING.tradeMs,
  battleFought: battleDuration,
  territoryOccupied: () => SCENE_TIMING.occupationMs,
  continentConquered: () => SCENE_TIMING.continentMs,
  continentLost: () => SCENE_TIMING.continentMs,
  playerEliminated: () => SCENE_TIMING.eliminationMs,
  armiesMoved: () => SCENE_TIMING.movementMs,
  movementUndone: () => SCENE_TIMING.movementMs,
};

export const sceneDuration = <Type extends RoomEventType>(event: RoomEventOf<Type>): number =>
  DURATIONS[event.type as Type]?.(event) ?? 0;

const HOLDING_SCENES: ReadonlySet<RoomEventType> = new Set<RoomEventType>([
  'dealerChosen',
  'territoriesDealt',
  'battleFought',
  'territoryOccupied',
  'playerEliminated',
  'continentConquered',
  'continentLost',
]);

export const holdsOrders = ({ type }: RoomEvent): boolean => HOLDING_SCENES.has(type);

export const totalDuration = ({ events, pace }: PacedEvents): number =>
  events.reduce((sum, event) => sum + sceneDuration(event), 0) / pace;

export const orderHoldTime = ({ events, pace }: PacedEvents): number =>
  totalDuration({ events: events.filter(holdsOrders), pace });
