import type { Order } from '#domain/match/orders/order.ts';
import type { Battlefield } from './battlefield.ts';

export function occupationOrder(field: Battlefield): Order {
  const { to, minimum, maximum } = field.match.occupation!;
  const isFrontline = field.enemiesAround(to).length > 0;
  return { type: 'occupy', armies: isFrontline ? maximum : minimum };
}
