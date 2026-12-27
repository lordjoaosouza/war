import type { TerritoryId } from '#domain/board/territories.ts';
import { messages } from '../../../shared/i18n/i18n.ts';
import { armyStyle } from '../../../shared/theme/army-palette.ts';
import { classNames } from '../../../shared/ui/class-names.ts';
import { playerMap } from '../../map/player-map-store.ts';
import { useSession } from '../../session/session-context.ts';
import '../territory-button.css';
import './territory-choices.css';

export interface TerritoryChoicesProps {
  readonly isOnDisplay: boolean;
}

function bringIntoView(territory: TerritoryId): void {
  const camera = playerMap.peek()?.camera;
  if (camera && !camera.shows([territory])) camera.flyTo(camera.frame([territory]));
}

export function TerritoryChoices({ isOnDisplay }: TerritoryChoicesProps) {
  const { table, controls } = useSession();
  const { player, world } = messages.value;
  const territories = isOnDisplay ? table.ownTerritories : [...controls.selectable];
  return (
    <div class={classNames('choices', isOnDisplay && 'on-display')}>
      {isOnDisplay && (
        <>
          <p>{player.map.unavailable}</p>
          <button type="button" class="button" onClick={() => location.reload()}>
            {player.map.retry}
          </button>
        </>
      )}
      <ul aria-label={player.map.territoriesToTap}>
        {territories.map((id) => (
          <li key={id}>
            <button
              type="button"
              class="territory-button"
              style={armyStyle(table.ownerOf(id).color)}
              disabled={!table.isOwnTurn}
              onFocus={() => bringIntoView(id)}
              onClick={() => controls.tap(id)}
            >
              {world.territory(id)} <b>{table.armiesOn(id)}</b>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
