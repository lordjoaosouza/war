import type { BoardMessages, TurnIncome } from '../../messages/board-messages.ts';
import { list, plural } from './grammar.ts';
import { armies, continent, territories, theTerritory } from './world.ts';

function describeIncome({ isFirstRound, total, territories: owned, territoryArmies, bonuses }: TurnIncome): string {
  const sources = [
    `${territories(owned)} ${owned === 1 ? 'gives' : 'give'} ${territoryArmies}`,
    ...bonuses.map(([id, bonus]) => `${continent(id)} gives ${bonus} more`),
  ];
  const sum = `${armies(total)}: ${list(sources)}`;
  return isFirstRound ? `In the first round everyone only places armies. ${sum}` : sum;
}

export const board: BoardMessages = {
  documentTitle: 'War: board',
  unsupported:
    'This browser could not open the 3D board. Turn on graphics acceleration in its settings and reload the page.',
  connectionLost: 'No connection to the server. Trying again.',
  scoreboard: {
    label: 'Scoreboard',
    round: (round) => `Round ${round}`,
    nextTrade: 'Next trade',
    left: 'left',
    placing: (armiesLeft) => (armiesLeft ? `Reinforcing: ${armiesLeft} to place` : 'Reinforcing: all placed'),
    attacking: 'Time to attack',
    occupying: (territory) => `Moving into ${theTerritory(territory)}`,
    fortifying: 'Moving troops',
    won: 'Won the match',
  },
  rollOff: {
    question: 'Who deals the territories?',
    dealer: (name, value) => `${name} rolled ${value} and deals`,
    tie: (value) => `Tied at ${value}: rolling again`,
    dealing: 'One territory each, around the table, until the map runs out',
  },
  duel: {
    attacksFrom: (territory) => `attacks from ${theTerritory(territory)}`,
    defends: (territory) => `defends ${theTerritory(territory)}`,
    tie: 'Tie: the defense wins',
    conquered: (attacker, territory) => `${attacker} takes ${theTerritory(territory)}`,
  },
  trade: {
    title: (name) => `${name} trades cards`,
    reinforcedHere: '+2 here',
  },
  announcements: {
    turn: 'Now playing',
    conquers: (name) => `${name} conquers`,
    loses: (name) => `${name} loses`,
    bonusGained: (bonus) => `${plural(bonus, 'more army', 'more armies')} every round`,
    bonusLost: (bonus) => `The bonus of ${armies(bonus)} is gone`,
    eliminated: 'off the map',
    cardsInherited: (heir, cards, previousOwner) =>
      `${heir} takes ${cards === 1 ? 'the card' : `the ${plural(cards, 'card', 'cards')}`} ${previousOwner} had`,
    eliminatedBy: (name) => `The work of ${name}`,
    objectivesDealt: 'Objectives dealt',
    objectivesHint: 'Everyone received a secret order. Check it on your phone and show it to no one.',
  },
  income: describeIncome,
  absence: {
    droppedOut: (name) => `${name} lost connection.`,
    turnPassesIn: 'The turn passes in',
    returnAt: (address) => `To come back, open ${address}`,
  },
  settings: {
    clickForSound: 'Click to turn the sound on',
    soundOn: 'Turn the sound on',
    soundOff: 'Turn the sound off',
    fullScreen: 'Full screen',
    exitFullScreen: 'Exit full screen',
  },
};
