import type { Match, Player, PlayerId, PlayerStatistics } from '../match.ts';

export type Award =
  | { readonly kind: 'steamroller'; readonly player: PlayerId; readonly conquests: number }
  | { readonly kind: 'wall'; readonly player: PlayerId; readonly attackersRepelled: number }
  | { readonly kind: 'luckiestDice' | 'unluckiestDice'; readonly player: PlayerId; readonly average: number };

interface Score {
  readonly player: PlayerId;
  readonly value: number;
}

const MINIMUM_DICE_FOR_LUCK = 15;

const averageRoll = ({ diceTotal, diceRolled }: PlayerStatistics): number => diceTotal / diceRolled;

function undisputed(scores: readonly Score[], best: (...values: number[]) => number): Score | null {
  const bestValue = best(...scores.map(({ value }) => value));
  const leaders = scores.filter(({ value }) => value === bestValue);
  return leaders.length === 1 ? leaders[0] : null;
}

const scoresOf = (players: readonly Player[], measure: (statistics: PlayerStatistics) => number): Score[] =>
  players.map(({ id, statistics }) => ({ player: id, value: measure(statistics) }));

const highest = (scores: readonly Score[]): Score | null =>
  undisputed(
    scores.filter(({ value }) => value > 0),
    Math.max,
  );

export function matchAwards({ players }: Match): Award[] {
  const conqueror = highest(scoresOf(players, ({ conquests }) => conquests));
  const defender = highest(scoresOf(players, ({ attackersRepelled }) => attackersRepelled));
  const rolledEnough = players.filter(({ statistics }) => statistics.diceRolled >= MINIMUM_DICE_FOR_LUCK);
  const averages = scoresOf(rolledEnough, averageRoll);
  const luckiest = undisputed(averages, Math.max);
  const unluckiest = undisputed(averages, Math.min);
  const awards: Award[] = [];
  if (conqueror) awards.push({ kind: 'steamroller', player: conqueror.player, conquests: conqueror.value });
  if (defender) awards.push({ kind: 'wall', player: defender.player, attackersRepelled: defender.value });
  if (luckiest) awards.push({ kind: 'luckiestDice', player: luckiest.player, average: luckiest.value });
  if (unluckiest && unluckiest.player !== luckiest?.player)
    awards.push({ kind: 'unluckiestDice', player: unluckiest.player, average: unluckiest.value });
  return awards;
}
