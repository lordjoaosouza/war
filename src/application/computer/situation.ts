import type { Order } from '#domain/match/orders/order.ts';
import type { MatchView, SecretView } from '../contracts/match-view.ts';
import type { Position } from './position.ts';
import type { Strategist } from './strategist.ts';
import type { Temperament } from './temperament.ts';

export interface Situation {
  readonly match: MatchView;
  readonly secrets: SecretView;
  readonly position: Position;
  readonly strategist: Strategist;
  readonly temperament: Temperament;
  readonly battlesFought: number;
  whim(): number;
}

export type Decision = (situation: Situation) => Order;
