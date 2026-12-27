import { useEffect, useRef } from 'preact/hooks';
import { useSession } from '../session/session-context.ts';
import './notice.css';
import { rejectionText } from './rejection-text.ts';

function bringIntoView(element: HTMLElement): void {
  const { top, bottom } = element.getBoundingClientRect();
  if (top < 0 || bottom > innerHeight) element.scrollIntoView({ block: 'center' });
}

export function FormNotice() {
  const container = useRef<HTMLDivElement>(null);
  const rejection = rejectionText(useSession());
  useEffect(() => {
    if (rejection) bringIntoView(container.current!);
  }, [rejection?.key]);
  return (
    <div ref={container} class="notice" role="status">
      {rejection && <p key={rejection.key}>{rejection.text}</p>}
    </div>
  );
}
