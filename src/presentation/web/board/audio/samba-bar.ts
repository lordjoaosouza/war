import type { Percussion } from './percussion.ts';

const BEATS_PER_MINUTE = 100;
const STEPS_PER_BEAT = 4;
const STEPS_PER_BAR = 16;
const STEP_SECONDS = 60 / BEATS_PER_MINUTE / STEPS_PER_BEAT;

const SWING = [0, -0.06, 0.02, 0.09];
const FRAME_DRUM_PATTERN = 'x.x.xx.x.x.x.xx.';
const BELL_PATTERN = 'l.l.hh.l.l.h.hh.';
const SNARE_ACCENTS = [0, 3, 6, 10, 12];
const FIRST_FILL_STEP = 8;

const BARS_PER_PHRASE = 8;
const SNARE_ENTERS_AT_BAR = 1;
const BELLS_ENTER_AT_BAR = 2;

const WHISTLE_VOLUME = 0.09;

export const BAR_SECONDS = STEP_SECONDS * STEPS_PER_BAR;

const isFillBar = (bar: number): boolean => bar % BARS_PER_PHRASE === BARS_PER_PHRASE - 1;

function playStep(percussion: Percussion, at: number, step: number, bar: number): void {
  const isOnBeat = step % STEPS_PER_BEAT === 0;
  const isFill = isFillBar(bar);
  percussion.shaker(at, isOnBeat ? 0.09 : 0.05);
  if (bar >= SNARE_ENTERS_AT_BAR) {
    percussion.snare(at, SNARE_ACCENTS.includes(step) ? 0.15 : 0.05);
    if (FRAME_DRUM_PATTERN[step] === 'x') percussion.frameDrum(at, 0.17 + (isOnBeat ? 0.04 : 0));
  }
  if (bar >= BELLS_ENTER_AT_BAR && !isFill) {
    if (BELL_PATTERN[step] === 'h') percussion.highBell(at, 0.1);
    if (BELL_PATTERN[step] === 'l') percussion.lowBell(at, 0.1);
  }
  if (isFill && step >= FIRST_FILL_STEP) percussion.snare(at, 0.12 + (step - FIRST_FILL_STEP) * 0.018);
}

export function playSambaBar(percussion: Percussion, startsAt: number, bar: number): void {
  const timeOf = (step: number): number => startsAt + (step + SWING[step % STEPS_PER_BEAT]) * STEP_SECONDS;
  for (let step = 0; step < STEPS_PER_BAR; step++) playStep(percussion, timeOf(step), step, bar);
  percussion.bassDrum(timeOf(4), 0.85, 0.45);
  percussion.bassDrum(timeOf(12), 0.85, 0.45);
  percussion.bassDrum(timeOf(0), 0.4, 0.2);
  percussion.bassDrum(timeOf(8), 0.4, 0.2);
  percussion.bassDrum(timeOf(14), 0.45, 0.2);
  if (bar > 0 && !isFillBar(bar)) return;
  percussion.whistle(timeOf(0), 0.3, WHISTLE_VOLUME);
  percussion.whistle(timeOf(4), 0.12, WHISTLE_VOLUME);
  percussion.whistle(timeOf(6), 0.12, WHISTLE_VOLUME);
  percussion.whistle(timeOf(8), 0.42, WHISTLE_VOLUME);
}
