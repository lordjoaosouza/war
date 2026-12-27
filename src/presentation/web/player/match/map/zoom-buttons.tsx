import { messages } from '../../../shared/i18n/i18n.ts';
import type { PlayerCamera } from '../../map/player-camera.ts';
import './zoom-buttons.css';

const ZOOM_STEP = 1.6;
const ZOOM_MS = 240;

export interface ZoomButtonsProps {
  readonly camera: PlayerCamera;
}

export function ZoomButtons({ camera }: ZoomButtonsProps) {
  const { zoomIn, zoomOut } = messages.value.player.map;
  return (
    <div class="zoom glass">
      <button type="button" aria-label={zoomIn} onClick={() => camera.flyTo(camera.zoom(ZOOM_STEP), ZOOM_MS)}>
        +
      </button>
      <button type="button" aria-label={zoomOut} onClick={() => camera.flyTo(camera.zoom(1 / ZOOM_STEP), ZOOM_MS)}>
        −
      </button>
    </div>
  );
}
