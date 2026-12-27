import type { Degrees, Path } from '../geography/units.ts';

export interface Stroke {
  readonly value: number;
  readonly width: Degrees;
  readonly path: Path;
}

export const strokesOf = <Feature extends { readonly path: Path }>(
  features: Readonly<Record<string, Feature>>,
  describe: (feature: Feature) => Omit<Stroke, 'path'>,
): Stroke[] => Object.values(features).map((feature) => ({ ...describe(feature), path: feature.path }));
