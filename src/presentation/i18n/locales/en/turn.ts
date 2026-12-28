import { HAND_LIMIT } from '#domain/cards/trade-value.ts';
import type { Phase } from '#domain/match/match.ts';
import { battleSummarizer } from '../../messages/battle-phrases.ts';
import type { Person } from '../../messages/person.ts';
import type { TurnMessages } from '../../messages/turn-messages.ts';
import { does, object, plural, possessive, subject, verb } from './grammar.ts';
import { armies, continent, theTerritory } from './world.ts';

const DOING: Readonly<Record<Phase, string>> = {
  reinforcement: 'Reinforcing',
  attack: 'Attacking',
  occupation: 'Moving into the conquered territory',
  fortification: 'Fortifying',
  finished: 'The match is over',
};

const losses = (name: string, person: Person, armiesLost: number): string =>
  `${name} ${verb(person, 'lose')} ${armiesLost}`;

const summarizeBattle = battleSummarizer({
  conquered: (attacker, territory) => `${does(attacker, 'took', 'takes')} ${theTerritory(territory)}`,
  eachLostOne: 'Each side loses 1',
  lost: (person, armiesLost) => losses(subject(person), person, armiesLost),
  bothLost: (attacker, attackLosses, defender, defenseLosses) =>
    `${losses(subject(attacker), attacker, attackLosses)} and ${losses(object(defender), defender, defenseLosses)}`,
  withTieRule: (summary) => `${summary}. Ties go to the defense`,
});

export const turn: TurnMessages = {
  endTurn: 'End the turn',
  steps: { label: 'Steps of the turn', reinforcement: 'Reinforce', attack: 'Attack', fortification: 'Fortify' },
  counter: { decrease: 'One less', increase: 'One more' },
  battle: {
    versus: 'versus',
    rolling: 'Dice rolling',
    dieToRoll: 'to roll',
    dieRolling: 'rolling',
    summary: summarizeBattle,
  },
  waiting: {
    turnOf: (name) => `${possessive(name)} turn`,
    doing: (phase) => DOING[phase],
    won: (winner) => `${subject(winner)} won the war`,
    droppedOut: (name) => `${name} lost connection.`,
    turnPassesIn: 'If they do not come back, the turn passes in',
    playingBefore: (names) => `Before you: ${names.join(', ')}`,
    youAreNext: 'You play next',
    eliminated: 'Your army is off the map. You can watch until the end, and play again in the next match.',
  },
  computersOnly: {
    title: 'Only computers are left',
    whatNow: 'Your army is off the map. Watch until the end or start another match now.',
    startAnother: 'Start another match',
  },
  reinforcement: {
    tradeFirst: 'First, trade three cards',
    tradeIsMandatory: (value) => `With ${HAND_LIMIT} cards in hand, you must trade. It is worth ${armies(value)}.`,
    chooseCards: 'Choose cards',
    place: (count) => `Place ${armies(count)}`,
    allPlaced: 'All placed',
    destinations: (anywhere, byContinent) =>
      [
        ...(anywhere > 0 ? [`${anywhere} anywhere`] : []),
        ...byContinent.map(([id, count]) => `${count} only in ${continent(id)}`),
      ].join(', '),
    armiesIn: (territory) => `Armies in ${theTerritory(territory)}`,
    removeOne: 'Remove one',
    addOne: 'Add one more',
    placeAll: 'Place them all here',
    all: 'All',
    howToPlace: 'Tap a territory of yours. Each tap places one army.',
    firstRound: 'Nobody attacks in the first round.',
    tradeCards: (value) => `Trade cards: +${value}`,
    startAttacking: 'Go to the attack',
  },
  attack: {
    chooseOrigin: 'Where do you attack from?',
    howToChooseOrigin: 'Tap a lit territory. Attacking takes 2 armies or more.',
    impossible: 'No attack possible',
    whyImpossible: 'None of your territories has 2 armies and an enemy neighbor.',
    fortify: 'Fortify',
    origin: (territory, count) => `From ${theTerritory(territory)}, with ${count}`,
    chooseTarget: 'Who do you attack?',
    changeOrigin: 'Other origin',
    chooseDice: 'How many dice do you roll?',
    diceLabel: 'How many dice to roll',
    dice: (count) => plural(count, 'die', 'dice'),
    changeTarget: 'Other target',
    attack: 'Attack',
    attackAgain: 'Attack again',
  },
  occupation: {
    conquered: (territory) => `You took ${theTerritory(territory)}`,
    howMany: 'How many armies move in?',
    conqueredAndHowMany: (territory) => `You took ${theTerritory(territory)}. How many move in?`,
  },
  fortification: {
    question: 'Want to move troops?',
    howTo: 'Tap the territory they leave from. Each army moves once, to a neighbor of yours.',
    nothingToMove: 'Nothing to move',
    whyNothing: 'No army can leave its place right now.',
    undo: 'Undo',
    origin: (territory, maximum) => `From ${theTerritory(territory)}, up to ${maximum}`,
    chooseDestination: 'Where do they go?',
    route: (from, to) => `From ${theTerritory(from)} to ${theTerritory(to)}`,
    armiesToMove: 'Armies to move',
    all: 'All',
    changeOrigin: 'Other origin',
    changeDestination: 'Other destination',
    move: (count) => `Move ${count}`,
  },
};
