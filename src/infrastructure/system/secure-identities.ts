import { randomBytes, randomUUID } from 'node:crypto';
import type { Identities } from '#application/ports/identities.ts';

const PLAYER_ID_BYTES = 4;

export const secureIdentities: Identities = {
  newRoomId: () => randomUUID(),
  newPlayerId: () => randomBytes(PLAYER_ID_BYTES).toString('hex'),
  newToken: () => randomUUID(),
};
