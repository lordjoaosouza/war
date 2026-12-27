import { continentOf } from '../../board/territories.ts';
import type { OrderContext } from '../match-context.ts';
import { ownsContinent, territoriesOwnedBy } from '../match-queries.ts';
import type { Player, Route } from '../match.ts';
import { hasAccomplishedObjective } from '../objectives/objective-status.ts';
import { eliminatePlayer } from './eliminate-player.ts';
import { occupyTerritory } from './occupy-territory.ts';

const MINIMUM_OCCUPATION = 1;

export function conquerTerritory(
  context: OrderContext,
  defender: Player,
  { from, to }: Route,
  attackDice: number,
): void {
  const { match, player, events } = context;
  const continent = continentOf(to);
  const breaksContinent = ownsContinent(match, defender.id, continent);
  const occupation = { from, to, minimum: MINIMUM_OCCUPATION, maximum: attackDice };
  match.board[to].owner = player.id;
  match.conqueredThisTurn = true;
  match.occupation = occupation;
  match.phase = 'occupation';
  player.statistics.conquests++;
  if (breaksContinent) events.push({ type: 'continentLost', player: defender.id, continent });
  if (territoriesOwnedBy(match, defender.id).length === 0) eliminatePlayer(context, defender);
  const hasNoChoice = attackDice === MINIMUM_OCCUPATION;
  if (hasNoChoice || hasAccomplishedObjective(match, player)) occupyTerritory(context, occupation, attackDice);
}
