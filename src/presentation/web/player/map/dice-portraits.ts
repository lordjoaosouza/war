import {
  AmbientLight,
  DirectionalLight,
  Mesh,
  OrthographicCamera,
  Quaternion,
  Scene,
  Vector3,
  type BufferGeometry,
} from 'three';
import { ARMY_COLORS } from '#domain/army/army-color.ts';
import { createDieGeometry, normalOfValue } from '../../world/dice/die-geometry.ts';
import { createBlankDieMaterial, dieMaterials } from '../../world/dice/die-materials.ts';
import { createDrawingSurface } from '../../world/rendering/drawing-surface.ts';
import type { WorldScene } from '../../world/world-scene.ts';

const BLANK_COLUMN = 6;
const FIRST_SPIN_COLUMN = 7;
const SPIN_POSES = 12;
const COLUMNS = FIRST_SPIN_COLUMN + SPIN_POSES;

const CELL_PX = 144;
const CELL_SIDE = 2.6;
const ROW_WIDTH = COLUMNS * CELL_SIDE;

const CAMERA_TILT = 1.2;
const CAMERA_DISTANCE = 30;

const UP = new Vector3(0, 1, 0);
const SPIN_AXIS = new Vector3(0.8, 0.3, 0.52).normalize();
const RESTING_TURN = 0.24;
const RESTING_TURN_VARIATION = 0.08;

function turnOf(column: number): Quaternion {
  const turn = new Quaternion();
  if (column >= FIRST_SPIN_COLUMN)
    return turn.setFromAxisAngle(SPIN_AXIS, ((column - FIRST_SPIN_COLUMN) / SPIN_POSES) * Math.PI * 2);
  turn.setFromAxisAngle(UP, RESTING_TURN + ((column % 3) - 1) * RESTING_TURN_VARIATION);
  if (column === BLANK_COLUMN) return turn;
  return turn.multiply(new Quaternion().setFromUnitVectors(normalOfValue(column + 1), UP));
}

function createDie(column: number, geometry: BufferGeometry): Mesh {
  const die = new Mesh(geometry);
  die.position.x = (column - (COLUMNS - 1) / 2) * CELL_SIDE;
  die.quaternion.copy(turnOf(column));
  return die;
}

function createStudio(dice: readonly Mesh[]): Scene {
  const sun = new DirectionalLight('#FFF3DF', 2.4);
  sun.position.set(-7, 18, -7);
  return new Scene().add(new AmbientLight('#ffffff', 0.35), sun, ...dice);
}

function createCamera(): OrthographicCamera {
  const camera = new OrthographicCamera(-ROW_WIDTH / 2, ROW_WIDTH / 2, CELL_SIDE / 2, -CELL_SIDE / 2, 1, 60);
  camera.position.set(0, Math.sin(CAMERA_TILT) * CAMERA_DISTANCE, Math.cos(CAMERA_TILT) * CAMERA_DISTANCE);
  camera.lookAt(0, 0, 0);
  return camera;
}

async function toCssImage(sheet: HTMLCanvasElement): Promise<string> {
  const image = await new Promise<Blob | null>((resolve) => sheet.toBlob(resolve));
  if (!image) throw new Error('The browser could not encode the dice portraits');
  return `url(${URL.createObjectURL(image)})`;
}

export async function photographDice(scene: WorldScene): Promise<string> {
  const geometry = createDieGeometry();
  const dice = Array.from({ length: COLUMNS }, (_, column) => createDie(column, geometry));
  const studio = createStudio(dice);
  const camera = createCamera();
  const { canvas: sheet, context } = createDrawingSurface(COLUMNS * CELL_PX, ARMY_COLORS.length * CELL_PX);
  ARMY_COLORS.forEach((color, row) => {
    const blank = createBlankDieMaterial(color);
    dice.forEach((die, column) => {
      die.material = column === BLANK_COLUMN ? blank : dieMaterials(color);
    });
    context.drawImage(scene.portrait(studio, camera, sheet.width, CELL_PX), 0, row * CELL_PX);
    blank.dispose();
  });
  geometry.dispose();
  return toCssImage(sheet);
}
