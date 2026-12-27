import { bestOf } from '../best-of.ts';
import { spotOf } from '../board-map.ts';
import type { Decision } from '../situation.ts';

const STEPS_AHEAD = 2;

export const decideOccupation: Decision = ({ match, position, strategist }) => {
  const { minimum, maximum, ...route } = match.occupation!;
  const from = spotOf(route.from);
  const to = spotOf(route.to);
  const options = Array.from({ length: maximum - minimum + 1 }, (_, extra) => minimum + extra);
  const armies = bestOf(options, (count) => {
    const occupied = position.move(from, to, count);
    const prospects = [from, to].map((base) => strategist.prospects(occupied, base, STEPS_AHEAD));
    return prospects.reduce((sum, prospect) => sum + prospect, strategist.valueOf(occupied));
  });
  return { type: 'occupy', armies: armies! };
};
