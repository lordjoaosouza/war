import type { RoomEventOf, RoomEventType } from '#application/contracts/room-event.ts';
import type { PlayerId } from '#domain/match/match.ts';
import { narrate } from '../../../i18n/messages/narration-phrases.ts';
import type { Animator } from '../../world/animation/animator.ts';
import type { SoundBoard } from '../audio/sound-board.ts';
import type { Announcement, BoardView } from '../view/board-view.ts';
import type { Phrase } from '../../shared/i18n/phrase.ts';
import type { LiveBoard } from './live-board.ts';

const NARRATION_MS = 6500;

export type AnnouncementContent = Pick<Announcement, 'color' | 'lines'> &
  Partial<Pick<Announcement, 'detail' | 'isLoss'>>;

export interface AnnouncerOptions {
  readonly view: BoardView;
  readonly board: LiveBoard;
  readonly sounds: SoundBoard;
  readonly animator: Animator;
}

export class Announcer {
  private readonly view: BoardView;
  private readonly board: LiveBoard;
  private readonly sounds: SoundBoard;
  private readonly animator: Animator;
  private lastNumber = 0;
  private narrationTimer: ReturnType<typeof setTimeout> | undefined;

  constructor({ view, board, sounds, animator }: AnnouncerOptions) {
    this.view = view;
    this.board = board;
    this.sounds = sounds;
    this.animator = animator;
  }

  nextNumber(): number {
    this.lastNumber += 1;
    return this.lastNumber;
  }

  async announce(
    { detail = null, isLoss = false, ...content }: AnnouncementContent,
    durationMs: number,
  ): Promise<void> {
    this.view.announcement.value = { ...content, detail, isLoss, number: this.nextNumber() };
    this.sounds.whoosh();
    await this.animator.wait(durationMs);
    this.view.announcement.value = null;
  }

  narrate(text: Phrase, player: PlayerId | null): void {
    const color = player === null ? null : this.board.player(player).color;
    this.view.narration.value = { number: this.nextNumber(), color, text };
    clearTimeout(this.narrationTimer);
    this.narrationTimer = setTimeout(() => this.silence(), NARRATION_MS);
  }

  tell<Type extends RoomEventType>(event: RoomEventOf<Type> & { readonly player: PlayerId }): void {
    this.narrate(this.phraseFor<Type>(event), event.player);
  }

  phraseFor<Type extends RoomEventType>(event: RoomEventOf<Type>): Phrase {
    const people = this.board.peopleNow();
    return ({ narration }) => narrate<Type>(narration, event, people) ?? '';
  }

  silence(): void {
    this.view.narration.value = null;
  }

  dispose(): void {
    clearTimeout(this.narrationTimer);
  }
}
