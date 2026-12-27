import { Body, type ContactEquation } from 'cannon-es';
import { Quaternion, Vector3 } from 'three';
import { DIE_SIDE, FACES_IN_GEOMETRY_ORDER, normalOfValue } from '../../world/dice/die-geometry.ts';
import type { DieRequest } from './die-request.ts';
import { PhysicsTable } from './physics-table.ts';
import { throwDie } from './throw-die.ts';
import { DieTrack, type TableHit, type ThrowRecording } from './throw-recording.ts';
import type { TrayWalls } from './tray-camera.ts';

const STEP_SECONDS = 1 / 120;
const MOST_REHEARSALS = 24;
const MOST_FRAMES = 300;
const FEWEST_FRAMES = 60;
const FAINTEST_HIT = 1.6;
const FLAT_ALIGNMENT = 0.995;
const HIGHEST_REST = DIE_SIDE * 0.62;

const UP = new Vector3(0, 1, 0);

interface Rehearsal {
  readonly recording: ThrowRecording;
  readonly everyDieIsFlat: boolean;
}

interface UpwardFace {
  readonly normal: Vector3;
  readonly alignment: number;
}

function throwDice(table: PhysicsTable, dice: readonly DieRequest[], walls: TrayWalls): readonly Body[] {
  const thrownFrom = { [-1]: 0, [1]: 0 };
  return dice.map((die) => {
    const body = throwDie(die, thrownFrom[die.side], walls, table.dieMaterial);
    thrownFrom[die.side]++;
    table.world.addBody(body);
    return body;
  });
}

function onTableHit(bodies: readonly Body[], listener: (strength: number) => void): void {
  for (const body of bodies)
    body.addEventListener('collide', ({ contact }: { contact: ContactEquation }) => {
      const strength = Math.abs(contact.getImpactVelocityAlongNormal());
      if (strength > FAINTEST_HIT) listener(strength);
    });
}

function upwardFace({ quaternion: { x, y, z, w } }: Body): UpwardFace {
  const upInDieSpace = UP.clone().applyQuaternion(new Quaternion(x, y, z, w).invert());
  const faces = FACES_IN_GEOMETRY_ORDER.map(({ normal }) => ({ normal, alignment: normal.dot(upInDieSpace) }));
  return faces.reduce((highest, face) => (face.alignment > highest.alignment ? face : highest));
}

const isAsleep = ({ sleepState }: Body): boolean => sleepState === Body.SLEEPING;

const isFlat = (body: Body): boolean =>
  upwardFace(body).alignment >= FLAT_ALIGNMENT && body.position.y <= HIGHEST_REST;

const turnValueUp = (value: number, body: Body): Quaternion =>
  new Quaternion().setFromUnitVectors(normalOfValue(value), upwardFace(body).normal);

function rehearseOnce(dice: readonly DieRequest[], walls: TrayWalls): Rehearsal {
  const table = new PhysicsTable(walls);
  const bodies = throwDice(table, dice, walls);
  const tracks = dice.map(() => new DieTrack(MOST_FRAMES + 1));
  const hits: TableHit[] = [];
  let frame = 0;
  onTableHit(bodies, (strength) => hits.push({ frame, strength }));
  while (frame < MOST_FRAMES) {
    bodies.forEach((body, die) => tracks[die].record(frame, body));
    if (frame > FEWEST_FRAMES && bodies.every(isAsleep)) break;
    table.world.step(STEP_SECONDS);
    frame++;
  }
  const corrections = bodies.map((body, die) => turnValueUp(dice[die].value, body));
  return {
    recording: { tracks, corrections, hits, frames: Math.min(frame, MOST_FRAMES - 1) },
    everyDieIsFlat: frame < MOST_FRAMES && bodies.every(isFlat),
  };
}

export function rehearseThrow(dice: readonly DieRequest[], walls: TrayWalls): ThrowRecording {
  let rehearsal = rehearseOnce(dice, walls);
  for (let retry = 1; retry < MOST_REHEARSALS && !rehearsal.everyDieIsFlat; retry++)
    rehearsal = rehearseOnce(dice, walls);
  return rehearsal.recording;
}
