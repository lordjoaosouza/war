import type { TerritoryId } from '#domain/board/territories.ts';
import type { BattleFought } from '#domain/match/match-event.ts';
import { MAXIMUM_DICE } from '#domain/match/match-limits.ts';
import type { Route } from '#domain/match/match.ts';
import { messages } from '../../../shared/i18n/i18n.ts';
import { Actions, type Action } from '../../controls/actions.tsx';
import { useSession } from '../../session/session-context.ts';
import { battleOutcome, BattleReport } from './battle-report.tsx';
import { DiceChoice } from './dice-choice.tsx';
import { Matchup } from './matchup.tsx';
import type { DieState } from './small-die.tsx';
import { TargetList } from './target-list.tsx';
import { useEndTurn } from './use-end-turn.ts';

const READY: DieState = { kind: 'ready' };

const readyDice = (count: number): DieState[] => Array.from({ length: count }, () => READY);

function PreviousOutcome({ battle }: { readonly battle: BattleFought | null }) {
  const { table } = useSession();
  return battle && <strong>{battleOutcome(battle, table)}. </strong>;
}

function OriginChoice() {
  const session = useSession();
  const { controls, scene, lock } = session;
  const { attack } = messages.value.turn;
  const canAttack = controls.selectable.size > 0;
  const fortify: Action = {
    label: attack.fortify,
    isDisabled: lock.isClosed.value,
    onPress: () => void session.order({ type: 'finishAttack' }),
  };
  return (
    <>
      <h2>{canAttack ? attack.chooseOrigin : attack.impossible}</h2>
      <p class="hint">
        <PreviousOutcome battle={scene.lastBattle.value} />
        {canAttack ? attack.howToChooseOrigin : attack.whyImpossible}
      </p>
      <Actions others={[fortify, useEndTurn()]} />
    </>
  );
}

function TargetChoice({ origin }: { readonly origin: TerritoryId }) {
  const { table, selection, scene } = useSession();
  const { attack } = messages.value.turn;
  const lastBattle = scene.lastBattle.value;
  return (
    <>
      <h2>{attack.origin(origin, table.armiesOn(origin))}</h2>
      <p class="hint">
        <PreviousOutcome battle={lastBattle?.conquered ? lastBattle : null} />
        {attack.chooseTarget}
      </p>
      <TargetList territories={table.targetsOf(origin)} />
      <Actions others={[{ label: attack.changeOrigin, onPress: () => selection.chooseOrigin(null) }, useEndTurn()]} />
    </>
  );
}

function PlannedAttack({ from, to }: Route) {
  const { table, selection } = useSession();
  const defenders = table.armiesOn(to);
  return (
    <>
      <Matchup
        attack={{
          territory: from,
          color: table.ownerOf(from).color,
          armies: table.armiesOn(from),
          dice: readyDice(selection.dice.value),
        }}
        defense={{
          territory: to,
          color: table.ownerOf(to).color,
          armies: defenders,
          dice: readyDice(Math.min(MAXIMUM_DICE, defenders)),
        }}
      />
      <p class="outcome">{messages.value.turn.attack.chooseDice}</p>
    </>
  );
}

function BattlePlan({ from, to }: Route) {
  const session = useSession();
  const { scene, selection, lock } = session;
  const { attack } = messages.value.turn;
  const isRolling = scene.rollingBattle.value !== null;
  const lastBattle = scene.lastBattle.value;
  const isSameRoute = lastBattle?.from === from && lastBattle.to === to;
  const battle = scene.rollingBattle.value ?? (isSameRoute ? lastBattle : null);
  return (
    <>
      {battle ? <BattleReport battle={battle} /> : <PlannedAttack from={from} to={to} />}
      <DiceChoice origin={from} isDisabled={isRolling} />
      <Actions
        others={[{ label: attack.changeTarget, isDisabled: isRolling, onPress: () => selection.chooseTarget(null) }]}
        primary={{
          label: isSameRoute ? attack.attackAgain : attack.attack,
          isDisabled: lock.isClosed.value || isRolling,
          onPress: () => void session.attack(),
        }}
      />
    </>
  );
}

export function AttackPanel() {
  const { scene, selection } = useSession();
  const battle = scene.rollingBattle.value;
  const origin = battle?.from ?? selection.origin.value;
  const target = battle?.to ?? selection.target.value;
  if (!origin) return <OriginChoice />;
  return target ? <BattlePlan from={origin} to={target} /> : <TargetChoice origin={origin} />;
}
