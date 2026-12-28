import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import type { Score } from '#presentation/web/board/audio/music/score.ts';
import { Performance, type Rehearsal } from '#presentation/web/board/audio/music/performance.ts';

const TICK_MS = 300;

interface PassageOnPaper {
  readonly name: string;
  readonly beats: number;
  readonly notesAt: readonly number[];
}

function prepare(t: TestContext, passages: readonly PassageOnPaper[], repeatsFrom?: number, beatsPerMinute = 60) {
  t.mock.timers.enable({ apis: ['setInterval'] });
  const clock = { currentTime: 0 };
  const booked: string[] = [];
  const waiting = [...passages];
  const rehearsal: Rehearsal = {
    rehearse() {
      const { name, beats, notesAt } = waiting.shift()!;
      const cues = notesAt.map((beat) => ({ beat, play: (at: number) => void booked.push(`${name} ${at}`) }));
      return { beats, cues };
    },
  };
  const score: Score = { beatsPerMinute, passages: passages.map(() => ({ parts: [] })), repeatsFrom };
  return {
    clock,
    booked,
    performance: new Performance(clock, rehearsal, score),
    listenUntil(seconds: number): void {
      while (clock.currentTime < seconds) {
        clock.currentTime += TICK_MS / 1000;
        t.mock.timers.tick(TICK_MS);
      }
    },
    sleepUntil(seconds: number): void {
      clock.currentTime = seconds;
      t.mock.timers.tick(TICK_MS);
    },
  };
}

test('each note is booked a moment before its time', (t) => {
  const { performance, booked, listenUntil } = prepare(t, [{ name: 'note', beats: 4, notesAt: [0, 1, 2, 3] }]);
  performance.begin(0);
  assert.deepEqual(booked, ['note 0', 'note 1']);
  listenUntil(0.5);
  assert.deepEqual(booked, ['note 0', 'note 1', 'note 2']);
});

test('the music goes around from where the score says', (t) => {
  const passages = [
    { name: 'call', beats: 4, notesAt: [0] },
    { name: 'theme', beats: 4, notesAt: [0, 2] },
  ];
  const { performance, booked, listenUntil } = prepare(t, passages, 1);
  performance.begin(0);
  listenUntil(9);
  assert.deepEqual(booked, ['call 0', 'theme 4', 'theme 6', 'theme 8', 'theme 10']);
});

test('a score without a repeat is played once', (t) => {
  const { performance, booked, listenUntil } = prepare(t, [{ name: 'strike', beats: 4, notesAt: [0] }]);
  performance.begin(0);
  listenUntil(20);
  assert.deepEqual(booked, ['strike 0']);
});

test('a board that slept does not play the missed notes all at once, and comes back on the beat', (t) => {
  const { performance, booked, sleepUntil } = prepare(t, [{ name: 'note', beats: 8, notesAt: [0, 1, 2, 3, 4, 5, 6] }]);
  performance.begin(0);
  sleepUntil(4.5);
  assert.deepEqual(booked, ['note 0', 'note 1', 'note 5', 'note 6']);
});

test('the next piece can enter on the next beat of this one', (t) => {
  const { clock, performance } = prepare(t, [{ name: 'note', beats: 4, notesAt: [0] }], 0, 120);
  performance.begin(1);
  clock.currentTime = 1.6;
  assert.equal(performance.nextBeatAt, 2);
});

test('nothing else is booked once the performance ends', (t) => {
  const { performance, booked, listenUntil } = prepare(t, [{ name: 'note', beats: 4, notesAt: [0, 3] }], 0);
  performance.begin(0);
  performance.end();
  listenUntil(10);
  assert.deepEqual(booked, ['note 0']);
});
