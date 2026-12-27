import { Color, Group, Mesh, MeshBasicMaterial } from 'three';
import type { ArmyColor } from '#domain/army/army-color.ts';
import type { Animator } from '../animation/animator.ts';
import { easeIn } from '../animation/easing.ts';
import { DRAW_ORDER } from '../rendering/draw-order.ts';
import { createGroundShadow } from './ground-shadow.ts';
import { tokenFace } from './token-face.ts';
import {
  TOKEN_FACE_GEOMETRY,
  TOKEN_GEOMETRY,
  TOKEN_RADIUS,
  TOKEN_THICKNESS,
  stackGeometry,
  tokenPlace,
  visibleTokens,
} from './token-geometry.ts';
import { tokenMaterial } from './token-material.ts';

const FACE_SINK = 0.012;
const LIT_FACE = new Color('#ffffff');
const DIMMED_FACE = new Color('#7F9DAE');
const DIMMED_ENAMEL_THRESHOLD = 0.25;

const SHADOW_OPACITY = 0.62;
const SHADOW_HEIGHT = 0.02;
const SHADOW_DIAMETER = TOKEN_RADIUS * 2.55;
const SHADOW_OFFSET = 0.1;
const SHADOW_SHIFT = { x: 0.3, z: 0.26 };
const SHADOW_STRETCH = { x: 0.55, z: 0.45 };

const LANDING_HEIGHT = 3.4;
const LANDING_MS = 260;

export class ArmyStack {
  readonly group = new Group();
  private readonly animator: Animator;
  private readonly onChange: () => void;
  private readonly body = new Mesh(stackGeometry(1), tokenMaterial(null));
  private readonly face = new Mesh(
    TOKEN_FACE_GEOMETRY,
    new MeshBasicMaterial({ map: tokenFace(1), transparent: true, toneMapped: false }),
  );
  private readonly shadow = createGroundShadow();
  private owner: ArmyColor | null = null;
  private count = 0;
  private dimming = 0;
  private fallingToken: Mesh | null = null;

  constructor(animator: Animator, onChange: () => void) {
    this.animator = animator;
    this.onChange = onChange;
    this.body.renderOrder = DRAW_ORDER.stackBodies;
    this.face.renderOrder = DRAW_ORDER.stackNumbers;
    this.shadow.material.opacity = SHADOW_OPACITY;
    this.show(false);
    this.group.add(this.shadow, this.body, this.face);
  }

  get armies(): number {
    return this.count;
  }

  get scale(): number {
    return this.group.scale.x;
  }

  get height(): number {
    return visibleTokens(this.count) * TOKEN_THICKNESS * this.scale;
  }

  scaleTo(scale: number): void {
    this.group.scale.setScalar(scale);
  }

  repaint(owner: ArmyColor | null): void {
    this.owner = owner;
    this.refreshEnamel();
  }

  dim(dimming: number): void {
    this.dimming = dimming;
    this.refreshEnamel();
    this.face.material.color.copy(LIT_FACE).lerp(DIMMED_FACE, dimming);
  }

  bringNumberForward(isInPlay: boolean): void {
    this.face.renderOrder = isInPlay ? DRAW_ORDER.stackNumbersInPlay : DRAW_ORDER.stackNumbers;
  }

  setArmies(count: number): void {
    this.count = count;
    this.onChange();
    this.discardFallingToken();
    this.show(count > 0);
    if (count <= 0) return;
    const tokens = visibleTokens(count);
    this.body.geometry = stackGeometry(tokens);
    this.face.material.map = tokenFace(count);
    this.face.position.copy(tokenPlace(tokens - 1));
    this.face.position.y += TOKEN_THICKNESS - FACE_SINK;
    this.castShadow(tokens * TOKEN_THICKNESS);
  }

  async land(count: number, durationMs = LANDING_MS): Promise<void> {
    this.setArmies(count);
    const level = visibleTokens(count) - 1;
    const restingFaceHeight = this.face.position.y;
    const token = this.detachTopToken(level);
    const fall = (progress: number): void => {
      const wasReplaced = this.fallingToken !== token;
      if (wasReplaced) return;
      const height = LANDING_HEIGHT * (1 - progress);
      token.position.y = level * TOKEN_THICKNESS + height;
      this.face.position.y = restingFaceHeight + height;
    };
    await this.animator.animate(durationMs, fall, easeIn);
    if (this.fallingToken === token) this.setArmies(count);
  }

  private show(isVisible: boolean): void {
    for (const part of [this.shadow, this.body, this.face]) part.visible = isVisible;
  }

  private refreshEnamel(): void {
    this.body.material = tokenMaterial(this.owner, this.dimming > DIMMED_ENAMEL_THRESHOLD);
  }

  private castShadow(height: number): void {
    const { position, scale } = this.shadow;
    position.set(height * SHADOW_SHIFT.x + SHADOW_OFFSET, SHADOW_HEIGHT, height * SHADOW_SHIFT.z + SHADOW_OFFSET);
    scale.set(SHADOW_DIAMETER + height * SHADOW_STRETCH.x, 1, SHADOW_DIAMETER + height * SHADOW_STRETCH.z);
  }

  private detachTopToken(level: number): Mesh {
    const token = new Mesh(TOKEN_GEOMETRY, tokenMaterial(this.owner));
    token.renderOrder = DRAW_ORDER.stackBodies;
    token.position.copy(tokenPlace(level));
    this.fallingToken = token;
    this.group.add(token);
    this.body.visible = level > 0;
    if (level > 0) this.body.geometry = stackGeometry(level);
    return token;
  }

  private discardFallingToken(): void {
    if (this.fallingToken) this.group.remove(this.fallingToken);
    this.fallingToken = null;
  }
}
