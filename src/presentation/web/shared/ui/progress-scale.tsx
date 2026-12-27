import { classNames } from './class-names.ts';
import './progress-scale.css';

export interface ProgressScaleProps {
  readonly current: number;
  readonly target: number;
  readonly label: string;
}

export function ProgressScale({ current, target, label }: ProgressScaleProps) {
  return (
    <span
      class="progress-scale"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={target}
      aria-valuenow={Math.min(current, target)}
    >
      {Array.from({ length: target }, (_, step) => (
        <i key={step} class={classNames(step < current && 'done')} />
      ))}
    </span>
  );
}
