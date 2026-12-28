import { signal } from '@preact/signals';
import type { CeremonyView } from '#application/contracts/ceremony-view.ts';
import { NO_INVITE, type Invite } from '#application/contracts/invite.ts';
import type { PlayerView } from '#application/contracts/match-view.ts';
import type { RoomStageName, RoomView } from '#application/contracts/room-view.ts';
import type { ArmyColor } from '#domain/army/army-color.ts';
import type { TerritoryId } from '#domain/board/territories.ts';
import type { CardId } from '#domain/cards/card.ts';
import { tradeValue } from '#domain/cards/trade-value.ts';
import type { Phase, PlayerId, ReinforcementPool } from '#domain/match/match.ts';
import type { Phrase } from '../../shared/i18n/phrase.ts';

export interface TurnInProgress {
  readonly player: PlayerId;
  readonly phase: Phase;
  readonly pool: Readonly<ReinforcementPool>;
  readonly target: TerritoryId | null;
}

export interface AnnouncementLine {
  readonly text: Phrase;
  readonly sizeRem: number;
}

export interface Announcement {
  readonly number: number;
  readonly color: ArmyColor | null;
  readonly isLoss: boolean;
  readonly lines: readonly AnnouncementLine[];
  readonly detail: Phrase | null;
}

export interface Narration {
  readonly number: number;
  readonly color: ArmyColor | null;
  readonly text: Phrase;
}

export interface DuelSide {
  readonly name: string;
  readonly color: ArmyColor;
  readonly territory: TerritoryId;
  readonly armies: number;
  readonly lost: number;
}

export type DuelRole = 'attack' | 'defense';

export interface Duel extends Readonly<Record<DuelRole, DuelSide>> {
  readonly key: string;
  readonly notice: Phrase | null;
}

export interface Roller {
  readonly id: PlayerId;
  readonly name: string;
  readonly color: ArmyColor;
  readonly state: 'rolling' | 'out' | 'won';
  readonly value: number | null;
}

export interface RollOff {
  readonly title: Phrase;
  readonly rollers: readonly Roller[];
}

export interface TradedCard {
  readonly id: CardId;
  readonly owner: ArmyColor | null;
  readonly isReinforced: boolean;
}

export interface Trade {
  readonly number: number;
  readonly name: string;
  readonly color: ArmyColor;
  readonly cards: readonly TradedCard[];
  readonly armies: number;
}

export class BoardView {
  readonly stage = signal<RoomStageName | null>(null);
  readonly room = signal<RoomView | null>(null);
  readonly invite = signal<Invite>(NO_INVITE);
  readonly players = signal<readonly PlayerView[]>([]);
  readonly turn = signal<TurnInProgress | null>(null);
  readonly round = signal(0);
  readonly nextTradeValue = signal(tradeValue(1));
  readonly announcement = signal<Announcement | null>(null);
  readonly narration = signal<Narration | null>(null);
  readonly duel = signal<Duel | null>(null);
  readonly rollOff = signal<RollOff | null>(null);
  readonly trade = signal<Trade | null>(null);
  readonly ceremony = signal<CeremonyView | null>(null);
}
