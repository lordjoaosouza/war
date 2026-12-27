import { useEffect, useRef } from 'preact/hooks';
import { messages } from '../shared/i18n/i18n.ts';
import { classNames } from '../shared/ui/class-names.ts';
import { useAsyncResource } from '../shared/ui/use-async-resource.ts';
import './board-screen.css';
import { openBoardSession } from './board-session.ts';
import { BoardPanels } from './panels/board-panels.tsx';
import type { BoardView } from './view/board-view.ts';

const ROOT_CLASS = 'board-screen';

function trayPosition(view: BoardView | undefined): string {
  if (view?.rollOff.value) return 'in-roll-off';
  return view?.duel.value ? 'in-duel' : 'stowed';
}

export function BoardScreen() {
  const map = useRef<HTMLCanvasElement>(null);
  const dice = useRef<HTMLCanvasElement>(null);
  const { resource: session, hasFailed } = useAsyncResource(() =>
    openBoardSession({ map: map.current!, dice: dice.current! }),
  );
  const { board } = messages.value;

  useEffect(() => {
    document.documentElement.classList.add(ROOT_CLASS);
    return () => document.documentElement.classList.remove(ROOT_CLASS);
  }, []);
  useEffect(() => {
    document.title = board.documentTitle;
  }, [board]);

  return (
    <main class="board">
      <canvas ref={map} class="map" />
      <div class={classNames('dice-tray', trayPosition(session?.view))}>
        <canvas ref={dice} />
      </div>
      {hasFailed && <p class="glass center-notice">{board.unsupported}</p>}
      {session && <BoardPanels {...session} />}
    </main>
  );
}
