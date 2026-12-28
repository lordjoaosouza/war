import { hertzOf } from './pitch.ts';

export const BEATS_PER_BAR = 4;

export interface Note {
  readonly beat: number;
  readonly beats: number;
  readonly hertz: readonly number[];
}

export interface Stroke {
  readonly beat: number;
  readonly force: number;
  readonly rollBeats: number;
}

const REST = '-';
const STEPS_PER_BEAT = 4;
const STEPS_PER_BAR = BEATS_PER_BAR * STEPS_PER_BEAT;

const FORCE_BY_MARK: Readonly<Record<string, number>> = { X: 1, x: 0.55, o: 0.25, '~': 0.85 };
const ROLL_MARK = '~';
const STROKE_PATTERN = /~+|[Xxo]/g;
const WRITTEN_STEPS_PATTERN = /^[Xxo~.]*$/;

const barsOf = (text: string): string[] => text.split('|').map((bar) => bar.trim());

export const times = (count: number, ...bars: readonly string[]): string =>
  Array.from({ length: count }, () => bars.join(' | ')).join(' | ');

function readBar(bar: string, startsAt: number): Note[] {
  let beat = startsAt;
  const notes: Note[] = [];
  for (const written of bar.split(/\s+/)) {
    const [pitches, length] = written.split(':');
    const beats = Number(length);
    if (pitches !== REST) notes.push({ beat, beats, hertz: pitches.split('+').map(hertzOf) });
    beat += beats;
  }
  if (beat !== startsAt + BEATS_PER_BAR) throw new Error(`This bar does not last ${BEATS_PER_BAR} beats: ${bar}`);
  return notes;
}

function readStrokes(bar: string, startsAt: number): Stroke[] {
  if (bar.length !== STEPS_PER_BAR) throw new Error(`This bar does not have ${STEPS_PER_BAR} steps: ${bar}`);
  if (!WRITTEN_STEPS_PATTERN.test(bar)) throw new Error(`Unknown stroke in this bar: ${bar}`);
  return [...bar.matchAll(STROKE_PATTERN)].map(({ 0: marks, index }) => ({
    beat: startsAt + index / STEPS_PER_BEAT,
    force: FORCE_BY_MARK[marks[0]],
    rollBeats: marks[0] === ROLL_MARK ? marks.length / STEPS_PER_BEAT : 0,
  }));
}

export const readMelody = (text: string): Note[] =>
  barsOf(text).flatMap((bar, index) => readBar(bar, index * BEATS_PER_BAR));

export const readRhythm = (text: string): Stroke[] =>
  barsOf(text).flatMap((bar, index) => readStrokes(bar, index * BEATS_PER_BAR));

export const barsIn = (text: string): number => barsOf(text).length;
