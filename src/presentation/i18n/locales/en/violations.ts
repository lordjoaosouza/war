import type { ViolationPhrases } from '../../messages/violation-phrases.ts';
import { list, plural, possessive } from './grammar.ts';
import { armies, continent, theTerritory } from './world.ts';

const capitalized = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);

export const violations: ViolationPhrases = {
  playerCount: ({ minimum, maximum }) => `A match takes ${minimum} to ${maximum} players.`,
  repeatedColor: () => 'Each player needs a different color.',
  notInMatch: () => 'You are not in this match.',
  matchOver: () => 'The match is already over.',
  notYourTurn: ({ currentPlayer }, nameOf) => `It is ${possessive(nameOf(currentPlayer))} turn now.`,
  placeArmiesFirst: () => 'Place your armies first.',
  timeToAttack: () => 'It is time to attack now.',
  occupyFirst: () => 'First move into the territory you conquered.',
  attacksAreOver: () => 'The attacks of this turn are over.',
  territoryNotYours: (violation) => `${capitalized(theTerritory(violation.territory))} is not yours.`,
  territoryAlreadyYours: (violation) => `${capitalized(theTerritory(violation.territory))} is already yours.`,
  cardsNotInHand: () => 'Choose three cards from your hand.',
  invalidSet: () => 'A trade takes three equal symbols or three different ones.',
  tradeBeforePlacing: ({ handLimit }) => `With ${handLimit} cards in hand, trade before placing.`,
  tradeRequired: ({ handLimit }) => `With ${handLimit} cards in hand, you must trade.`,
  nothingLeftToPlace: () => 'You have already placed all your armies.',
  onlyInContinents: ({ continents }) => `The ones left can only go to ${list(continents.map(continent))}.`,
  tooManyToPlace: () => 'You do not have that many armies to place.',
  nothingPlacedHere: () => 'You have not placed armies there this turn.',
  tooManyToWithdraw: () => 'You can only take back what you placed this turn.',
  armiesLeftToPlace: (violation) =>
    `There ${violation.armies === 1 ? 'is' : 'are'} still ${armies(violation.armies)} to place.`,
  notNeighbors: ({ from, to }) => `${capitalized(theTerritory(from))} does not border ${theTerritory(to)}.`,
  guardMustStay: (violation) => `One army always stays on guard: ${theTerritory(violation.territory)} cannot attack.`,
  invalidDice: () => 'That is not a valid number of dice.',
  occupationRange: ({ minimum, maximum }) => `Move in from ${minimum} to ${armies(maximum)}.`,
  moveOnlyBetweenNeighbors: () => 'Armies only move between neighboring territories.',
  noArmyCanLeave: (violation) => `No army can leave ${theTerritory(violation.territory)} right now.`,
  tooManyToMove: ({ maximum }) => `At most ${armies(maximum)} can leave from there.`,
  nothingToUndo: () => 'There is no movement to undo.',
  matchAlreadyStarted: () => 'The match has already started. You can join the next one.',
  nameRequired: () => 'Write your name to join.',
  nameTaken: ({ name }) => `${name} is already in the room. Use another name.`,
  roomFull: ({ maximum }) => `The room is full: ${plural(maximum, 'player', 'players')} at most.`,
  colorTaken: () => 'Someone already has that color.',
  seatUnavailable: () => 'That seat is no longer available.',
  playerAlreadyBack: ({ player }, nameOf) => `${nameOf(player)} is already back in the match.`,
  onlyHostStarts: () => 'Only the host can start the match.',
  notEnoughPlayers: ({ minimum }) => `A match needs at least ${minimum} players.`,
  noMatchRunning: () => 'There is no match running.',
  waitForBoard: () => 'Wait for the board to finish the play.',
};
