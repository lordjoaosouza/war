import { mixColors, parseColor } from '../../imaging/color.ts';
import { clamp } from '../../imaging/interpolation.ts';

export type ColorStop = readonly [value: number, hexadecimal: string];
export type ColorRamp = (value: number, target: Float32Array) => void;

export function colorRamp(...stops: readonly ColorStop[]): ColorRamp {
  const values = stops.map(([value]) => value);
  const colors = stops.map(([, hexadecimal]) => parseColor(hexadecimal));
  return (value, target) => {
    let next = 1;
    while (next < values.length - 1 && value > values[next]) next++;
    const t = clamp((value - values[next - 1]) / (values[next] - values[next - 1]), 0, 1);
    mixColors(target, colors[next - 1], colors[next], t);
  };
}
