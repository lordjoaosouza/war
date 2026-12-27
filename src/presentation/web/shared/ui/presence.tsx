import type { ComponentChildren } from 'preact';
import { useEffect, useState } from 'preact/hooks';

const DEFAULT_EXIT_MS = 240;

export interface PresenceProps<Value> {
  readonly value: Value | null;
  readonly exitMs?: number;
  readonly children: (value: Value, isLeaving: boolean) => ComponentChildren;
}

export function Presence<Value>({ value, exitMs = DEFAULT_EXIT_MS, children }: PresenceProps<Value>) {
  const [lastValue, remember] = useState<Value | null>(value);
  useEffect(() => {
    if (value !== null) {
      remember(() => value);
      return;
    }
    const timer = setTimeout(() => remember(null), exitMs);
    return () => clearTimeout(timer);
  }, [value, exitMs]);
  const shown = value ?? lastValue;
  return shown === null ? null : <>{children(shown, value === null)}</>;
}
