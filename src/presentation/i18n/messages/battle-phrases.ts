import type { TerritoryId } from '#domain/board/territories.ts';
import type { BattleFought } from '#domain/match/match-event.ts';
import type { DescribePerson, Person } from './person.ts';

export interface BattleNarrationPhrases {
  conquered(attacker: Person, territory: TerritoryId, defender: Person): string;
  held(defender: Person, territory: TerritoryId): string;
  struck(attacker: Person, territory: TerritoryId, defender: Person, armiesLost: number): string;
  bothLost(attackLosses: number, defenseLosses: number): string;
}

export interface BattleSummaryPhrases {
  conquered(attacker: Person, territory: TerritoryId): string;
  readonly eachLostOne: string;
  lost(person: Person, armies: number): string;
  bothLost(attacker: Person, attackLosses: number, defender: Person, defenseLosses: number): string;
  withTieRule(summary: string): string;
}

export const battleNarrator =
  (phrases: BattleNarrationPhrases) =>
  (battle: BattleFought, describe: DescribePerson): string => {
    const { to, attackLosses, defenseLosses } = battle;
    const attacker = describe(battle.player);
    const defender = describe(battle.defender);
    if (battle.conquered) return phrases.conquered(attacker, to, defender);
    if (!defenseLosses) return phrases.held(defender, to);
    if (!attackLosses) return phrases.struck(attacker, to, defender, defenseLosses);
    return phrases.bothLost(attackLosses, defenseLosses);
  };

function describeLosses(phrases: BattleSummaryPhrases, battle: BattleFought, describe: DescribePerson): string {
  const { attackLosses, defenseLosses } = battle;
  const attacker = describe(battle.player);
  const defender = describe(battle.defender);
  if (!defenseLosses) return phrases.lost(attacker, attackLosses);
  if (!attackLosses) return phrases.lost(defender, defenseLosses);
  if (attackLosses === defenseLosses) return phrases.eachLostOne;
  return phrases.bothLost(attacker, attackLosses, defender, defenseLosses);
}

export const battleSummarizer =
  (phrases: BattleSummaryPhrases) =>
  (battle: BattleFought, describe: DescribePerson): string => {
    if (battle.conquered) return phrases.conquered(describe(battle.player), battle.to);
    const losses = describeLosses(phrases, battle, describe);
    const isTied = battle.attack.some((value, i) => value === battle.defense[i]);
    return isTied ? phrases.withTieRule(losses) : losses;
  };
