import type { Phase } from '#domain/match/match.ts';
import { messages } from '../../../shared/i18n/i18n.ts';
import { classNames } from '../../../shared/ui/class-names.ts';
import './turn-steps.css';

const STEPS = ['reinforcement', 'attack', 'fortification'] as const;

type Step = (typeof STEPS)[number];

const STEP_BY_PHASE: Readonly<Record<Phase, Step>> = {
  reinforcement: 'reinforcement',
  attack: 'attack',
  occupation: 'attack',
  fortification: 'fortification',
  finished: 'fortification',
};

export interface TurnStepsProps {
  readonly phase: Phase;
}

export function TurnSteps({ phase }: TurnStepsProps) {
  const { steps } = messages.value.turn;
  const current = STEPS.indexOf(STEP_BY_PHASE[phase]);
  return (
    <ol class="steps" aria-label={steps.label}>
      {STEPS.map((step, position) => (
        <li
          key={step}
          class={classNames(position === current && 'current', position < current && 'done')}
          aria-current={position === current ? 'step' : undefined}
        >
          {steps[step]}
        </li>
      ))}
    </ol>
  );
}
