import type { ArmyColor } from '../army/army-color.ts';
import type { ContinentId } from '../board/continents.ts';
import { TERRITORY_IDS, territoriesOf, type TerritoryId } from '../board/territories.ts';
import type { Match, Player, PlayerId } from './match.ts';

export const currentPlayer = (match: Match): Player => match.players[match.currentPlayerIndex];

export const findPlayer = (match: Match, id: PlayerId | null): Player | undefined =>
  match.players.find((player) => player.id === id);

export const findPlayerByColor = (match: Match, color: ArmyColor): Player | undefined =>
  match.players.find((player) => player.color === color);

export const isInPlay = (player: Player): boolean => !player.eliminated && !player.deserted;

export const playersInPlay = (match: Match): Player[] => match.players.filter(isInPlay);

export const territoriesOwnedBy = (match: Match, player: PlayerId): TerritoryId[] =>
  TERRITORY_IDS.filter((territory) => match.board[territory].owner === player);

export const armiesOwnedBy = (match: Match, player: PlayerId): number =>
  territoriesOwnedBy(match, player).reduce((sum, territory) => sum + match.board[territory].armies, 0);

export const ownsContinent = (match: Match, player: PlayerId, continent: ContinentId): boolean =>
  territoriesOf(continent).every((territory) => match.board[territory].owner === player);
