import type { ComponentChildren } from 'preact';
import type { ArmyColor } from '#domain/army/army-color.ts';
import { armyStyle } from '../../shared/theme/army-palette.ts';
import { Logo } from '../../shared/ui/logo.tsx';
import './page.css';

export interface PageProps {
  readonly color?: ArmyColor | null;
  readonly lead: string;
  readonly children: ComponentChildren;
}

export function Page({ color = null, lead, children }: PageProps) {
  return (
    <main class="page" style={armyStyle(color)}>
      <h1>
        <Logo />
      </h1>
      <p class="lead">{lead}</p>
      {children}
    </main>
  );
}
