import type { Identities } from '#application/ports/identities.ts';

export function sequentialIdentities(): Identities {
  let issued = 0;
  const next = (prefix: string): string => `${prefix}-${++issued}`;
  return {
    newRoomId: () => next('room'),
    newPlayerId: () => next('player'),
    newToken: () => next('token'),
  };
}
