import type { ServerMessage } from '#application/contracts/server-message.ts';

const serializedMessages = new WeakMap<ServerMessage, string>();

export function serializeMessage(message: ServerMessage): string {
  const known = serializedMessages.get(message);
  if (known !== undefined) return known;
  const serialized = JSON.stringify(message);
  serializedMessages.set(message, serialized);
  return serialized;
}
