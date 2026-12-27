import { Animator } from './animation/animator.ts';
import type { ArmyActionParts } from './armies/army-action-parts.ts';
import { ArmyCasualties } from './armies/army-casualties.ts';
import { ArmyMovements } from './armies/army-movements.ts';
import { FlyingTokens } from './armies/flying-tokens.ts';
import { AttackArrows } from './arrows/attack-arrows.ts';
import { CameraRig } from './camera/camera-rig.ts';
import { FramingPlanner } from './camera/framing-planner.ts';
import { Confetti } from './effects/confetti.ts';
import type { WorldAssets } from './loading/load-world-assets.ts';
import type { MapLabels } from './map-labels.ts';
import { FrameLoop } from './rendering/frame-loop.ts';
import { WorldStage } from './rendering/world-stage.ts';
import type { HeightAt } from './scene-space.ts';
import { SeaSigns } from './signs/sea-signs.ts';
import type { SignVisibility } from './signs/sign.ts';
import { Terrain } from './terrain/terrain.ts';
import { TerritoryLifts } from './territories/territory-lifts.ts';
import { TerritoryPainter } from './territories/territory-painter.ts';
import { TerritoryPicker } from './territories/territory-picker.ts';
import { TerritoryPieces } from './territories/territory-pieces.ts';
import { TerritoryPoses } from './territories/territory-poses.ts';

export interface WorldSetting {
  readonly canvas: HTMLCanvasElement;
  readonly assets: WorldAssets;
  readonly labels: MapLabels;
  readonly lightweight: boolean;
}

interface Scenery {
  readonly animator: Animator;
  readonly loop: FrameLoop;
  readonly stage: WorldStage;
  readonly planner: FramingPlanner;
  readonly rig: CameraRig;
  readonly terrain: Terrain;
  readonly seaSigns: SeaSigns;
  readonly signVisibility: SignVisibility;
}

interface Territories {
  readonly pieces: TerritoryPieces;
  readonly poses: TerritoryPoses;
  readonly painter: TerritoryPainter;
  readonly lifts: TerritoryLifts;
  readonly picker: TerritoryPicker;
}

interface Action {
  readonly flyingTokens: FlyingTokens;
  readonly movements: ArmyMovements;
  readonly casualties: ArmyCasualties;
  readonly arrows: AttackArrows;
  readonly confetti: Confetti;
}

export type WorldParts = Scenery & Territories & Action;

function assembleScenery({ canvas, assets, labels, lightweight }: WorldSetting): Scenery {
  const animator = new Animator();
  const stage = new WorldStage(canvas, lightweight);
  const planner = new FramingPlanner(stage.viewport);
  const terrain = new Terrain(assets, lightweight);
  const signVisibility: SignVisibility = { value: 1 };
  const seaSigns = new SeaSigns(assets.territoryIndex, labels, signVisibility);
  stage.scene.add(terrain.group, seaSigns.group);
  return {
    animator,
    loop: new FrameLoop(lightweight),
    stage,
    planner,
    rig: new CameraRig(stage.camera, animator, planner.world()),
    terrain,
    seaSigns,
    signVisibility,
  };
}

function assembleTerritories(scenery: Scenery, labels: MapLabels, onChange: () => void): Territories {
  const { animator, stage, rig, terrain, signVisibility } = scenery;
  const { scene, camera, viewport } = stage;
  const pieces = new TerritoryPieces({ scene, terrain, animator, labels, signVisibility, onChange });
  const poses = new TerritoryPoses(pieces, onChange);
  return {
    pieces,
    poses,
    painter: new TerritoryPainter(animator, pieces, onChange),
    lifts: new TerritoryLifts(animator, pieces),
    picker: new TerritoryPicker({ camera, viewport, rig, terrain, pieces, poses }),
  };
}

function assembleAction(scenery: Scenery, { pieces, poses }: Territories, onChange: () => void): Action {
  const { animator, stage, rig, terrain } = scenery;
  const { scene } = stage;
  const heightAt: HeightAt = (x, z) => terrain.heightAt(x, z);
  const flyingTokens = new FlyingTokens(scene, heightAt);
  const parts: ArmyActionParts = { animator, pieces, poses, flyingTokens };
  return {
    flyingTokens,
    movements: new ArmyMovements(parts),
    casualties: new ArmyCasualties(parts),
    arrows: new AttackArrows({ scene, animator, rig, pieces, poses, heightAt, onChange }),
    confetti: new Confetti(scene, heightAt),
  };
}

export function assembleWorld(setting: WorldSetting): WorldParts {
  const scenery = assembleScenery(setting);
  const wake = (): void => scenery.loop.wake();
  scenery.animator.onStart = wake;
  const territories = assembleTerritories(scenery, setting.labels, wake);
  const action = assembleAction(scenery, territories, wake);
  return { ...scenery, ...territories, ...action };
}
