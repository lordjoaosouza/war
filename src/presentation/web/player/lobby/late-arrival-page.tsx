import type { MatchView, PlayerView } from '#application/contracts/match-view.ts';
import { messages } from '../../shared/i18n/i18n.ts';
import { sentenceCase } from '../../shared/i18n/sentence-case.ts';
import { Token } from '../../shared/ui/token.tsx';
import { MenuBar } from '../controls/menu-bar.tsx';
import { FormNotice } from '../notices/form-notice.tsx';
import { useSession } from '../session/session-context.ts';
import './late-arrival-page.css';
import { Page } from './page.tsx';
import './people-list.css';

export interface LateArrivalPageProps {
  readonly match: MatchView;
}

function ReclaimSeats({ players }: { readonly players: readonly PlayerView[] }) {
  const { connection } = useSession();
  const { lateArrival } = messages.value;
  return (
    <section class="glass block">
      <h2>{lateArrival.isItYou}</h2>
      <div class="reclaim">
        {players.map(({ id, name, color }) => (
          <button
            key={id}
            type="button"
            class="button"
            onClick={() => connection.send({ type: 'reclaimSeat', player: id })}
          >
            <Token color={color} />
            {lateArrival.returnAs(name)}
          </button>
        ))}
      </div>
      <FormNotice />
      <p class="small-print">{lateArrival.everyoneIsTold}</p>
    </section>
  );
}

function PlayersAtTheTable({ players }: { readonly players: readonly PlayerView[] }) {
  const { lateArrival, world } = messages.value;
  return (
    <section class="glass block">
      <h2>{lateArrival.atTheTable}</h2>
      <ol class="people">
        {players.map(({ id, name, color, eliminated, territories }) => (
          <li key={id}>
            <Token color={color} isFaded={eliminated} />
            <strong>{name}</strong>
            <span>{eliminated ? sentenceCase(world.offMap) : world.territories(territories)}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function LateArrivalPage({ match }: LateArrivalPageProps) {
  const { round, players } = match;
  const dropped = players.filter(({ connected, deserted, eliminated }) => !connected && !deserted && !eliminated);
  return (
    <Page lead={messages.value.lateArrival.matchRunning(round)}>
      {dropped.length > 0 && <ReclaimSeats players={dropped} />}
      <PlayersAtTheTable players={players} />
      <MenuBar class="glass" />
    </Page>
  );
}
