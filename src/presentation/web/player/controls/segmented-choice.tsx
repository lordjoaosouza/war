import './segmented-choice.css';

export interface Segment<Value> {
  readonly value: Value;
  readonly label: string;
  readonly isDisabled?: boolean;
}

export interface SegmentedChoiceProps<Value> {
  readonly label: string;
  readonly segments: readonly Segment<Value>[];
  readonly selected: Value;
  readonly onChoose: (value: Value) => void;
}

export function SegmentedChoice<Value extends string | number>(props: SegmentedChoiceProps<Value>) {
  const { segments, selected, onChoose } = props;
  return (
    <div class="segmented-choice" role="radiogroup" aria-label={props.label}>
      {segments.map(({ value, label, isDisabled }) => (
        <button
          key={value}
          type="button"
          role="radio"
          aria-checked={value === selected}
          disabled={isDisabled}
          onClick={() => onChoose(value)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
