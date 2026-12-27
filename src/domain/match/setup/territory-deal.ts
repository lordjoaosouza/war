import { TERRITORY_IDS } from '../../board/territories.ts';
import { shuffle, type RandomSource } from '../../random/random-source.ts';
import type { DealtTerritory } from '../match-event.ts';
import type { PlayerId } from '../match.ts';

export interface TerritoryDeal {
  readonly deal: readonly DealtTerritory[];
  readonly firstToPlay: PlayerId;
}

export function dealTerritories(players: readonly PlayerId[], dealer: PlayerId, random: RandomSource): TerritoryDeal {
  const firstSeat = players.indexOf(dealer) + 1;
  const playerInTurn = (turn: number): PlayerId => players[(firstSeat + turn) % players.length];
  const deal = shuffle(TERRITORY_IDS, random).map((territory, turn) => ({ territory, player: playerInTurn(turn) }));
  return { deal, firstToPlay: playerInTurn(deal.length) };
}
