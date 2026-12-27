import { signal } from '@preact/signals';
import { messages, onLanguageChange } from '../../shared/i18n/i18n.ts';
import type { MapLabels } from '../../world/map-labels.ts';
import type { PlayerMap } from './player-map.ts';

export const playerMap = signal<PlayerMap | null>(null);

export const isWebglUnavailable = signal(false);

const IMPORT_RETRY_DELAY_MS = 1500;

let isOpening = false;

const mapLabels = (): MapLabels => messages.peek().world.mapLabels;

const importPlayerMap = () => import('./player-map.ts');

async function importWithSecondChance(): ReturnType<typeof importPlayerMap> {
  try {
    return await importPlayerMap();
  } catch {
    await new Promise((resolve) => setTimeout(resolve, IMPORT_RETRY_DELAY_MS));
    return importPlayerMap();
  }
}

function onceVisible(action: () => void): void {
  const check = (): void => {
    if (document.visibilityState !== 'visible') return;
    document.removeEventListener('visibilitychange', check);
    action();
  };
  document.addEventListener('visibilitychange', check);
  check();
}

function keepAlive(map: PlayerMap): void {
  map.relabel(mapLabels());
  const stopRelabeling = onLanguageChange(({ world }) => map.relabel(world.mapLabels));
  const replace = (): void => {
    stopRelabeling();
    playerMap.value = null;
    map.dispose();
    void openPlayerMap();
  };
  map.canvas.addEventListener('webglcontextlost', () => onceVisible(replace), { once: true });
}

export async function openPlayerMap(): Promise<void> {
  if (isOpening || playerMap.peek()) return;
  isOpening = true;
  try {
    const { createPlayerMap } = await importWithSecondChance();
    const map = await createPlayerMap(mapLabels());
    keepAlive(map);
    playerMap.value = map;
  } catch (error) {
    console.error(error);
    isWebglUnavailable.value = true;
  } finally {
    isOpening = false;
  }
}
