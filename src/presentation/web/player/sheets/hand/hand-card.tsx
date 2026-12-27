import { cardOf, type Card, type CardId } from '#domain/cards/card.ts';
import type { WebMessages } from '../../../../i18n/messages/web-messages.ts';
import { messages } from '../../../shared/i18n/i18n.ts';
import { TerritoryCard } from '../../../shared/ui/territory-card.tsx';
import { useSession } from '../../session/session-context.ts';

export interface HandCardProps {
  readonly card: CardId;
  readonly isChosen: boolean;
  readonly onToggle: () => void;
}

function describeAloud(card: Card, isOwn: boolean, { world, player }: WebMessages): string {
  if (!card.territory) return world.joker;
  const parts = [world.territory(card.territory), world.symbol(card.symbol)];
  return (isOwn ? [...parts, player.handSheet.yoursAloud] : parts).join(', ');
}

export function HandCard({ card: id, isChosen, onToggle }: HandCardProps) {
  const { table } = useSession();
  const { handSheet } = messages.value.player;
  const card = cardOf(id);
  const { territory } = card;
  const isOwn = territory !== null && table.isOwn(territory);
  const ownNote = isOwn ? handSheet.yours : null;
  return (
    <button
      type="button"
      aria-pressed={isChosen}
      aria-label={describeAloud(card, isOwn, messages.value)}
      onClick={onToggle}
    >
      <TerritoryCard
        card={id}
        owner={territory && table.ownerOf(territory).color}
        note={territory ? ownNote : handSheet.anySymbol}
      />
    </button>
  );
}
