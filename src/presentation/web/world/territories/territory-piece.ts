import { Group, MathUtils } from 'three';
import type { ArmyColor } from '#domain/army/army-color.ts';
import type { TerritoryId } from '#domain/board/territories.ts';
import { ARMY_PALETTE } from '../../shared/theme/army-palette.ts';
import type { ArmyStack } from '../armies/army-stack.ts';
import type { LandPatch } from '../terrain/land-patch.ts';
import type { TerritoryName } from './territory-name.ts';

const FULLY_LIT_ELEVATION = 1.15;

export interface TerritoryPieceParts {
  readonly id: TerritoryId;
  readonly land: LandPatch;
  readonly stack: ArmyStack;
  readonly name: TerritoryName;
}

export class TerritoryPiece {
  readonly id: TerritoryId;
  readonly group = new Group();
  readonly land: LandPatch;
  readonly stack: ArmyStack;
  readonly name: TerritoryName;
  private currentOwner: ArmyColor | null = null;
  private currentDimming = 0;
  private flash = 0;

  constructor({ id, land, stack, name }: TerritoryPieceParts) {
    this.id = id;
    this.land = land;
    this.stack = stack;
    this.name = name;
    this.group.name = id;
  }

  get owner(): ArmyColor | null {
    return this.currentOwner;
  }

  get elevation(): number {
    return this.group.position.y;
  }

  get dimming(): number {
    return this.currentDimming;
  }

  changeOwner(owner: ArmyColor | null): void {
    this.currentOwner = owner;
    this.land.repaint(owner && ARMY_PALETTE[owner].paint);
    this.stack.repaint(owner);
  }

  elevateTo(elevation: number): void {
    this.group.position.y = elevation;
    this.refreshLand();
  }

  flashWith(strength: number): void {
    this.flash = strength;
    this.refreshLand();
  }

  pose(elevation: number, dimming: number): void {
    this.group.position.y = elevation;
    this.currentDimming = dimming;
    this.stack.dim(dimming);
    this.name.dim(dimming);
    this.refreshLand();
  }

  private refreshLand(): void {
    const highlight = MathUtils.clamp(this.elevation / FULLY_LIT_ELEVATION, 0, 1);
    this.land.raiseTo(this.elevation);
    this.land.setAppearance(highlight, this.dimming, this.flash);
  }
}
