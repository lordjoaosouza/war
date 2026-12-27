import { messages } from '../../../shared/i18n/i18n.ts';
import { armyStyle } from '../../../shared/theme/army-palette.ts';
import { classNames } from '../../../shared/ui/class-names.ts';
import { Presence } from '../../../shared/ui/presence.tsx';
import { TerritoryCard } from '../../../shared/ui/territory-card.tsx';
import { Token } from '../../../shared/ui/token.tsx';
import type { BoardView, Trade } from '../../view/board-view.ts';
import './trade-panel.css';

export interface TradePanelProps {
  readonly view: BoardView;
}

function TradeReveal({ trade, isLeaving }: { readonly trade: Trade; readonly isLeaving: boolean }) {
  const { board, world } = messages.value;
  const { name, color, cards, armies } = trade;
  return (
    <div class={classNames('trade glass', isLeaving && 'leaving')} style={armyStyle(color)}>
      <h2>
        <Token color={color} />
        {board.trade.title(name)}
      </h2>
      <div class="cards">
        {cards.map(({ id, owner, isReinforced }, position) => (
          <div key={id} style={{ '--order': position }}>
            <TerritoryCard card={id} owner={owner} note={isReinforced ? board.trade.reinforcedHere : null} />
          </div>
        ))}
        <div class="plate value" style={{ '--order': cards.length, '--letters': String(armies).length + 1 }}>
          <b>+{armies}</b>
          <span>{world.armiesUnit}</span>
        </div>
      </div>
    </div>
  );
}

export function TradePanel({ view }: TradePanelProps) {
  return (
    <Presence value={view.trade.value}>
      {(trade, isLeaving) => <TradeReveal key={trade.number} trade={trade} isLeaving={isLeaving} />}
    </Presence>
  );
}
