import type { Phase } from '#domain/match/match.ts';
import type { ScoreboardMessages } from '../../../../i18n/messages/board-messages.ts';
import type { TurnInProgress } from '../../view/board-view.ts';

type DescribeTurn = (turn: TurnInProgress, messages: ScoreboardMessages) => string;

const STATUS_BY_PHASE: Readonly<Record<Phase, DescribeTurn>> = {
  reinforcement: ({ pool }, { placing }) =>
    placing(Object.values(pool.byContinent).reduce((sum, armies) => sum + armies, pool.free)),
  attack: (_turn, { attacking }) => attacking,
  occupation: ({ target }, { attacking, occupying }) => (target ? occupying(target) : attacking),
  fortification: (_turn, { fortifying }) => fortifying,
  finished: (_turn, { won }) => won,
};

export const turnStatus: DescribeTurn = (turn, messages) => STATUS_BY_PHASE[turn.phase](turn, messages);
