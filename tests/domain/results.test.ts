import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import type { Match, PlayerId, PlayerStatistics } from '#domain/match/match.ts';
import { matchAwards } from '#domain/match/results/awards.ts';
import { finalStandings } from '#domain/match/results/standings.ts';
import { andre, andresSecondTurn, beto, caio, davi, edu, fabio, playerOf } from '../support/match-scenario.ts';

test('standings: the champion, the survivors by territories, then the eliminated from last to first', () => {
  const daviWins: Partial<Match> = { winner: { player: davi, reason: 'objective' } };
  const match = andresSecondTurn({ algeria: [andre, 1], egypt: [davi, 1] }, daviWins, 6);
  [caio, edu, fabio].forEach((id, eliminationOrder) =>
    Object.assign(playerOf(match, id), { eliminated: true, eliminationOrder }),
  );
  assert.deepEqual(finalStandings(match).map(({ player }) => player), [davi, beto, andre, fabio, edu, caio]);
});

describe('awards', () => {
  const withStatistics = (statistics: Record<PlayerId, Partial<PlayerStatistics>>): Match => {
    const match = andresSecondTurn({});
    for (const [id, changes] of Object.entries(statistics)) Object.assign(playerOf(match, id).statistics, changes);
    return match;
  };

  test('go to whoever stands out', () => {
    const match = withStatistics({
      [andre]: { conquests: 5, attackersRepelled: 1, diceTotal: 60, diceRolled: 20 },
      [beto]: { conquests: 2, attackersRepelled: 8, diceTotal: 90, diceRolled: 20 },
      [caio]: { conquests: 0, attackersRepelled: 0, diceTotal: 14, diceRolled: 14 },
    });
    assert.deepEqual(matchAwards(match), [
      { kind: 'steamroller', player: andre, conquests: 5 },
      { kind: 'wall', player: beto, attackersRepelled: 8 },
      { kind: 'luckiestDice', player: beto, average: 4.5 },
      { kind: 'unluckiestDice', player: andre, average: 3 },
    ]);
  });

  test('are not given on ties, for nothing, or twice for the same dice', () => {
    const match = withStatistics({
      [andre]: { conquests: 3, diceTotal: 70, diceRolled: 20 },
      [beto]: { conquests: 3 },
    });
    assert.deepEqual(matchAwards(match), [{ kind: 'luckiestDice', player: andre, average: 3.5 }]);
  });
});
