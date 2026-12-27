import { Mesh, type Material, type Scene, type Vector3 } from 'three';
import { SHADOW_SHIFT_PER_HEIGHT } from '../rendering/cast-shadow.ts';
import { DRAW_ORDER } from '../rendering/draw-order.ts';
import type { HeightAt } from '../scene-space.ts';
import { createGroundShadow, type GroundShadow } from './ground-shadow.ts';
import { TOKEN_GEOMETRY, TOKEN_RADIUS } from './token-geometry.ts';

const SHADOW_DIAMETER = TOKEN_RADIUS * 2.5;
const SHADOW_OPACITY = 0.55;
const SHADOW_HEIGHT = 0.03;
const SHADOW_GROWTH_PER_HEIGHT = 0.05;
const SHADOW_FADE_PER_HEIGHT = 0.16;

export class FlyingToken extends Mesh<typeof TOKEN_GEOMETRY, Material> {
  readonly shadow: GroundShadow = createGroundShadow();

  constructor(position: Vector3, material: Material, scale: number) {
    super(TOKEN_GEOMETRY, material);
    this.renderOrder = DRAW_ORDER.flyingTokens;
    this.position.copy(position);
    this.scale.setScalar(scale);
  }
}

export class FlyingTokens {
  private readonly scene: Scene;
  private readonly heightAt: HeightAt;
  private readonly tokens = new Set<FlyingToken>();

  constructor(scene: Scene, heightAt: HeightAt) {
    this.scene = scene;
    this.heightAt = heightAt;
  }

  launch(position: Vector3, material: Material, scale: number): FlyingToken {
    const token = new FlyingToken(position, material, scale);
    this.scene.add(token, token.shadow);
    this.tokens.add(token);
    return token;
  }

  remove(token: FlyingToken): void {
    this.scene.remove(token, token.shadow);
    token.shadow.material.dispose();
    this.tokens.delete(token);
  }

  castShadows(): void {
    for (const token of this.tokens) this.castShadow(token);
  }

  private castShadow({ position, scale, material, shadow }: FlyingToken): void {
    const height = Math.max(0, position.y - this.heightAt(position.x, position.z));
    const x = position.x + height * SHADOW_SHIFT_PER_HEIGHT.x;
    const z = position.z + height * SHADOW_SHIFT_PER_HEIGHT.z;
    shadow.position.set(x, this.heightAt(x, z) + SHADOW_HEIGHT, z);
    shadow.scale.setScalar(SHADOW_DIAMETER * scale.x * (1 + height * SHADOW_GROWTH_PER_HEIGHT));
    shadow.material.opacity = (SHADOW_OPACITY * material.opacity) / (1 + height * SHADOW_FADE_PER_HEIGHT);
  }
}
