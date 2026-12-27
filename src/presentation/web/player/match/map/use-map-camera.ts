import { useSignalEffect } from '@preact/signals';
import { useRef } from 'preact/hooks';
import type { Phase } from '#domain/match/match.ts';
import { playerMap } from '../../map/player-map-store.ts';
import { useSession } from '../../session/session-context.ts';

const HOME_FLIGHT_MS = 640;
const BATTLE_FLIGHT_MS = 760;
const HANDS_OFF_MS = 9000;
const CLOSER_THAN_HOME = 1.2;

export function useMapCamera(): void {
  const { table, scene, selection, controls } = useSession();
  const lastPhase = useRef<Phase | null>(null);

  useSignalEffect(() => {
    const camera = playerMap.value?.camera;
    const { match } = table;
    const origin = match?.occupation?.from ?? selection.origin.value;
    const target = match?.occupation?.to ?? selection.target.value;
    const phase = match && table.isOwnTurn ? match.phase : null;
    const isNewPhase = phase !== lastPhase.current;
    lastPhase.current = phase;
    if (!camera || !phase || phase === 'reinforcement') return;
    if (!origin) {
      const home = camera.home([...controls.selectable]);
      if (isNewPhase || camera.view.distance < home.distance / CLOSER_THAN_HOME) camera.flyTo(home);
      return;
    }
    const surroundings = target ? [origin, target] : [origin, ...controls.selectable];
    if (!camera.shows(surroundings)) camera.flyTo(camera.frame(surroundings));
  });

  useSignalEffect(() => {
    const camera = playerMap.value?.camera;
    if (scene.ownTurns.value) camera?.flyTo(camera.home(table.ownTerritories), HOME_FLIGHT_MS);
  });

  useSignalEffect(() => {
    const camera = playerMap.value?.camera;
    const battle = scene.rollingBattle.value;
    if (!camera || !battle || table.isOwnTurn) return;
    const isBeingExplored = performance.now() - camera.lastTouchedAt < HANDS_OFF_MS;
    if (!isBeingExplored) camera.flyTo(camera.frame([battle.from, battle.to]), BATTLE_FLIGHT_MS);
  });
}
