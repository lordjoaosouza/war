import { useSignalEffect } from '@preact/signals';
import { useRef } from 'preact/hooks';
import { playerMap } from '../../map/player-map-store.ts';
import type { March } from '../../session/live-scene.ts';
import { useSession } from '../../session/session-context.ts';
import { mapFocus } from './map-focus.ts';
import { territoryStates } from './territory-states.ts';

const MARCH_MS: Readonly<Record<March['type'], number>> = {
  territoryOccupied: 1050,
  armiesMoved: 700,
  movementUndone: 700,
};

export function useMapStaging(): void {
  const session = useSession();
  const { table, scene } = session;
  const lastMarch = useRef(scene.march.peek());

  useSignalEffect(() => {
    const map = playerMap.value;
    const march = scene.march.value;
    const isNewMarch = march !== lastMarch.current;
    lastMarch.current = march;
    if (!map || !table.match) return;
    if (march && isNewMarch) {
      const { type, from, to, armies, player } = march;
      map.march(from, to, armies, table.playerOf(player).color, MARCH_MS[type]);
    }
    map.show(territoryStates(table), scene.lastBattle.value);
  });

  useSignalEffect(() => {
    if (table.match) playerMap.value?.focus(mapFocus(session, table.match));
  });
}
