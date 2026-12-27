import { continentOf } from '../../board/territories.ts';
import type { PlayerContext } from '../match-context.ts';
import { ownsContinent } from '../match-queries.ts';
import type { Occupation } from '../match.ts';
import { claimDomination, claimObjective } from '../results/victory.ts';
import { enterTerritory } from './enter-territory.ts';

export function occupyTerritory(context: PlayerContext, occupation: Occupation, armies: number): void {
  const { match, player, events } = context;
  enterTerritory(context, occupation, armies);
  const continent = continentOf(occupation.to);
  if (ownsContinent(match, player.id, continent))
    events.push({ type: 'continentConquered', player: player.id, continent });
  claimObjective(context);
  claimDomination(context);
}
