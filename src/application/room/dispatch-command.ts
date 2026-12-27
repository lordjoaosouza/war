import { RuleViolationError } from '#domain/match/rule-violation.ts';
import type { PlayerCommand, PlayerCommandOf, PlayerCommandType } from '../contracts/client-message.ts';
import type { RoomViolation } from '../contracts/violation.ts';
import type { Client } from './client.ts';
import { RoomViolationError } from './room-violation-error.ts';
import type { RoomStage } from './stages/room-stage.ts';

const OUT_OF_STAGE: { readonly [Type in PlayerCommandType]?: RoomViolation } = {
  join: { code: 'matchAlreadyStarted' },
  order: { code: 'noMatchRunning' },
};

function handle<Type extends PlayerCommandType>(
  stage: RoomStage,
  client: Client,
  command: PlayerCommandOf<Type>,
): void {
  const type = command.type as Type;
  const handler = stage.commands[type];
  if (handler) return handler(client, command);
  const violation = OUT_OF_STAGE[type];
  if (violation) throw new RoomViolationError(violation);
}

export function dispatchCommand(stage: RoomStage, client: Client, command: PlayerCommand): void {
  try {
    handle(stage, client, command);
  } catch (error) {
    if (!(error instanceof RuleViolationError || error instanceof RoomViolationError)) throw error;
    const order = command.type === 'order' ? command.number : null;
    client.send({ type: 'rejected', order, violation: error.violation });
  }
}
