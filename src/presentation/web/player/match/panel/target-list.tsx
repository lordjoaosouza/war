import type { TerritoryId } from '#domain/board/territories.ts';
import { messages } from '../../../shared/i18n/i18n.ts';
import { armyStyle } from '../../../shared/theme/army-palette.ts';
import { useSession } from '../../session/session-context.ts';
import '../territory-button.css';
import './target-list.css';

export interface TargetListProps {
  readonly territories: readonly TerritoryId[];
}

export function TargetList({ territories }: TargetListProps) {
  const { table, selection } = useSession();
  return (
    <div class="targets">
      {territories.map((id) => (
        <button
          key={id}
          type="button"
          class="territory-button"
          style={armyStyle(table.ownerOf(id).color)}
          onClick={() => selection.chooseTarget(id)}
        >
          {messages.value.world.territory(id)}
          <b>{table.armiesOn(id)}</b>
        </button>
      ))}
    </div>
  );
}
