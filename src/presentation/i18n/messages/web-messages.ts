import type { BoardMessages } from './board-messages.ts';
import type { CeremonyMessages } from './ceremony-messages.ts';
import type { ComputerMessages } from './computer-messages.ts';
import type {
  BoardLobbyMessages,
  JoinFormMessages,
  LateArrivalMessages,
  LobbyMessages,
  PlayerLobbyMessages,
} from './lobby-messages.ts';
import type { NarrationPhrases } from './narration-phrases.ts';
import type { ObjectivePhrases } from './objective-phrases.ts';
import type { PlayerMessages } from './player-messages.ts';
import type { Rulebook } from './rulebook.ts';
import type { EntryMessages, ScreenMessages } from './screen-messages.ts';
import type { TurnMessages } from './turn-messages.ts';
import type { ViolationPhrases } from './violation-phrases.ts';
import type { WorldMessages } from './world-messages.ts';

export interface WebMessages {
  readonly screen: ScreenMessages;
  readonly entry: EntryMessages;
  readonly world: WorldMessages;
  readonly objectives: ObjectivePhrases;
  readonly violations: ViolationPhrases;
  readonly narration: NarrationPhrases;
  readonly lobby: LobbyMessages;
  readonly boardLobby: BoardLobbyMessages;
  readonly playerLobby: PlayerLobbyMessages;
  readonly joinForm: JoinFormMessages;
  readonly computer: ComputerMessages;
  readonly lateArrival: LateArrivalMessages;
  readonly board: BoardMessages;
  readonly player: PlayerMessages;
  readonly turn: TurnMessages;
  readonly ceremony: CeremonyMessages;
  readonly rulebook: Rulebook;
}
