import { Color, ShaderMaterial, type IUniform } from 'three';
import type { WorldAssets } from '../loading/load-world-assets.ts';
import { ABYSS_COLOR } from '../rendering/abyss-color.ts';
import { GROUND_FRAGMENT, GROUND_VERTEX } from './shaders/ground.glsl.ts';
import type { TerritoryStateTexture } from './territory-state-texture.ts';
import { createWaveTexture } from './wave-texture.ts';

export type TerrainUniforms = Record<
  | 'uColor'
  | 'uShading'
  | 'uBorderDistance'
  | 'uTerritoryIndex'
  | 'uTerritoryState'
  | 'uWaves'
  | 'uTime'
  | 'uCorePaint'
  | 'uMapUnitsPerPixel'
  | 'uTallest'
  | 'uAbyss',
  IUniform
>;

export const WHOLE_GROUND = -1;

const FULL_WAVE_TEXTURE_SIDE = 256;
const LIGHTWEIGHT_WAVE_TEXTURE_SIDE = 128;

export const createTerrainUniforms = (
  assets: WorldAssets,
  state: TerritoryStateTexture,
  lightweight: boolean,
): TerrainUniforms => ({
  uColor: { value: assets.color },
  uShading: { value: assets.shading },
  uBorderDistance: { value: assets.borderDistance },
  uTerritoryIndex: { value: assets.territoryIndex },
  uTerritoryState: { value: state.texture },
  uWaves: { value: createWaveTexture(lightweight ? LIGHTWEIGHT_WAVE_TEXTURE_SIDE : FULL_WAVE_TEXTURE_SIDE) },
  uTime: { value: 0 },
  uCorePaint: { value: 0 },
  uMapUnitsPerPixel: { value: 0 },
  uTallest: state.tallest,
  uAbyss: { value: new Color(ABYSS_COLOR).convertLinearToSRGB() },
});

export const createGroundMaterial = (uniforms: TerrainUniforms, target: number, lightweight: boolean): ShaderMaterial =>
  new ShaderMaterial({
    defines: lightweight ? { LIGHTWEIGHT: 1 } : {},
    uniforms: { ...uniforms, uTarget: { value: target }, uRaise: { value: 0 } },
    vertexShader: GROUND_VERTEX,
    fragmentShader: GROUND_FRAGMENT,
    toneMapped: false,
  });
