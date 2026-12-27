import { TERRITORY_IDS } from '#domain/board/territories.ts';
import { tradeValue } from '#domain/cards/trade-value.ts';
import { armiesOwnedBy, currentPlayer, territoriesOwnedBy } from '#domain/match/match-queries.ts';
import type { Match, Player, PlayerId } from '#domain/match/match.ts';
import type { BoardView, MatchView, PlayerView } from '../contracts/match-view.ts';

const boardView = ({ board }: Match): BoardView =>
  Object.fromEntries(TERRITORY_IDS.map((territory) => [territory, { ...board[territory] }])) as BoardView;

export interface Attendance {
  isPresent(player: PlayerId): boolean;
  isComputer(player: PlayerId): boolean;
}

const playerView = (match: Match, player: Player, attendance: Attendance): PlayerView => ({
  id: player.id,
  name: player.name,
  color: player.color,
  territories: territoriesOwnedBy(match, player.id).length,
  armies: armiesOwnedBy(match, player.id),
  cards: player.hand.length,
  eliminated: player.eliminated,
  deserted: player.deserted,
  connected: attendance.isPresent(player.id),
  isComputer: attendance.isComputer(player.id),
});

export const matchView = (match: Match, attendance: Attendance): MatchView => ({
  round: match.round,
  currentPlayer: currentPlayer(match).id,
  phase: match.phase,
  players: match.players.map((player) => playerView(match, player, attendance)),
  board: boardView(match),
  pool: { free: match.pool.free, byContinent: { ...match.pool.byContinent } },
  occupation: match.occupation && { ...match.occupation },
  nextTradeValue: tradeValue(match.tradesMade + 1),
});
