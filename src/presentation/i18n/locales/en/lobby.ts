import type {
  BoardLobbyMessages,
  JoinFormMessages,
  LateArrivalMessages,
  LobbyMessages,
  PlayerLobbyMessages,
} from '../../messages/lobby-messages.ts';
import { plural } from './grammar.ts';

export const lobby: LobbyMessages = {
  host: 'host',
  you: 'you',
  offline: 'offline',
  waitingForPlayers: (missing) => `Waiting for ${plural(missing, 'more player', 'more players')}.`,
};

export const boardLobby: BoardLobbyMessages = {
  firstIsHost: 'Whoever joins first is the host.',
  hostCanStart: (host) => `${host} can start the match from the phone now.`,
  pointTheCamera: 'Point your camera and join from your phone',
  codeFor: (address) => `QR code to ${address}`,
  sameNetwork: 'The phone has to be on the same Wi-Fi as this computer.',
  joinByPhone: 'Join from your phone',
  openByAddress: (port) =>
    `To see the QR code, open this board by the IP of the computer, as in 192.168.0.10:${port}/board.`,
  addressForPhones: 'Phones on the same Wi-Fi use the same address, without /board.',
  publicLinkOff: 'The public link is off: for now, only this computer can open the game.',
};

export const joinForm: JoinFormMessages = {
  yourName: 'Your name',
  armyColor: 'Color of your army',
  takenColor: (color, owner) => `${color}, already taken by ${owner}`,
  roomFull: (maximum) => `The room is full: ${maximum} players at most. If someone leaves, the form comes back.`,
};

export const playerLobby: PlayerLobbyMessages = {
  joinRoom: 'Join the room',
  firstToArrive: 'You are the first one here: whoever joins first is the host and starts the match.',
  hostIs: (host) => `${host} is the host.`,
  roomFor: (people) => `There is room for ${plural(people, 'more person', 'more people')}.`,
  youAreHost: 'You are the host.',
  completeTheTable: (missing) =>
    `${plural(missing, 'more player is', 'more players are')} needed: invite someone or add the computer.`,
  startWhenReady: 'Start whenever you like.',
  waitingForHost: (host) => `Waiting for ${host ?? 'someone'} to start the match.`,
  startMatch: 'Start the match',
  yourColor: 'Your color',
  invite: 'Invite someone',
  linkCopied: 'Link copied',
};

export const lateArrival: LateArrivalMessages = {
  matchRunning: (round) =>
    `The match has already started and is in round ${round}. When it ends, you can join the next one from here.`,
  isItYou: 'Did you lose your connection?',
  returnAs: (name) => `Come back as ${name}`,
  everyoneIsTold: 'Everyone at the table is told when someone takes a seat back.',
  atTheTable: 'At the table',
};
