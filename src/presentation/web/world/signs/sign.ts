import { Color, Mesh, PlaneGeometry, ShaderMaterial, type IUniform, type Texture } from 'three';
import { SCENE_UNITS_PER_MAP_UNIT } from '../scene-space.ts';
import { SIGN_FRAGMENT, SIGN_VERTEX } from './shaders/sign.glsl.ts';
import { writeLettering, type Lettering, type SignLine } from './sign-texture.ts';

export type SignVisibility = IUniform<number>;

export interface SignStyle {
  readonly letterSize: number;
  readonly letterColor: string;
  readonly haloColor: string;
  readonly opacity: number;
  readonly drawOrder: number;
}

function createSignMaterial(texture: Texture, style: SignStyle, visibility: SignVisibility): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: {
      uLettering: { value: texture },
      uLetterColor: { value: new Color(style.letterColor).convertLinearToSRGB() },
      uHaloColor: { value: new Color(style.haloColor).convertLinearToSRGB() },
      uOpacity: { value: style.opacity },
      uVisibility: visibility,
    },
    vertexShader: SIGN_VERTEX,
    fragmentShader: SIGN_FRAGMENT,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
  });
}

function createLyingPlane({ aspect, heightInLetters }: Lettering, letterSize: number): PlaneGeometry {
  const height = letterSize * SCENE_UNITS_PER_MAP_UNIT * heightInLetters;
  return new PlaneGeometry(height * aspect, height).rotateX(-Math.PI / 2);
}

export class Sign {
  readonly mesh: Mesh<PlaneGeometry, ShaderMaterial>;
  private readonly letterSize: number;

  constructor(lines: readonly SignLine[], style: SignStyle, visibility: SignVisibility) {
    const lettering = writeLettering(lines);
    this.letterSize = style.letterSize;
    this.mesh = new Mesh(
      createLyingPlane(lettering, this.letterSize),
      createSignMaterial(lettering.texture, style, visibility),
    );
    this.mesh.renderOrder = style.drawOrder;
  }

  get width(): number {
    return this.mesh.geometry.parameters.width;
  }

  get height(): number {
    return this.mesh.geometry.parameters.height;
  }

  setOpacity(opacity: number): void {
    this.mesh.material.uniforms.uOpacity.value = opacity;
  }

  rewrite(lines: readonly SignLine[]): void {
    const lettering = writeLettering(lines);
    const { uLettering } = this.mesh.material.uniforms;
    (uLettering.value as Texture).dispose();
    this.mesh.geometry.dispose();
    uLettering.value = lettering.texture;
    this.mesh.geometry = createLyingPlane(lettering, this.letterSize);
  }
}
