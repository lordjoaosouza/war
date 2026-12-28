import type { ComponentChildren, RefObject } from 'preact';
import { useEffect, useRef } from 'preact/hooks';
import { messages } from '../../shared/i18n/i18n.ts';
import { armyStyle } from '../../shared/theme/army-palette.ts';
import { MatchNotice } from '../notices/match-notice.tsx';
import { useSession } from '../session/session-context.ts';
import './sheet.css';

export interface SheetProps {
  readonly title: string;
  readonly footer?: ComponentChildren;
  readonly children: ComponentChildren;
}

function useDialogFocus(close: () => void): RefObject<HTMLDivElement | null> {
  const dialog = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const previouslyFocused = document.activeElement;
    const closeOnEscape = ({ key }: KeyboardEvent): void => {
      if (key === 'Escape') close();
    };
    dialog.current!.focus();
    window.addEventListener('keydown', closeOnEscape);
    return () => {
      window.removeEventListener('keydown', closeOnEscape);
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
    };
  }, []);
  return dialog;
}

export function Sheet({ title, footer, children }: SheetProps) {
  const session = useSession();
  const close = (): void => session.closeSheet();
  const dialog = useDialogFocus(close);
  return (
    <div
      class="sheet-backdrop"
      style={armyStyle(session.table.self?.color ?? null)}
      onClick={({ target, currentTarget }) => target === currentTarget && close()}
    >
      <div ref={dialog} class="sheet glass" role="dialog" aria-modal="true" aria-label={title} tabIndex={-1}>
        <header>
          <h2>{title}</h2>
          <button type="button" class="button" onClick={close}>
            {messages.value.player.close}
          </button>
        </header>
        <MatchNotice />
        <div class="sheet-body">{children}</div>
        {footer && <footer>{footer}</footer>}
      </div>
    </div>
  );
}
