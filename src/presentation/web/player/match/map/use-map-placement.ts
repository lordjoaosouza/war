import type { RefObject } from 'preact';
import { useLayoutEffect } from 'preact/hooks';
import type { PlayerMap } from '../../map/player-map.ts';
import { useSession } from '../../session/session-context.ts';
import { territoryStates } from './territory-states.ts';

type ElementRef = RefObject<HTMLDivElement | null>;

export function useMapPlacement(container: ElementRef, freeArea: ElementRef, map: PlayerMap | null): void {
  const { table, scene } = useSession();
  useLayoutEffect(() => {
    if (!map) return;
    const element = container.current!;
    const measure = (): void => {
      const whole = element.getBoundingClientRect();
      const free = freeArea.current!.getBoundingClientRect();
      map.measure({ top: free.top - whole.top, right: whole.right - free.right, bottom: whole.bottom - free.bottom });
    };
    map.show(territoryStates(table), scene.lastBattle.value);
    element.prepend(map.canvas);
    measure();
    map.camera.moveTo(map.camera.home(table.ownTerritories));
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    observer.observe(freeArea.current!);
    return () => {
      observer.disconnect();
      map.camera.stop();
      map.canvas.remove();
    };
  }, [map]);
}
