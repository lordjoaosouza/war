import { useState } from 'preact/hooks';
import type { TerritoryId } from '#domain/board/territories.ts';
import { bestTradableSet, CARDS_PER_SET, isTradableSet } from '#domain/cards/card-set.ts';
import { cardOf, type CardId } from '#domain/cards/card.ts';
import { messages } from '../../../shared/i18n/i18n.ts';
import { useSession } from '../../session/session-context.ts';
import { Sheet } from '../sheet.tsx';
import { HandCard } from './hand-card.tsx';
import './hand-sheet.css';
import { TradeOffer } from './trade-offer.tsx';

function toggleCard(chosen: readonly CardId[], card: CardId): CardId[] {
  if (chosen.includes(card)) return chosen.filter((other) => other !== card);
  return [...chosen.slice(chosen.length === CARDS_PER_SET ? 1 : 0), card];
}

export function HandSheet() {
  const { table } = useSession();
  const { handSheet } = messages.value.player;
  const { phase, nextTradeValue } = table.match!;
  const { hand } = table.secrets!;
  const isOwn = (territory: TerritoryId): boolean => table.isOwn(territory);
  const canTradeNow = table.isOwnTurn && phase === 'reinforcement';
  const [preferred, choose] = useState<readonly CardId[]>(() => (canTradeNow && bestTradableSet(hand, isOwn)) || []);
  const chosen = preferred.filter((card) => hand.includes(card));
  const reinforced = chosen.map((card) => cardOf(card).territory).filter((territory) => territory !== null);
  return (
    <Sheet title={handSheet.title(hand.length)}>
      {!hand.length && <p class="empty-hand">{handSheet.empty}</p>}
      <div class="hand">
        {hand.map((card) => (
          <HandCard
            key={card}
            card={card}
            isChosen={chosen.includes(card)}
            onToggle={() => choose(toggleCard(chosen, card))}
          />
        ))}
      </div>
      {hand.length > 0 && (
        <TradeOffer
          cards={chosen}
          isTradable={isTradableSet(chosen)}
          canTradeNow={canTradeNow}
          reinforced={reinforced.filter(isOwn)}
        />
      )}
      <p class="small-print">{handSheet.explanation(nextTradeValue)}</p>
    </Sheet>
  );
}
