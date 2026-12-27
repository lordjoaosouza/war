import type { RoomSnapshot } from '../room/room-snapshot.ts';

export interface RoomRepository {
  load(): RoomSnapshot | null;
  save(snapshot: RoomSnapshot): void;
}
