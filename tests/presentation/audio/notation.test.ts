import assert from 'node:assert/strict';
import { test } from 'node:test';
import { barsIn, readMelody, readRhythm, times } from '#presentation/web/board/audio/music/notation.ts';
import { hertzOf } from '#presentation/web/board/audio/music/pitch.ts';

test('pitches are tuned to a concert A of 440 Hz', () => {
  assert.equal(hertzOf('A4'), 440);
  assert.equal(hertzOf('A2'), 110);
  assert.equal(hertzOf('C#4'), hertzOf('Db4'));
  assert.equal(hertzOf('C4').toFixed(2), '261.63');
});

test('a pitch that does not exist is refused by name', () => {
  assert.throws(() => hertzOf('H4'), /Unknown pitch: H4/);
});

test('a melody gives each note its beat and its length, and rests only take time', () => {
  assert.deepEqual(readMelody('A4:1.5 -:.5 A3:2 | A2+A3:4'), [
    { beat: 0, beats: 1.5, hertz: [440] },
    { beat: 2, beats: 2, hertz: [220] },
    { beat: 4, beats: 4, hertz: [110, 220] },
  ]);
});

test('a bar of melody that is too short or too long is refused', () => {
  assert.throws(() => readMelody('A4:4 | A4:3'), /does not last 4 beats: A4:3/);
  assert.throws(() => readMelody('A4:3 A4:2'), /does not last 4 beats/);
});

test('a rhythm gives each stroke its force, and joins neighboring marks into one roll', () => {
  assert.deepEqual(readRhythm('X...x...o...~~~~'), [
    { beat: 0, force: 1, rollBeats: 0 },
    { beat: 1, force: 0.55, rollBeats: 0 },
    { beat: 2, force: 0.25, rollBeats: 0 },
    { beat: 3, force: 0.85, rollBeats: 1 },
  ]);
});

test('a bar of rhythm needs sixteen known steps', () => {
  assert.throws(() => readRhythm('X...'), /does not have 16 steps/);
  assert.throws(() => readRhythm('X..?X...X...X...'), /Unknown stroke/);
});

test('a phrase can be written once and played many times', () => {
  const phrase = times(3, 'A4:4', 'A3:4');
  assert.equal(barsIn(phrase), 6);
  assert.deepEqual(
    readMelody(phrase).map(({ hertz }) => hertz[0]),
    [440, 220, 440, 220, 440, 220],
  );
});
