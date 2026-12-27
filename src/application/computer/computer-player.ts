import type { Phase, PlayerId } from '#domain/match/match.ts';
import type { Order } from '#domain/match/orders/order.ts';
import type { MatchView, SecretView } from '../contracts/match-view.ts';
import { decideAttack } from './decisions/attack.ts';
import { decideFortification } from './decisions/fortification.ts';
import { decideOccupation } from './decisions/occupation.ts';
import { decideReinforcement } from './decisions/reinforcement.ts';
import { outlookOn } from './outlook.ts';
import { Position } from './position.ts';
import type { Decision } from './situation.ts';
import { Strategist } from './strategist.ts';
import type { Temperament } from './temperament.ts';

export type Chance = () => number;

const DECISIONS: Readonly<Record<Phase, Decision>> = {
  reinforcement: decideReinforcement,
  attack: decideAttack,
  occupation: decideOccupation,
  fortification: decideFortification,
  finished: () => ({ type: 'endTurn' }),
};

const MIDDLE_OF_THREE_CHANCES = 1.5;

export class ComputerPlayer {
  private readonly temperament: Temperament;
  private readonly chance: Chance;
  private battlesFought = 0;

  constructor(temperament: Temperament, chance: Chance) {
    this.temperament = temperament;
    this.chance = chance;
  }

  chooseOrder(match: MatchView, self: PlayerId, secrets: SecretView): Order {
    if (match.phase === 'reinforcement') this.battlesFought = 0;
    const { temperament, battlesFought } = this;
    const position = Position.seenBy(self, match, secrets);
    const strategist = new Strategist(outlookOn(position, match, secrets, temperament));
    const whim = (): number => this.whim();
    const order = DECISIONS[match.phase]({
      match,
      secrets,
      position,
      strategist,
      temperament,
      battlesFought,
      whim,
    });
    if (order.type === 'attack') this.battlesFought++;
    return order;
  }

  private whim(): number {
    const { chance, temperament } = this;
    return (chance() + chance() + chance() - MIDDLE_OF_THREE_CHANCES) * temperament.distraction;
  }
}
