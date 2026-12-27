import { occupyTerritory } from '../combat/occupy-territory.ts';
import type { OrderHandler } from './order.ts';
import { requireCountBetween, requirePhase } from './requirements.ts';

export const occupy: OrderHandler<'occupy'> = (context, { armies }) => {
  const { match } = context;
  requirePhase(match, 'occupation');
  const occupation = match.occupation!;
  const { minimum, maximum } = occupation;
  requireCountBetween(armies, minimum, maximum, { code: 'occupationRange', minimum, maximum });
  occupyTerritory(context, occupation, armies);
};
