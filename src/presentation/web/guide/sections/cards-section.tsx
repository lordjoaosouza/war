import { messages } from '../../shared/i18n/i18n.ts';
import { TerritoryCard } from '../../shared/ui/territory-card.tsx';
import './cards-section.css';

export function CardsSection() {
  const { yours, anySymbol } = messages.value.player.handSheet;
  return (
    <section class="glass cards">
      <h2>Every card is a piece of the map</h2>
      <div>
        <TerritoryCard card="brazil" owner="blue" note={yours} />
        <TerritoryCard card="japan" owner="red" />
        <TerritoryCard card="joker1" owner={null} note={anySymbol} />
      </div>
    </section>
  );
}
