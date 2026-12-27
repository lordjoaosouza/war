import type { ContinentId } from '#domain/board/continents.ts';
import { messages } from '../../shared/i18n/i18n.ts';
import { ProgressScale } from '../../shared/ui/progress-scale.tsx';
import './progress-section.css';

interface ProgressSample {
  readonly continent: ContinentId;
  readonly current: number;
  readonly target: number;
}

const SAMPLES: readonly ProgressSample[] = [
  { continent: 'northAmerica', current: 4, target: 9 },
  { continent: 'africa', current: 5, target: 6 },
];

export function ProgressSection() {
  const { objectives, world } = messages.value;
  return (
    <section class="glass measures">
      <h2>One segment for each step</h2>
      {SAMPLES.map(({ continent, current, target }) => (
        <div key={continent}>
          <p>
            {world.continent(continent)} <b>{objectives.tally(current, target)}</b>
          </p>
          <ProgressScale current={current} target={target} label={world.continent(continent)} />
        </div>
      ))}
    </section>
  );
}
