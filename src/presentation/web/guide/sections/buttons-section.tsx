import { ButtonBar } from '../../shared/ui/button-bar.tsx';
import { classNames } from '../../shared/ui/class-names.ts';
import './buttons-section.css';

interface ButtonSample {
  readonly label: string;
  readonly meaning: string;
  readonly variant?: 'chosen' | 'primary' | 'danger';
  readonly isDisabled?: boolean;
}

const SAMPLES: readonly ButtonSample[] = [
  { label: 'Other target', meaning: 'You may press it' },
  { label: '3 dice', meaning: 'Chosen', variant: 'chosen' },
  { label: 'Attack', meaning: 'The action of the moment, one per screen', variant: 'primary' },
  { label: 'Go to the attack', meaning: 'Not yet', isDisabled: true },
  { label: 'Leave the match', meaning: 'There is no way back', variant: 'danger' },
];

const PLACES = ['Objective', 'Cards', 'Players'] as const;

export function ButtonsSection() {
  return (
    <section class="glass buttons">
      <h2>The whiter it is, the closer to your finger</h2>
      <ul>
        {SAMPLES.map(({ label, meaning, variant, isDisabled }) => (
          <li key={label}>
            <button type="button" class={classNames('button', 'wide', variant)} disabled={isDisabled}>
              {label}
            </button>
            {meaning}
          </li>
        ))}
      </ul>
      <ButtonBar>
        {PLACES.map((place) => (
          <button key={place} type="button">
            {place}
          </button>
        ))}
      </ButtonBar>
    </section>
  );
}
