import type { BoardView } from '../view/board-view.ts';
import { DuelPanel } from './duel/duel-panel.tsx';
import { NarrationLine } from './narration/narration-line.tsx';
import { RollOffPanel } from './roll-off/roll-off-panel.tsx';
import { Scoreboard } from './scoreboard/scoreboard.tsx';
import { TradePanel } from './trade/trade-panel.tsx';

export interface MatchPanelsProps {
  readonly view: BoardView;
}

export function MatchPanels({ view }: MatchPanelsProps) {
  return (
    <>
      {!view.rollOff.value && <Scoreboard view={view} />}
      <RollOffPanel view={view} />
      <DuelPanel view={view} />
      <TradePanel view={view} />
      <NarrationLine view={view} />
    </>
  );
}
