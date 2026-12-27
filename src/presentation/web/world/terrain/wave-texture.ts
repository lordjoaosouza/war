import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RGBAFormat, RepeatWrapping } from 'three';
import { createTileableFog } from './tileable-fog.ts';
import { TileableSwell } from './tileable-swell.ts';

const CHANNELS = 4;
const MIDDLE_BYTE = 127.5;
const SIGNED_BYTE_RANGE = 127;
const BYTE_RANGE = 255;

const toSignedByte = (fraction: number): number => MIDDLE_BYTE + fraction * SIGNED_BYTE_RANGE;

function packWaves(side: number): Uint8Array {
  const swell = new TileableSwell(side);
  const fog = createTileableFog(side);
  const bytes = new Uint8Array(side * side * CHANNELS);
  for (let point = 0; point < side * side; point++) {
    const pixel = point * CHANNELS;
    bytes[pixel] = toSignedByte(swell.slopesAcross[point] / swell.steepest);
    bytes[pixel + 1] = toSignedByte(swell.slopesDown[point] / swell.steepest);
    bytes[pixel + 2] = toSignedByte(swell.heights[point] / swell.highest);
    bytes[pixel + 3] = fog[point] * BYTE_RANGE;
  }
  return bytes;
}

export function createWaveTexture(side: number): DataTexture {
  const texture = new DataTexture(packWaves(side), side, side, RGBAFormat);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.magFilter = LinearFilter;
  texture.generateMipmaps = true;
  texture.needsUpdate = true;
  return texture;
}
