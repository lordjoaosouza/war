import type { MatchView, PlayerView } from '#application/contracts/match-view.ts';
import type { PlayerId } from '#domain/match/match.ts';
import { messages } from '../../../shared/i18n/i18n.ts';
import { sentenceCase } from '../../../shared/i18n/sentence-case.ts';
import { armyStyle } from '../../../shared/theme/army-palette.ts';
import { classNames } from '../../../shared/ui/class-names.ts';
import { ArmyIcon } from '../../../shared/ui/icons/army-icon.tsx';
import { CardIcon } from '../../../shared/ui/icons/card-icon.tsx';
import { TerritoryIcon } from '../../../shared/ui/icons/territory-icon.tsx';
import { Token } from '../../../shared/ui/token.tsx';
import { useSession } from '../../session/session-context.ts';
import './players-table.css';

export interface PlayersTableProps {
  readonly match: MatchView;
}

interface PlayerRowProps {
  readonly player: PlayerView;
  readonly isCurrent: boolean;
  readonly selfId: PlayerId | undefined;
}

function situationOf({ player, isCurrent, selfId }: PlayerRowProps): string {
  const { player: texts, computer, world } = messages.value;
  const { deserted, absent, playing, you } = texts.playersSheet;
  if (player.eliminated) return world.offMap;
  if (player.deserted) return deserted;
  if (!player.connected) return absent;
  if (isCurrent) return playing;
  if (player.isComputer) return computer.remark;
  return player.id === selfId ? you : '';
}

function PlayerRow(props: PlayerRowProps) {
  const { name, color, territories, armies, cards, eliminated, deserted, connected } = props.player;
  const { playersSheet } = messages.value.player;
  const isHighlighted = props.isCurrent && !eliminated;
  return (
    <div class={classNames('row', eliminated && 'out', isHighlighted && 'current')} style={armyStyle(color)}>
      <Token color={color} isFaded={eliminated || deserted || !connected} />
      <div>
        <strong>{name}</strong>
        <span>{sentenceCase(situationOf(props))}</span>
      </div>
      <b aria-label={playersSheet.territories}>{territories}</b>
      <b aria-label={playersSheet.armies}>{armies}</b>
      <b aria-label={playersSheet.cards}>{cards}</b>
    </div>
  );
}

export function PlayersTable({ match }: PlayersTableProps) {
  const { table } = useSession();
  const { players, currentPlayer, phase } = match;
  return (
    <div class="players-table">
      <div class="head" aria-hidden="true">
        <TerritoryIcon />
        <ArmyIcon />
        <CardIcon />
      </div>
      {players.map((player) => (
        <PlayerRow
          key={player.id}
          player={player}
          isCurrent={player.id === currentPlayer && phase !== 'finished'}
          selfId={table.self?.id}
        />
      ))}
    </div>
  );
}
