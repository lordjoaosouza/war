import { Vector3 } from 'three';
import { easeOut } from '../../world/animation/easing.ts';
import { RESTING_HEIGHT, type TrayDie } from './tray-die.ts';

export type DieMove = (progress: number) => void;

export type TrayPlace = readonly [x: number, z: number];

const LOWEST_HOP = 0.5;
const HOP_VARIATION = 0.55;
const DIFFERENT_HOPS = 3;

const LUNGE = { pace: 1.6, reach: 0.75, height: 0.9 };
const FALL = { startsAt: 0.28, push: 0.55 };

export function hopTo(die: TrayDie, [x, z]: TrayPlace, order: number): DieMove {
  const { position, quaternion } = die.mesh;
  const from = position.clone();
  const to = new Vector3(x, RESTING_HEIGHT, z);
  const fromTurn = quaternion.clone();
  const toTurn = die.nearestStraightTurn();
  const hopHeight = LOWEST_HOP + (order % DIFFERENT_HOPS) * HOP_VARIATION;
  return (progress) => {
    position.lerpVectors(from, to, progress);
    position.y += Math.sin(progress * Math.PI) * hopHeight;
    quaternion.copy(fromTurn).slerp(toTurn, progress);
  };
}

export function strikeDown(winner: TrayDie, loser: TrayDie): DieMove {
  const { position: winnerPosition } = winner.mesh;
  const { position: loserPosition } = loser.mesh;
  const winnerX = winnerPosition.x;
  const loserX = loserPosition.x;
  const direction = Math.sign(loserX - winnerX) || 1;
  loser.prepareToFade();
  return (progress) => {
    const lunge = Math.sin(Math.min(1, progress * LUNGE.pace) * Math.PI);
    const fall = easeOut(Math.max(0, (progress - FALL.startsAt) / (1 - FALL.startsAt)));
    winnerPosition.x = winnerX + direction * lunge * LUNGE.reach;
    winnerPosition.y = RESTING_HEIGHT + lunge * LUNGE.height;
    loserPosition.x = loserX + direction * fall * FALL.push;
    loser.fade(fall);
  };
}

export function fadeAway(dice: readonly TrayDie[]): DieMove {
  for (const die of dice) die.prepareToFade();
  return (progress) => {
    for (const die of dice) die.fade(progress);
  };
}
