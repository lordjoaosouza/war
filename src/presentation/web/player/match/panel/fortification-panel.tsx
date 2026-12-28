import type { TerritoryId } from '#domain/board/territories.ts';
import type { Route } from '#domain/match/match.ts';
import { messages } from '../../../shared/i18n/i18n.ts';
import { Actions, type Action } from '../../controls/actions.tsx';
import { Counter } from '../../controls/counter.tsx';
import { useSession } from '../../session/session-context.ts';
import './placement.css';
import { TargetList } from './target-list.tsx';
import { useEndTurn } from './use-end-turn.ts';

function OriginChoice() {
  const session = useSession();
  const { controls, table } = session;
  const { fortification } = messages.value.turn;
  const canMove = controls.selectable.size > 0;
  const undo: Action = {
    label: fortification.undo,
    onPress: () => void session.order({ type: 'undoMovement' }),
  };
  return (
    <>
      <h2>{canMove ? fortification.question : fortification.nothingToMove}</h2>
      <p class="hint">{canMove ? fortification.howTo : fortification.whyNothing}</p>
      <Actions others={table.secrets!.canUndoMovement ? [undo] : []} primary={useEndTurn()} />
    </>
  );
}

function DestinationChoice({ origin }: { readonly origin: TerritoryId }) {
  const { table, selection } = useSession();
  const { fortification } = messages.value.turn;
  return (
    <>
      <h2>{fortification.origin(origin, table.movableFrom(origin))}</h2>
      <p class="hint">{fortification.chooseDestination}</p>
      <TargetList territories={table.destinationsOf(origin)} />
      <Actions
        others={[{ label: fortification.changeOrigin, onPress: () => selection.chooseOrigin(null) }]}
        primary={useEndTurn()}
      />
    </>
  );
}

function ArmiesChoice({ from, to }: Route) {
  const session = useSession();
  const { table, selection } = session;
  const { counter, fortification } = messages.value.turn;
  const armies = selection.armies.value;
  const maximum = Math.max(1, table.movableFrom(from));
  const choose = (count: number): void => {
    selection.armies.value = count;
  };
  const move = async (): Promise<void> => {
    if (await session.order({ type: 'moveArmies', from, to, armies })) selection.chooseOrigin(null);
  };
  return (
    <>
      <h2>{fortification.route(from, to)}</h2>
      <div class="placement">
        <Counter
          label={fortification.armiesToMove}
          value={armies}
          decrease={{ label: counter.decrease, isDisabled: armies <= 1, onPress: () => choose(armies - 1) }}
          increase={{ label: counter.increase, isDisabled: armies >= maximum, onPress: () => choose(armies + 1) }}
        />
        <button type="button" class="button" onClick={() => choose(maximum)}>
          {fortification.all}
        </button>
      </div>
      <Actions
        others={[{ label: fortification.changeDestination, onPress: () => selection.chooseTarget(null) }]}
        primary={{ label: fortification.move(armies), onPress: () => void move() }}
      />
    </>
  );
}

export function FortificationPanel() {
  const { selection } = useSession();
  const origin = selection.origin.value;
  const target = selection.target.value;
  if (!origin) return <OriginChoice />;
  return target ? <ArmiesChoice from={origin} to={target} /> : <DestinationChoice origin={origin} />;
}
