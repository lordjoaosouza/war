import type { Phase, PlayerId } from '#domain/match/match.ts';
import type { Order } from '#domain/match/orders/order.ts';
import type { MatchView, SecretView } from '../contracts/match-view.ts';
import { attackOrder } from './attack-strategy.ts';
import { Battlefield, type Chance } from './battlefield.ts';
import { fortificationOrder } from './fortification-strategy.ts';
import { occupationOrder } from './occupation-strategy.ts';
import { reinforcementOrder } from './reinforcement-strategy.ts';

type Strategy = (field: Battlefield) => Order;

const STRATEGIES: Readonly<Record<Phase, Strategy>> = {
  reinforcement: reinforcementOrder,
  attack: attackOrder,
  occupation: occupationOrder,
  fortification: fortificationOrder,
  finished: () => ({ type: 'endTurn' }),
};

export const chooseOrder = (match: MatchView, self: PlayerId, secrets: SecretView, chance: Chance): Order =>
  STRATEGIES[match.phase](new Battlefield(match, self, secrets, chance));
