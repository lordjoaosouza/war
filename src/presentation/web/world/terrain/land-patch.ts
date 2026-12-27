import { Color } from 'three';
import { SCENE_UNITS_PER_MAP_UNIT, toMapX, toMapY } from '../scene-space.ts';
import type { TerritoryBlock } from './territory-block.ts';
import type { TerritoryStateTexture } from './territory-state-texture.ts';

const LOWEST_VISIBLE_BLOCK = 0.004;

export class LandPatch {
  private readonly slot: number;
  private readonly state: TerritoryStateTexture;
  private readonly carveBlock: () => TerritoryBlock;
  private block: TerritoryBlock | null = null;

  constructor(slot: number, state: TerritoryStateTexture, carveBlock: () => TerritoryBlock) {
    this.slot = slot;
    this.state = state;
    this.carveBlock = carveBlock;
  }

  repaint(paint: string | null): void {
    this.state.repaint(this.slot, paint ? new Color(paint).convertLinearToSRGB() : null);
  }

  spreadPaint(sceneX: number, sceneZ: number, radius: number): void {
    this.state.movePaintFront(this.slot, toMapX(sceneX), toMapY(sceneZ), radius / SCENE_UNITS_PER_MAP_UNIT);
  }

  setAppearance(highlight: number, dimming: number, flash: number): void {
    this.state.setAppearance(this.slot, highlight, dimming, flash);
  }

  raiseTo(height: number): void {
    this.state.setHeight(this.slot, height);
    if (height <= LOWEST_VISIBLE_BLOCK) {
      this.block?.hide();
      return;
    }
    this.block ??= this.carveBlock();
    this.block.raiseTo(height);
  }
}
