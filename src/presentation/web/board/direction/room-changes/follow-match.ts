import type { MatchView } from '#application/contracts/match-view.ts';
import { TERRITORY_IDS } from '#domain/board/territories.ts';
import type { Stage } from '../stage.ts';

const REPAINT_MS = 350;

export function followMatch({ view, board, world, movements }: Stage, match: MatchView, isInstant: boolean): void {
  board.follow(match);
  const durationMs = isInstant ? 0 : REPAINT_MS;
  for (const id of TERRITORY_IDS) {
    movements.track(world.paint(id, board.ownerColorOf(id), { durationMs }));
    const { armies } = match.board[id];
    if (world.armiesOn(id) !== armies) world.setArmies(id, armies);
  }
  view.round.value = match.round;
  view.nextTradeValue.value = match.nextTradeValue;
  view.turn.value = {
    player: match.currentPlayer,
    phase: match.phase,
    pool: match.pool,
    target: match.occupation?.to ?? null,
  };
}
