import { ServerConnection } from '../shared/network/server-connection.ts';
import { messages, onLanguageChange } from '../shared/i18n/i18n.ts';
import { rootFontSize } from '../shared/ui/root-font-size.ts';
import { loadWorldAssets } from '../world/loading/load-world-assets.ts';
import { loadMapFonts } from '../world/signs/map-font.ts';
import { WorldScene } from '../world/world-scene.ts';
import { SoundBoard } from './audio/sound-board.ts';
import { DiceTray } from './dice/dice-tray.ts';
import { Director } from './direction/director.ts';
import { setStage } from './direction/stage.ts';
import type { BoardView } from './view/board-view.ts';

const SCOREBOARD_HEIGHT_REM = 5.4;
const LONGEST_CONTEXT_LOSS_MS = 6000;

export interface BoardCanvases {
  readonly map: HTMLCanvasElement;
  readonly dice: HTMLCanvasElement;
}

export interface BoardSession {
  readonly view: BoardView;
  readonly connection: ServerConnection;
  readonly sounds: SoundBoard;
  dispose(): void;
}

const reload = (): void => location.reload();

function reloadWhenContextIsLost(canvas: HTMLCanvasElement): void {
  canvas.addEventListener('webglcontextrestored', reload);
  canvas.addEventListener('webglcontextlost', () => setTimeout(reload, LONGEST_CONTEXT_LOSS_MS));
}

function keepScoreboardClear(world: WorldScene): () => void {
  const cover = (): void => world.cover({ top: SCOREBOARD_HEIGHT_REM * rootFontSize(), right: 0, bottom: 0 });
  cover();
  window.addEventListener('resize', cover);
  return () => window.removeEventListener('resize', cover);
}

export async function openBoardSession(canvases: BoardCanvases): Promise<BoardSession> {
  const [assets] = await Promise.all([loadWorldAssets(false), loadMapFonts()]);
  const world = new WorldScene(canvases.map, assets, { labels: messages.value.world.mapLabels });
  const dice = new DiceTray(canvases.dice);
  const sounds = new SoundBoard();
  const stage = setStage({ world, dice, sounds });
  const director = new Director(stage);
  world.onFrame = (elapsedMs) => dice.advance(elapsedMs);
  reloadWhenContextIsLost(canvases.map);
  reloadWhenContextIsLost(canvases.dice);
  const stopCovering = keepScoreboardClear(world);
  const stopRelabeling = onLanguageChange((current) => world.relabel(current.world.mapLabels));
  const connection = new ServerConnection('board', (message, isResumption) => director.receive(message, isResumption));
  return {
    view: stage.view,
    connection,
    sounds,
    dispose() {
      connection.close();
      stopCovering();
      stopRelabeling();
      director.dispose();
    },
  };
}
