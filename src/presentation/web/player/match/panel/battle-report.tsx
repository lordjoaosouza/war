import type { BattleFought } from '#domain/match/match-event.ts';
import { messages } from '../../../shared/i18n/i18n.ts';
import type { MatchTable } from '../../session/match-table.ts';
import { useSession } from '../../session/session-context.ts';
import { Matchup, type MatchupProps } from './matchup.tsx';
import type { DieState } from './small-die.tsx';

export interface BattleReportProps {
  readonly battle: BattleFought;
}

const ROLLING: DieState = { kind: 'rolling' };

function sidesOf(battle: BattleFought, isRolling: boolean, table: MatchTable): MatchupProps {
  const { player, defender, from, to, attack, defense, conquered } = battle;
  const pairs = Math.min(attack.length, defense.length);
  const attackLost = (die: number): boolean => die >= pairs || attack[die] <= defense[die];
  const defenseLost = (die: number): boolean => die >= pairs || attack[die] > defense[die];
  const show = (dice: readonly number[], isLost: (die: number) => boolean): DieState[] =>
    dice.map((value, die) => (isRolling ? ROLLING : { kind: 'landed', value, isLost: isLost(die) }));
  return {
    attack: {
      territory: from,
      color: table.playerOf(player).color,
      armies: table.armiesOn(from),
      dice: show(attack, attackLost),
    },
    defense: {
      territory: to,
      color: table.playerOf(defender).color,
      armies: conquered && !isRolling ? 0 : table.armiesOn(to),
      dice: show(defense, defenseLost),
    },
  };
}

export function BattleMatchup({ battle }: BattleReportProps) {
  const { table, scene } = useSession();
  return <Matchup {...sidesOf(battle, scene.rollingBattle.value === battle, table)} />;
}

export function battleOutcome(battle: BattleFought, table: MatchTable): string {
  return messages.value.turn.battle.summary(battle, table.describe);
}

export function BattleReport({ battle }: BattleReportProps) {
  const { table, scene } = useSession();
  const isRolling = scene.rollingBattle.value === battle;
  return (
    <>
      <BattleMatchup battle={battle} />
      <p class="outcome">{isRolling ? messages.value.turn.battle.rolling : battleOutcome(battle, table)}</p>
    </>
  );
}
