import { signal } from '@preact/signals';
import type { RoomEvent } from '#application/contracts/room-event.ts';
import type { ArmyColor } from '#domain/army/army-color.ts';
import { narrate } from '../../../i18n/messages/narration-phrases.ts';
import type { DescribePerson } from '../../../i18n/messages/person.ts';
import { messages } from '../../shared/i18n/i18n.ts';
import type { Phrase } from '../../shared/i18n/phrase.ts';

const ITEMS_KEPT = 12;

export interface NewsItem {
  readonly number: number;
  readonly text: Phrase;
  readonly color: ArmyColor | null;
}

export class NewsFeed {
  readonly items = signal<readonly NewsItem[]>([]);
  private lastNumber = 0;

  report(event: RoomEvent, describe: DescribePerson, color: ArmyColor | null): void {
    const text: Phrase = ({ narration }) => narrate(narration, event, describe) ?? '';
    if (!text(messages.peek())) return;
    this.lastNumber += 1;
    this.items.value = [{ number: this.lastNumber, text, color }, ...this.items.value].slice(0, ITEMS_KEPT);
  }

  clear(): void {
    this.items.value = [];
  }
}
