import type { CeremonyView } from '#application/contracts/ceremony-view.ts';
import type { TerritoryId } from '#domain/board/territories.ts';
import type { Stage } from '../stage.ts';

const DEFAULT_CENTER: TerritoryId = 'algeria';

export function openCeremony(stage: Stage, ceremony: CeremonyView, isInstant: boolean): void {
  const { view, board, battlefield, camera, celebration } = stage;
  if (celebration.isRunning) return;
  battlefield.close();
  view.ceremony.value = ceremony;
  view.stage.value = 'ceremony';
  const champion = ceremony.standings[0].player;
  const territories = board.territoriesOf(champion);
  const center = territories[Math.floor(territories.length / 2)] ?? DEFAULT_CENTER;
  camera.showCeremony(center, isInstant);
  celebration.start(board.player(champion), territories);
}
