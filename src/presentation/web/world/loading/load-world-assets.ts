import {
  ClampToEdgeWrapping,
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  NearestFilter,
  RedFormat,
  Texture,
} from 'three';
import borderUrl from '../assets/border.jpg';
import smallColorUrl from '../assets/color-small.jpg';
import colorUrl from '../assets/color.jpg';
import heightUrl from '../assets/height.jpg';
import smallShadingUrl from '../assets/shading-small.jpg';
import shadingUrl from '../assets/shading.jpg';
import smallTerritoryIndexUrl from '../assets/territory-index-small.png';
import territoryIndexUrl from '../assets/territory-index.png';
import { ChannelGrid } from './channel-grid.ts';
import { loadImage } from './load-image.ts';

export interface WorldAssets {
  readonly color: Texture;
  readonly shading: Texture;
  readonly borderDistance: Texture;
  readonly territoryIndex: DataTexture;
  heightAt(mapX: number, mapY: number): number;
  territoryIndexAt(mapX: number, mapY: number): number;
}

const FULL_ANISOTROPY = 12;
const LIGHTWEIGHT_ANISOTROPY = 4;
const BRIGHTEST = 255;

const FULL_URLS = [colorUrl, shadingUrl, borderUrl, territoryIndexUrl, heightUrl] as const;
const LIGHTWEIGHT_URLS = [smallColorUrl, smallShadingUrl, borderUrl, smallTerritoryIndexUrl, heightUrl] as const;

function createImageTexture(image: HTMLImageElement, anisotropy: number): Texture {
  const texture = new Texture(image);
  texture.wrapS = ClampToEdgeWrapping;
  texture.wrapT = ClampToEdgeWrapping;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  texture.anisotropy = anisotropy;
  texture.needsUpdate = true;
  return texture;
}

function createSingleChannelTexture(image: HTMLImageElement, anisotropy: number): Texture {
  const texture = createImageTexture(image, anisotropy);
  texture.format = RedFormat;
  return texture;
}

function createIndexTexture(grid: ChannelGrid): DataTexture {
  const texture = new DataTexture(grid.flippedVertically(), grid.width, grid.height, RedFormat);
  texture.minFilter = NearestFilter;
  texture.magFilter = NearestFilter;
  texture.unpackAlignment = 1;
  texture.needsUpdate = true;
  return texture;
}

export async function loadWorldAssets(lightweight: boolean): Promise<WorldAssets> {
  const urls = lightweight ? LIGHTWEIGHT_URLS : FULL_URLS;
  const [color, shading, border, territoryIndex, height] = await Promise.all(urls.map((url) => loadImage(url)));
  const anisotropy = lightweight ? LIGHTWEIGHT_ANISOTROPY : FULL_ANISOTROPY;
  const territories = new ChannelGrid(territoryIndex);
  const heights = new ChannelGrid(height);
  return {
    color: createImageTexture(color, anisotropy),
    shading: createSingleChannelTexture(shading, anisotropy),
    borderDistance: createSingleChannelTexture(border, anisotropy),
    territoryIndex: createIndexTexture(territories),
    heightAt: (mapX, mapY) => heights.interpolated(mapX, mapY) / BRIGHTEST,
    territoryIndexAt: (mapX, mapY) => territories.nearest(mapX, mapY) - 1,
  };
}
