import type { ArmyColor } from '#domain/army/army-color.ts';
import type { PlayerId } from '#domain/match/match.ts';
import type { Order } from '#domain/match/orders/order.ts';
import type { ComputerLevel } from '../computer/computer-level.ts';

export type ClientRole = 'board' | 'player';

export type PlayerCommand =
  | { readonly type: 'join'; readonly name: string; readonly color: ArmyColor | null }
  | { readonly type: 'changeColor'; readonly color: ArmyColor }
  | { readonly type: 'leave' }
  | { readonly type: 'reclaimSeat'; readonly player: PlayerId }
  | { readonly type: 'addComputer' }
  | { readonly type: 'removeComputer' }
  | { readonly type: 'changeLevel'; readonly level: ComputerLevel }
  | { readonly type: 'start' }
  | { readonly type: 'order'; readonly number: number; readonly order: Order };

export type PlayerCommandType = PlayerCommand['type'];

export type PlayerCommandOf<Type extends PlayerCommandType> = Extract<PlayerCommand, { type: Type }>;

export interface HelloMessage {
  readonly type: 'hello';
  readonly role: ClientRole;
  readonly token: string | null;
}

export interface PingMessage {
  readonly type: 'ping';
  readonly sentAt: number;
}

export type ClientMessage = HelloMessage | PingMessage | PlayerCommand;

export type ClientMessageType = ClientMessage['type'];

export type ClientMessageOf<Type extends ClientMessageType> = Extract<ClientMessage, { type: Type }>;
