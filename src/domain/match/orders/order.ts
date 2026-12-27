import type { TerritoryId } from '../../board/territories.ts';
import type { CardId } from '../../cards/card.ts';
import type { OrderContext } from '../match-context.ts';

export type Order =
  | { readonly type: 'tradeCards'; readonly cards: readonly CardId[] }
  | { readonly type: 'placeArmies'; readonly territory: TerritoryId; readonly armies: number }
  | { readonly type: 'withdrawArmies'; readonly territory: TerritoryId; readonly armies: number }
  | { readonly type: 'finishReinforcement' }
  | { readonly type: 'attack'; readonly from: TerritoryId; readonly to: TerritoryId; readonly dice: number }
  | { readonly type: 'occupy'; readonly armies: number }
  | { readonly type: 'finishAttack' }
  | { readonly type: 'moveArmies'; readonly from: TerritoryId; readonly to: TerritoryId; readonly armies: number }
  | { readonly type: 'undoMovement' }
  | { readonly type: 'endTurn' };

export type OrderType = Order['type'];

export type OrderOf<Type extends OrderType> = Extract<Order, { type: Type }>;

export type OrderHandler<Type extends OrderType> = (context: OrderContext, order: OrderOf<Type>) => void;
