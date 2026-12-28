import type { WorldScene } from '../../world/world-scene.ts';
import type { SoundBoard } from '../audio/sound-board.ts';
import type { DiceTray } from '../dice/dice-tray.ts';
import { BoardView } from '../view/board-view.ts';
import { Announcer } from './announcer.ts';
import { BackgroundTasks } from './background-tasks.ts';
import { Battlefield } from './battlefield.ts';
import { CameraOperator } from './camera-operator.ts';
import { Celebration } from './celebration.ts';
import { LiveBoard } from './live-board.ts';

export interface Equipment {
  readonly world: WorldScene;
  readonly dice: DiceTray;
  readonly sounds: SoundBoard;
}

export interface Stage extends Equipment {
  readonly view: BoardView;
  readonly board: LiveBoard;
  readonly camera: CameraOperator;
  readonly announcer: Announcer;
  readonly battlefield: Battlefield;
  readonly celebration: Celebration;
  readonly movements: BackgroundTasks;
  readonly landings: BackgroundTasks;
  wait(durationMs: number): Promise<void>;
}

export function setStage({ world, dice, sounds }: Equipment): Stage {
  const view = new BoardView();
  const board = new LiveBoard(view);
  const movements = new BackgroundTasks();
  const camera = new CameraOperator({ world, sounds, movements });
  return {
    world,
    dice,
    sounds,
    view,
    board,
    camera,
    movements,
    landings: new BackgroundTasks(),
    announcer: new Announcer({ view, board, sounds, animator: world.animator }),
    battlefield: new Battlefield({ view, world, camera, movements }),
    celebration: new Celebration(world, sounds.music),
    wait: (durationMs) => world.animator.wait(durationMs),
  };
}
