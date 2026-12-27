import { COMPUTER_LEVELS } from '#application/computer/computer-level.ts';
import type { LobbyRoomView } from '#application/contracts/room-view.ts';
import { MAXIMUM_PLAYERS } from '#domain/match/match-limits.ts';
import { messages } from '../../shared/i18n/i18n.ts';
import { computersIn } from '../../shared/room/seats.ts';
import { Counter } from '../controls/counter.tsx';
import { SegmentedChoice } from '../controls/segmented-choice.tsx';
import { useSession } from '../session/session-context.ts';
import './computer-opponents.css';

export interface ComputerOpponentsProps {
  readonly room: LobbyRoomView;
}

export function ComputerOpponents({ room: { seats, computerLevel } }: ComputerOpponentsProps) {
  const { connection } = useSession();
  const { computer } = messages.value;
  const computers = computersIn(seats).length;
  return (
    <section class="glass block computer-opponents">
      <header>
        <h2>{computer.title}</h2>
        <Counter
          label={computer.inTheMatch}
          value={computers}
          decrease={{
            label: computer.removeOne,
            isDisabled: computers === 0,
            onPress: () => connection.send({ type: 'removeComputer' }),
          }}
          increase={{
            label: computer.addOne,
            isDisabled: seats.length >= MAXIMUM_PLAYERS,
            onPress: () => connection.send({ type: 'addComputer' }),
          }}
        />
      </header>
      <SegmentedChoice
        label={computer.level}
        segments={COMPUTER_LEVELS.map((level) => ({ value: level, label: computer.levelName(level) }))}
        selected={computerLevel}
        onChoose={(level) => connection.send({ type: 'changeLevel', level })}
      />
      <p class="small-print">{computer.describeLevel(computerLevel)}</p>
    </section>
  );
}
