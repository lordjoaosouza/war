import './counter.css';

export interface CounterStep {
  readonly label: string;
  readonly isDisabled: boolean;
  readonly onPress: () => void;
}

export interface CounterProps {
  readonly label: string;
  readonly caption?: string;
  readonly value: number;
  readonly decrease: CounterStep;
  readonly increase: CounterStep;
}

export function Counter({ label, caption, value, decrease, increase }: CounterProps) {
  return (
    <div class="counter" role="group" aria-label={label}>
      <button type="button" aria-label={decrease.label} disabled={decrease.isDisabled} onClick={decrease.onPress}>
        −
      </button>
      <output>
        {value}
        {caption && <small>{caption}</small>}
      </output>
      <button type="button" aria-label={increase.label} disabled={increase.isDisabled} onClick={increase.onPress}>
        +
      </button>
    </div>
  );
}
