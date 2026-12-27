import type { RoomEventOf, RoomEventType } from '#application/contracts/room-event.ts';
import type { DescribePerson } from './person.ts';

export type NarrationPhrases = {
  readonly [Type in RoomEventType]?: (event: RoomEventOf<Type>, describe: DescribePerson) => string;
};

export const narrate = <Type extends RoomEventType>(
  phrases: NarrationPhrases,
  event: RoomEventOf<Type>,
  describe: DescribePerson,
): string | null => phrases[event.type as Type]?.(event, describe) ?? null;
