import type { RoomEvent, RoomEventOf, RoomEventType } from '#application/contracts/room-event.ts';
import type { PlayerId } from '#domain/match/match.ts';
import type { LiveScene } from '../live-scene.ts';
import type { PlayerSnapshot } from '../player-snapshot.ts';

export interface PhoneStage {
  readonly scene: LiveScene;
  wait(durationMs: number): Promise<void>;
  report(event: RoomEvent, next: PlayerSnapshot): void;
  show(next: PlayerSnapshot): void;
  keepMatchOnScreen(next: PlayerSnapshot): void;
}

export type PhoneScene<Type extends RoomEventType> = (
  stage: PhoneStage,
  event: RoomEventOf<Type>,
  next: PlayerSnapshot,
) => Promise<void> | void;

export const isSelf = ({ self }: PlayerSnapshot, player: PlayerId): boolean => self.player === player;
