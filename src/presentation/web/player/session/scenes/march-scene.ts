import type { March } from '../live-scene.ts';
import type { PlayerSnapshot } from '../player-snapshot.ts';
import { newsScene } from './news-scene.ts';
import type { PhoneStage } from './phone-scene.ts';

export function marchScene(stage: PhoneStage, event: March, next: PlayerSnapshot): Promise<void> | void {
  stage.scene.march.value = event;
  return newsScene(stage, event, next);
}
