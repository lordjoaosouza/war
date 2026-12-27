import { Color, MeshStandardMaterial } from 'three';
import type { ArmyColor } from '#domain/army/army-color.ts';
import { ARMY_PALETTE } from '../../shared/theme/army-palette.ts';
import { memoize } from '../rendering/memoize.ts';

const UNCLAIMED_PAINT = '#B9C6C9';
const RECEDED_PAINT = new Color('#3F6076');
const RECEDING = 0.62;
const DRAWN_AFTER_GROUND_SHADOWS = { transparent: true };

const paintOf = (owner: ArmyColor | null): Color => new Color(owner ? ARMY_PALETTE[owner].paint : UNCLAIMED_PAINT);

const createEnamel = (color: Color): MeshStandardMaterial =>
  new MeshStandardMaterial({
    color,
    roughness: 0.3,
    metalness: 0.08,
    envMapIntensity: 1.2,
    ...DRAWN_AFTER_GROUND_SHADOWS,
  });

const litEnamel = memoize((owner: ArmyColor | null) => createEnamel(paintOf(owner)));

const dimmedEnamel = memoize((owner: ArmyColor | null) => createEnamel(paintOf(owner).lerp(RECEDED_PAINT, RECEDING)));

export const tokenMaterial = (owner: ArmyColor | null, isDimmed = false): MeshStandardMaterial =>
  isDimmed ? dimmedEnamel(owner) : litEnamel(owner);
