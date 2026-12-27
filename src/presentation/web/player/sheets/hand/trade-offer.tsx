import type { TerritoryId } from '#domain/board/territories.ts';
import type { CardId } from '#domain/cards/card.ts';
import { messages } from '../../../shared/i18n/i18n.ts';
import { useSession } from '../../session/session-context.ts';

export interface TradeOfferProps {
  readonly cards: readonly CardId[];
  readonly isTradable: boolean;
  readonly canTradeNow: boolean;
  readonly reinforced: readonly TerritoryId[];
}

export function TradeOffer({ cards, isTradable, canTradeNow, reinforced }: TradeOfferProps) {
  const session = useSession();
  const { handSheet } = messages.value.player;
  const offer = isTradable ? handSheet.tradeFor(session.table.match!.nextTradeValue) : handSheet.chooseThree;
  const trade = async (): Promise<void> => {
    if (await session.order({ type: 'tradeCards', cards })) session.closeSheet();
  };
  return (
    <>
      <button
        type="button"
        class="button primary wide"
        disabled={!isTradable || !canTradeNow || session.lock.isClosed.value}
        onClick={() => void trade()}
      >
        {canTradeNow ? offer : handSheet.notNow}
      </button>
      {isTradable && canTradeNow && reinforced.length > 0 && (
        <p class="small-print">{handSheet.alsoReinforces(reinforced)}</p>
      )}
    </>
  );
}
