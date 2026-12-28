import type { MatchView } from '#application/contracts/match-view.ts';
import type { ContinentId } from '#domain/board/continents.ts';
import type { TerritoryId } from '#domain/board/territories.ts';
import { bestTradableSet } from '#domain/cards/card-set.ts';
import { messages } from '../../../shared/i18n/i18n.ts';
import { Actions } from '../../controls/actions.tsx';
import { Counter } from '../../controls/counter.tsx';
import { useSession } from '../../session/session-context.ts';
import './placement.css';

export interface ReinforcementPanelProps {
  readonly match: MatchView;
}

function MandatoryTrade({ match }: ReinforcementPanelProps) {
  const session = useSession();
  const { reinforcement } = messages.value.turn;
  return (
    <>
      <h2>{reinforcement.tradeFirst}</h2>
      <p class="hint">{reinforcement.tradeIsMandatory(match.nextTradeValue)}</p>
      <Actions primary={{ label: reinforcement.chooseCards, onPress: () => session.openSheet('hand') }} />
    </>
  );
}

function ReservedArmies() {
  const { free, byContinent } = useSession().table.pool;
  const reserved = Object.entries(byContinent) as [ContinentId, number][];
  if (!reserved.length) return null;
  return <p class="hint">{messages.value.turn.reinforcement.destinations(free, reserved)}</p>;
}

function PlacementRow({ territory }: { readonly territory: TerritoryId }) {
  const { table, controls } = useSession();
  const { turn, world } = messages.value;
  const { armiesIn, removeOne, addOne, placeAll, all } = turn.reinforcement;
  const room = table.roomFor(territory);
  return (
    <div class="placement">
      <Counter
        label={armiesIn(territory)}
        caption={world.territory(territory)}
        value={table.armiesOn(territory)}
        decrease={{
          label: removeOne,
          isDisabled: !table.placedOn(territory),
          onPress: () => controls.place(territory, -1),
        }}
        increase={{ label: addOne, isDisabled: !room, onPress: () => controls.place(territory, 1) }}
      />
      <button
        type="button"
        class="button"
        aria-label={placeAll}
        disabled={!room}
        onClick={() => controls.place(territory, room)}
      >
        {all}
      </button>
    </div>
  );
}

export function ReinforcementPanel({ match }: ReinforcementPanelProps) {
  const session = useSession();
  const { table, selection, lock } = session;
  const { turn } = messages.value;
  if (table.mustTrade) return <MandatoryTrade match={match} />;

  const { round, nextTradeValue } = match;
  const { reinforcement } = turn;
  const armiesLeft = table.armiesToPlace;
  const territory = selection.origin.value;
  const isFirstRound = round === 1;
  const canTrade = bestTradableSet(table.secrets!.hand, (id) => table.isOwn(id)) !== null;
  const trade = { label: reinforcement.tradeCards(nextTradeValue), onPress: () => session.openSheet('hand') };
  return (
    <>
      <h2>{armiesLeft ? reinforcement.place(armiesLeft) : reinforcement.allPlaced}</h2>
      {armiesLeft > 0 && <ReservedArmies />}
      {territory && table.isOwn(territory) ? (
        <PlacementRow territory={territory} />
      ) : (
        armiesLeft > 0 && <p class="hint">{reinforcement.howToPlace}</p>
      )}
      {isFirstRound && <p class="footnote">{reinforcement.firstRound}</p>}
      <Actions
        others={canTrade ? [trade] : []}
        primary={{
          label: isFirstRound ? turn.endTurn : reinforcement.startAttacking,
          isDisabled: armiesLeft > 0 || lock.isClosed.value,
          onPress: () => void session.order({ type: 'finishReinforcement' }),
        }}
      />
    </>
  );
}
