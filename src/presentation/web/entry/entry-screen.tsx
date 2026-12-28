import { useRef } from 'preact/hooks';
import { messages } from '../shared/i18n/i18n.ts';
import { LanguageToggle } from '../shared/i18n/language-toggle.tsx';
import { ButtonBar } from '../shared/ui/button-bar.tsx';
import { classNames } from '../shared/ui/class-names.ts';
import { Logo } from '../shared/ui/logo.tsx';
import { useAsyncResource } from '../shared/ui/use-async-resource.ts';
import './entry-screen.css';
import { openWorldBackdrop } from './open-world-backdrop.ts';

export function EntryScreen() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { resource: world } = useAsyncResource(() => openWorldBackdrop(canvas.current!));
  const { entry, screen } = messages.value;
  return (
    <main class="entry">
      <canvas ref={canvas} class={classNames(world && 'ready')} aria-hidden="true" />
      <ButtonBar class="language glass">
        <LanguageToggle />
      </ButtonBar>
      <div class="welcome">
        <h1>
          <Logo />
        </h1>
        <p class="tagline">{screen.tagline}</p>
        <nav>
          <a href="/play" class="button primary">
            {entry.play}
          </a>
          <a href="/board" class="button">
            {entry.openBoard}
          </a>
        </nav>
        <p class="help">{entry.help}</p>
      </div>
    </main>
  );
}
