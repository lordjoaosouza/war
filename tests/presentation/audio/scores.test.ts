import assert from 'node:assert/strict';
import { test } from 'node:test';
import { barsIn, readMelody, readRhythm } from '#presentation/web/board/audio/music/notation.ts';
import { isMelodic, writtenIn, type Part, type Score } from '#presentation/web/board/audio/music/score.ts';
import { SCORES } from '#presentation/web/board/audio/music/soundtrack.ts';

const soundsIn = (part: Part): number =>
  isMelodic(part) ? readMelody(part.melody).length : readRhythm(part.rhythm).length;

const scores: readonly (readonly [string, Score])[] = Object.entries(SCORES);

for (const [piece, { passages, repeatsFrom }] of scores) {
  test(`${piece}: every instrument has something to play, and those that play together finish together`, () => {
    for (const { parts } of passages) {
      for (const part of parts) assert.ok(soundsIn(part) > 0, `${part.instrument} stays silent`);
      assert.equal(new Set(parts.map((part) => barsIn(writtenIn(part)))).size, 1);
    }
  });

  test(`${piece}: a repeat goes back to a passage that exists`, () => {
    if (repeatsFrom !== undefined) assert.ok(passages[repeatsFrom]);
  });
}

test('the music goes on in the lobby and in the ceremony, and the match begins after a single strike', () => {
  assert.equal(SCORES.assembly.repeatsFrom, 0);
  assert.notEqual(SCORES.triumph.repeatsFrom, undefined);
  assert.equal(SCORES.order.repeatsFrom, undefined);
});
