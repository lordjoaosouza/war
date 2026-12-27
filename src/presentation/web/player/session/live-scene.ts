import { signal } from '@preact/signals';
import type { RoomEventOf } from '#application/contracts/room-event.ts';
import type { BattleFought } from '#domain/match/match-event.ts';

export type OpeningScene = 'rollOff' | 'deal';

export type March = RoomEventOf<'territoryOccupied'> | RoomEventOf<'armiesMoved'> | RoomEventOf<'movementUndone'>;

export class LiveScene {
  readonly opening = signal<OpeningScene | null>(null);
  readonly rollingBattle = signal<BattleFought | null>(null);
  readonly lastBattle = signal<BattleFought | null>(null);
  readonly march = signal<March | null>(null);
  readonly ownTurns = signal(0);

  interrupt(): void {
    this.rollingBattle.value = null;
    this.opening.value = null;
  }

  forgetBattle(): void {
    this.lastBattle.value = null;
  }
}
