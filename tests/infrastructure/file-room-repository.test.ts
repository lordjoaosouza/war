import assert from 'node:assert/strict';
import { readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { SNAPSHOT_VERSION, type RoomSnapshot } from '#application/room/room-snapshot.ts';
import { FileRoomRepository } from '#infrastructure/persistence/file-room-repository.ts';
import { temporaryDirectory } from '../support/temporary-directory.ts';

const PERMISSION_BITS = 0o777;

const snapshotAt = (savedAt: number): RoomSnapshot => ({
  version: SNAPSHOT_VERSION,
  savedAt,
  lobby: { id: 'room', host: null, seats: [], computerLevel: 'medium' },
  match: null,
});

test('keeps only the latest snapshot, readable only by its owner', (context) => {
  const directory = join(temporaryDirectory(context), 'data');
  const file = join(directory, 'room.json');
  const repository = new FileRoomRepository(file);
  repository.save(snapshotAt(1));
  repository.save(snapshotAt(2));
  repository.flush();
  assert.deepEqual(new FileRoomRepository(file).load(), snapshotAt(2));
  assert.deepEqual(readdirSync(directory), ['room.json']);
  if (process.platform !== 'win32') assert.equal(statSync(file).mode & PERMISSION_BITS, 0o600);
});

test('starts empty when the file is missing, damaged or from another version', (context) => {
  const file = join(temporaryDirectory(context), 'room.json');
  const load = (): RoomSnapshot | null => new FileRoomRepository(file).load();
  assert.equal(load(), null);
  writeFileSync(file, '{"version":');
  assert.equal(load(), null);
  writeFileSync(file, JSON.stringify({ ...snapshotAt(1), version: SNAPSHOT_VERSION - 1 }));
  assert.equal(load(), null);
});
