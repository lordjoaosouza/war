import type { MatchView } from '#application/contracts/match-view.ts';
import type { MapFocus } from '../../map/player-map.ts';
import type { PlayerSession } from '../../session/player-session.ts';

const NOTHING_SELECTABLE: MapFocus['selectable'] = new Set();
const NO_FOCUS: MapFocus = { selectable: NOTHING_SELECTABLE, from: null, to: null, color: null };

export function mapFocus(session: PlayerSession, { occupation, currentPlayer }: MatchView): MapFocus {
  const { table, scene, selection, controls } = session;
  const battle = scene.rollingBattle.value;
  if (battle) return { ...NO_FOCUS, from: battle.from, to: battle.to, color: table.playerOf(battle.player).color };
  const { color } = table.playerOf(currentPlayer);
  if (occupation) return { ...NO_FOCUS, from: occupation.from, to: occupation.to, color };
  if (!table.isOwnTurn) return NO_FOCUS;
  return { selectable: controls.selectable, from: selection.origin.value, to: selection.target.value, color };
}
