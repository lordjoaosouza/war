import { TERRITORY_IDS, type TerritoryId } from '#domain/board/territories.ts';
import type { Stage } from '../stage.ts';

const DELAY_BETWEEN_TERRITORIES_MS = 28;
const FADE_MS = 500;

async function clearTerritory({ world, wait }: Stage, id: TerritoryId, delayMs: number, fadeMs: number): Promise<void> {
  await wait(delayMs);
  world.setArmies(id, 0);
  await world.paint(id, null, { durationMs: fadeMs });
}

export function openLobby(stage: Stage, isInstant: boolean): void {
  const { view, board, battlefield, camera, celebration, movements, sounds } = stage;
  celebration.stop();
  sounds.music.play('assembly');
  battlefield.close();
  view.stage.value = 'lobby';
  view.ceremony.value = null;
  view.turn.value = null;
  board.vacateAll();
  const delayMs = isInstant ? 0 : DELAY_BETWEEN_TERRITORIES_MS;
  const fadeMs = isInstant ? 0 : FADE_MS;
  TERRITORY_IDS.forEach((id, position) => movements.track(clearTerritory(stage, id, position * delayMs, fadeMs)));
  camera.showLobby(isInstant);
}
