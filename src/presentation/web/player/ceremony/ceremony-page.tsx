import type { CeremonyStanding } from '#application/contracts/ceremony-view.ts';
import type { CeremonyRoomView } from '#application/contracts/room-view.ts';
import type { VictoryReason } from '#domain/match/match.ts';
import type { Award } from '#domain/match/results/awards.ts';
import { objectiveTitle } from '../../../i18n/messages/objective-phrases.ts';
import { describeObjective } from '../../shared/i18n/describe-objective.ts';
import { messages } from '../../shared/i18n/i18n.ts';
import { Announcement } from '../announcement/announcement.tsx';
import '../lobby/page.css';
import { useSession } from '../session/session-context.ts';
import './ceremony-page.css';
import { FinalStandings } from './final-standings.tsx';
import { NextMatch } from './next-match.tsx';

export interface CeremonyPageProps {
  readonly room: CeremonyRoomView;
}

interface VictoryProps {
  readonly winner: CeremonyStanding;
  readonly reason: VictoryReason;
}

function Victory({ winner: { player }, reason }: VictoryProps) {
  const { table } = useSession();
  const { ceremony } = messages.value;
  const winner = table.describe(player);
  return (
    <Announcement
      color={table.playerOf(player).color}
      lines={[
        { text: winner.isReader ? ceremony.you : winner.name, sizeRem: 6 },
        { text: ceremony.victory(winner, reason), sizeRem: 3 },
      ]}
    />
  );
}

function WinningObjective({ winner: { player, objective }, reason }: VictoryProps) {
  const { table } = useSession();
  const { ceremony, objectives } = messages.value;
  return (
    <p class="paper order">
      <strong>
        {ceremony.objectiveIntroduction(reason)}
        {objectiveTitle(objectives, objective.id)}.
      </strong>{' '}
      {describeObjective(objective.id, player, table.match!.players)}
    </p>
  );
}

function Awards({ awards }: { readonly awards: readonly Award[] }) {
  const { table } = useSession();
  const texts = messages.value.ceremony.awards;
  return (
    <ul class="glass block awards">
      {awards.map((award) => (
        <li key={award.kind}>
          <strong>{texts.title(award.kind)}</strong>
          <span>
            {table.nameOf(award.player)}, {texts.detail(award)}
          </span>
        </li>
      ))}
    </ul>
  );
}

export function CeremonyPage({ room }: CeremonyPageProps) {
  const { snapshot } = useSession();
  const { ceremony: texts } = messages.value;
  const { ceremony, seats } = room;
  const { standings, awards, reason, endsAt } = ceremony;
  const [winner] = standings;
  const place = standings.findIndex(({ player }) => player === snapshot.value!.self.player) + 1;
  return (
    <main class="page finish">
      <Victory winner={winner} reason={reason} />
      <WinningObjective winner={winner} reason={reason} />
      {place > 1 && <p class="lead">{texts.yourPlace(place)}</p>}
      <NextMatch seats={seats} startsAt={endsAt} />
      <section class="glass block">
        <h2>{texts.howItEnded}</h2>
        <FinalStandings standings={standings} />
      </section>
      {awards.length > 0 && <Awards awards={awards} />}
    </main>
  );
}
