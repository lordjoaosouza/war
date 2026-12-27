import type { PlayerCommandOf, PlayerCommandType } from '../../contracts/client-message.ts';
import type { RoomView, SelfView } from '../../contracts/room-view.ts';
import type { Client } from '../client.ts';
import type { StageSnapshot } from '../room-snapshot.ts';
import type { Seating } from '../seating/seating.ts';

export type CommandHandlers = {
  readonly [Type in PlayerCommandType]?: (client: Client, command: PlayerCommandOf<Type>) => void;
};

export interface RoomStage {
  readonly commands: CommandHandlers;
  readonly seatings: readonly Seating[];
  view(): RoomView;
  selfView(client: Client): SelfView | null;
  review(): void;
  snapshot(): StageSnapshot;
}
