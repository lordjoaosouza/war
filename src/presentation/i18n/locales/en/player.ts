import type { Phase } from '#domain/match/match.ts';
import type { PlayerMessages } from '../../messages/player-messages.ts';
import { list } from './grammar.ts';
import { armies, theTerritory } from './world.ts';

const STEP_NAMES: Readonly<Record<Phase, string>> = {
  reinforcement: 'reinforce',
  attack: 'attack',
  occupation: 'attack',
  fortification: 'fortify',
  finished: 'over',
};

export const player: PlayerMessages = {
  joining: 'Joining the room',
  serverSilent: 'The server did not answer. Trying again.',
  connectionLost: 'No connection. Trying to reconnect.',
  yourTurn: 'Your turn',
  close: 'Close',
  status: {
    matchOver: 'The match is over',
    yourTurn: (phase) => `Your turn: ${STEP_NAMES[phase]}`,
  },
  tabs: { objective: 'Objective', cards: 'Cards', players: 'Players' },
  menu: { rules: 'Rules', leave: 'Leave' },
  opening: {
    lookAt: 'Look at',
    theBoard: 'the board',
    rollOff: 'Everyone rolls a die. The highest deals the territories.',
    deal: 'The territories are being dealt. Your secret objective shows up here next.',
  },
  map: {
    opening: 'Opening the map',
    zoomIn: 'Zoom in',
    zoomOut: 'Zoom out',
    unavailable: 'The 3D map did not open on this device. Follow the board and choose your territories here.',
    retry: 'Try again',
    territoriesToTap: 'Territories to tap',
  },
  objectiveSheet: {
    title: 'Your secret objective',
    reveal: 'Tap to see',
    privacy: 'Make sure nobody is looking at your screen.',
    howToWin:
      'You win as soon as you accomplish the objective on your turn. The others only see it at the end of the match.',
    whenEliminated:
      'You are off the map, so it no longer counts in this match. Keep it secret: the others only see it at the end.',
  },
  handSheet: {
    title: (cards) => (cards ? `Your cards: ${cards}` : 'Your cards'),
    empty: 'None yet. Conquer at least one territory on your turn and you earn a card when it ends.',
    yours: 'Yours: +2',
    yoursAloud: 'yours: 2 more there',
    anySymbol: 'Counts as any other',
    notNow: 'Trade on your turn, before attacking',
    tradeFor: (value) => `Trade for ${armies(value)}`,
    chooseThree: 'Choose three matching cards',
    alsoReinforces: (territories) => `Also, ${list(territories.map((id) => `2 more in ${theTerritory(id)}`))}.`,
    explanation: (value) =>
      `Three equal symbols match, and so do three different ones; a joker completes any set. The value goes up with every trade at the table: the next one is worth ${value}.`,
  },
  playersSheet: {
    title: 'Players',
    territories: 'territories',
    armies: 'armies',
    cards: 'cards',
    deserted: 'Left, only defends',
    absent: 'Offline, may come back',
    playing: 'Now playing',
    you: 'You',
    standing: (round, nextTradeValue) =>
      `Round ${round}. The next card trade is worth ${armies(nextTradeValue)}.`,
    continentBonus: 'Bonus for a whole continent',
    leaveWarning:
      'Leave for good? Your armies stay on the map, only defending, and you cannot come back to this match.',
    keepPlaying: 'Keep playing',
    leaveMatch: 'Leave the match',
    endWarning: 'End the match? Without you only computers are left, and the room reopens with them.',
    endMatch: 'End the match',
  },
};
