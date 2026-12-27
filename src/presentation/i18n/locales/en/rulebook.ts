import { ARMIES_PER_OWNED_CARD, HAND_LIMIT } from '#domain/cards/trade-value.ts';
import { MAXIMUM_DICE, MAXIMUM_PLAYERS, MINIMUM_PLAYERS } from '#domain/match/match-limits.ts';
import { EMPIRE } from '#domain/objectives/objective-catalog.ts';
import type { Rulebook } from '../../messages/rulebook.ts';

export const rulebook: Rulebook = {
  title: 'Rules of the game',
  sections: [
    {
      heading: null,
      paragraphs: ['Everyone receives a secret objective. The first to accomplish theirs wins.'],
    },
    {
      heading: '1. Reinforce',
      paragraphs: [
        'You receive half as many armies as you have territories, and never fewer than 3. A whole continent gives a bonus, which can only be placed in it. Three matching cards become more armies.',
      ],
    },
    {
      heading: '2. Attack',
      paragraphs: [
        `Attack neighbors, by land or along the dashed lines on the sea, with 1 to ${MAXIMUM_DICE} dice. One army must stay on guard. The defense rolls up to ${MAXIMUM_DICE} dice. The highest faces the highest, and so on: in each pair, the loser removes 1 army. Ties go to the defense.`,
        'Took the territory? Move in at least 1 army, up to the number of dice you rolled. You can attack as many times as you like.',
      ],
    },
    {
      heading: '3. Fortify',
      paragraphs: ['Move armies between neighboring territories of yours. Each army moves only once.'],
    },
    {
      heading: 'Cards',
      paragraphs: [
        `Conquer at least one territory on your turn and you earn a card. With ${HAND_LIMIT} in hand, you must trade. If a traded card shows a territory of yours, that territory receives ${ARMIES_PER_OWNED_CARD} more. Eliminated someone? Their cards go to you, up to the limit of ${HAND_LIMIT}.`,
      ],
    },
    {
      heading: 'Objectives',
      paragraphs: [
        `If yours is to eliminate a color and someone else does it first, it changes to conquering ${EMPIRE.territories} territories. Nobody attacks in the first round.`,
      ],
    },
    {
      heading: 'Against the computer',
      paragraphs: [
        `A match takes ${MINIMUM_PLAYERS} to ${MAXIMUM_PLAYERS} armies. The host can fill the table with the computer and choose its level: easy, medium or hard. It follows the same rules, rolls the same dice and never sees anyone's cards or objective.`,
      ],
    },
  ],
};
