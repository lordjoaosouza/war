import './actions.css';

export interface Action {
  readonly label: string;
  readonly isDisabled?: boolean;
  readonly onPress: () => void;
}

export interface ActionsProps {
  readonly primary?: Action;
  readonly others?: readonly Action[];
}

export function Actions({ primary, others = [] }: ActionsProps) {
  return (
    <div class="actions">
      {others.map(({ label, isDisabled, onPress }, position) => (
        <button key={position} type="button" class="button" disabled={isDisabled} onClick={onPress}>
          {label}
        </button>
      ))}
      {primary && (
        <button type="button" class="button primary" disabled={primary.isDisabled} onClick={primary.onPress}>
          {primary.label}
        </button>
      )}
    </div>
  );
}
