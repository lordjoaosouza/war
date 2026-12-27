import { Color, DoubleSide, Group, Mesh, ShaderMaterial, type BufferGeometry, type IUniform } from 'three';
import { DRAW_ORDER } from '../rendering/draw-order.ts';
import type { HeightAt } from '../scene-space.ts';
import { createRibbonFace, createRibbonShadow, createRibbonSide } from './ribbon-geometry.ts';
import { planRibbonPath } from './ribbon-path.ts';
import type { RibbonRoute } from './ribbon-shape.ts';
import {
  RIBBON_FACE_FRAGMENT,
  RIBBON_SHADOW_FRAGMENT,
  RIBBON_SIDE_FRAGMENT,
  RIBBON_VERTEX,
} from './shaders/ribbon.glsl.ts';

export interface RibbonColors {
  readonly paint: string;
  readonly edge: string;
}

const BEYOND_THE_TIP = 1.001;
const DRAWN_OVER_EVERY_STACK = { depthTest: false, depthWrite: false };

type RibbonUniforms = Record<'uPaint' | 'uEdge' | 'uTime' | 'uOpacity' | 'uRevealed', IUniform>;

const toDisplayColor = (color: string): Color => new Color(color).convertLinearToSRGB();

export class Ribbon {
  readonly group = new Group();
  private readonly uniforms: RibbonUniforms;
  private readonly length: number;
  private readonly layers: readonly Mesh<BufferGeometry, ShaderMaterial>[];

  constructor(route: RibbonRoute, { paint, edge }: RibbonColors, heightAt: HeightAt) {
    const path = planRibbonPath(route);
    this.length = path.length;
    this.uniforms = {
      uPaint: { value: toDisplayColor(paint) },
      uEdge: { value: toDisplayColor(edge) },
      uTime: { value: 0 },
      uOpacity: { value: 1 },
      uRevealed: { value: 0 },
    };
    const side = createRibbonSide(path, route.lookDirection, route.stackScale);
    this.layers = [
      this.createLayer(createRibbonShadow(path, heightAt), RIBBON_SHADOW_FRAGMENT, DRAW_ORDER.groundShadows),
      this.createLayer(side, RIBBON_SIDE_FRAGMENT, DRAW_ORDER.arrowSides),
      this.createLayer(createRibbonFace(path), RIBBON_FACE_FRAGMENT, DRAW_ORDER.arrowFaces),
    ];
    this.group.add(...this.layers);
  }

  reveal(share: number): void {
    this.uniforms.uRevealed.value = share * this.length * BEYOND_THE_TIP;
  }

  fadeTo(opacity: number): void {
    this.uniforms.uOpacity.value = opacity;
  }

  flow(seconds: number): void {
    this.uniforms.uTime.value = seconds;
  }

  dispose(): void {
    for (const { geometry, material } of this.layers) {
      geometry.dispose();
      material.dispose();
    }
  }

  private createLayer(
    geometry: BufferGeometry,
    fragmentShader: string,
    drawOrder: number,
  ): Mesh<BufferGeometry, ShaderMaterial> {
    const material = new ShaderMaterial({
      uniforms: this.uniforms,
      vertexShader: RIBBON_VERTEX,
      fragmentShader,
      transparent: true,
      side: DoubleSide,
      toneMapped: false,
      ...DRAWN_OVER_EVERY_STACK,
    });
    const layer = new Mesh(geometry, material);
    layer.renderOrder = drawOrder;
    layer.frustumCulled = false;
    return layer;
  }
}
