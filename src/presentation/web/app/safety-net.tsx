import type { ComponentChildren } from 'preact';
import { useErrorBoundary, useRef } from 'preact/hooks';
import { messages } from '../shared/i18n/i18n.ts';
import './safety-net.css';

const JUST_OPENED_MS = 5000;
const RELOAD_DELAY_MS = 700;

const reload = (): void => location.reload();

export interface SafetyNetProps {
  readonly children: ComponentChildren;
}

export function SafetyNet({ children }: SafetyNetProps) {
  const isReloading = useRef(false);
  const [error] = useErrorBoundary((failure) => {
    console.error(failure);
    isReloading.current = performance.now() > JUST_OPENED_MS;
    if (isReloading.current) setTimeout(reload, RELOAD_DELAY_MS);
  });
  if (!error) return <>{children}</>;
  const { screen } = messages.value;
  return (
    <main class="crashed">
      <p>{isReloading.current ? screen.crashed : screen.crashedWhileOpening}</p>
      <button type="button" class="button primary" onClick={reload}>
        {screen.reload}
      </button>
    </main>
  );
}
