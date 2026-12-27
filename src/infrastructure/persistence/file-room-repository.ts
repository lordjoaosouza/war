import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import type { RoomRepository } from '#application/ports/room-repository.ts';
import { SNAPSHOT_VERSION, type RoomSnapshot } from '#application/room/room-snapshot.ts';

const WRITE_DELAY_MS = 250;
const OWNER_ONLY = 0o600;

export class FileRoomRepository implements RoomRepository {
  private readonly file: string;
  private pendingContent: string | null = null;
  private writeTimer: NodeJS.Timeout | null = null;

  constructor(file: string) {
    this.file = file;
  }

  load(): RoomSnapshot | null {
    try {
      const saved = JSON.parse(readFileSync(this.file, 'utf8')) as RoomSnapshot;
      return saved.version === SNAPSHOT_VERSION ? saved : null;
    } catch {
      return null;
    }
  }

  save(snapshot: RoomSnapshot): void {
    this.pendingContent = JSON.stringify(snapshot);
    this.writeTimer ??= setTimeout(() => this.flush(), WRITE_DELAY_MS);
  }

  flush(): void {
    if (this.writeTimer) clearTimeout(this.writeTimer);
    this.writeTimer = null;
    if (this.pendingContent === null) return;
    try {
      this.replaceFile(this.pendingContent);
    } catch (error) {
      console.error('Could not save the room:', error);
    }
    this.pendingContent = null;
  }

  private replaceFile(content: string): void {
    const draft = `${this.file}.tmp`;
    mkdirSync(dirname(this.file), { recursive: true });
    writeFileSync(draft, content, { mode: OWNER_ONLY });
    renameSync(draft, this.file);
  }
}
