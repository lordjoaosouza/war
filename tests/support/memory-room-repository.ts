import type { RoomRepository } from '#application/ports/room-repository.ts';
import type { RoomSnapshot } from '#application/room/room-snapshot.ts';

export class MemoryRoomRepository implements RoomRepository {
  private content: string | null;

  constructor(snapshot: RoomSnapshot | null = null) {
    this.content = snapshot && JSON.stringify(snapshot);
  }

  load(): RoomSnapshot | null {
    return this.content === null ? null : (JSON.parse(this.content) as RoomSnapshot);
  }

  save(snapshot: RoomSnapshot): void {
    this.content = JSON.stringify(snapshot);
  }
}
