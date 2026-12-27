import type { ArmyColor } from '#domain/army/army-color.ts';
import { cardOf, type CardId } from '#domain/cards/card.ts';
import { messages } from '../i18n/i18n.ts';
import { armyStyle } from '../theme/army-palette.ts';
import { classNames } from './class-names.ts';
import { SymbolIcon } from './icons/symbol-icon.tsx';
import { TerritoryRelief } from './territory-relief.tsx';
import './territory-card.css';

export interface TerritoryCardProps {
  readonly card: CardId;
  readonly owner: ArmyColor | null;
  readonly note?: string | null;
}

export function TerritoryCard({ card, owner, note = null }: TerritoryCardProps) {
  const { territory, symbol } = cardOf(card);
  const { world } = messages.value;
  return (
    <span class={classNames('card', !territory && 'joker')} style={armyStyle(owner)}>
      {territory ? (
        <>
          <TerritoryRelief territory={territory} />
          <span class="symbol">
            <SymbolIcon symbol={symbol} />
          </span>
        </>
      ) : (
        <span class="cutout">
          <SymbolIcon symbol={symbol} />
        </span>
      )}
      <span class="caption">
        <strong>{territory ? world.territory(territory) : world.joker}</strong>
        {note && <span class="note">{note}</span>}
      </span>
    </span>
  );
}
