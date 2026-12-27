import { useEffect, useRef } from 'preact/hooks';
import { messages } from '../../../shared/i18n/i18n.ts';
import { isWebglUnavailable, openPlayerMap, playerMap } from '../../map/player-map-store.ts';
import { useSession } from '../../session/session-context.ts';
import { MapGestures } from './map-gestures.ts';
import './match-map.css';
import { TerritoryChoices } from './territory-choices.tsx';
import { useMapCamera } from './use-map-camera.ts';
import { useMapPlacement } from './use-map-placement.ts';
import { useMapStaging } from './use-map-staging.ts';
import { ZoomButtons } from './zoom-buttons.tsx';

export function MatchMap() {
  const container = useRef<HTMLDivElement>(null);
  const freeArea = useRef<HTMLDivElement>(null);
  const { controls } = useSession();
  const map = playerMap.value;
  const isMissing = !map && isWebglUnavailable.value;

  useEffect(() => void openPlayerMap(), []);
  useMapPlacement(container, freeArea, map);
  useEffect(() => {
    if (!map) return;
    const gestures = new MapGestures(container.current!, map, (territory) => controls.tap(territory));
    return () => gestures.dispose();
  }, [map]);
  useMapStaging();
  useMapCamera();

  return (
    <>
      <div ref={container} class="map" />
      <div ref={freeArea} class="free-area">
        {!map && !isMissing && <p class="map-opening">{messages.value.player.map.opening}</p>}
        <TerritoryChoices isOnDisplay={isMissing} />
        {map && <ZoomButtons camera={map.camera} />}
      </div>
    </>
  );
}
