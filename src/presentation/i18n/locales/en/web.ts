import type { WebMessages } from '../../messages/web-messages.ts';
import { board } from './board.ts';
import { ceremony } from './ceremony.ts';
import { computer } from './computer.ts';
import { boardLobby, joinForm, lateArrival, lobby, playerLobby } from './lobby.ts';
import { narration } from './narration.ts';
import { objectives } from './objectives.ts';
import { player } from './player.ts';
import { rulebook } from './rulebook.ts';
import { entry, screen } from './screens.ts';
import { turn } from './turn.ts';
import { violations } from './violations.ts';
import { world } from './world.ts';

export const web: WebMessages = {
  screen,
  entry,
  world,
  objectives,
  violations,
  narration,
  lobby,
  boardLobby,
  playerLobby,
  joinForm,
  computer,
  lateArrival,
  board,
  player,
  turn,
  ceremony,
  rulebook,
};
