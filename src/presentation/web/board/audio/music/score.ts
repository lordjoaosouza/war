import type { Section } from './ensemble.ts';

export type PitchedInstrument = Section | 'timpani';

export type RhythmInstrument = 'snare' | 'bassDrum' | 'cymbals';

export interface MelodicPart {
  readonly instrument: PitchedInstrument;
  readonly volume: number;
  readonly melody: string;
}

export interface RhythmicPart {
  readonly instrument: RhythmInstrument;
  readonly volume: number;
  readonly rhythm: string;
}

export type Part = MelodicPart | RhythmicPart;

export interface Passage {
  readonly volume?: number;
  readonly parts: readonly Part[];
}

export interface Score {
  readonly beatsPerMinute: number;
  readonly passages: readonly Passage[];
  readonly repeatsFrom?: number;
}

export const isMelodic = (part: Part): part is MelodicPart => 'melody' in part;

export const writtenIn = (part: Part): string => (isMelodic(part) ? part.melody : part.rhythm);
