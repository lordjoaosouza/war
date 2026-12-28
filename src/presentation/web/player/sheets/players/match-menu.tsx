import { useState } from 'preact/hooks';
import { MenuBar } from '../../controls/menu-bar.tsx';
import { Departure } from './departure.tsx';

export interface MatchMenuProps {
  readonly canLeave: boolean;
}

export function MatchMenu({ canLeave }: MatchMenuProps) {
  const [isLeaving, setLeaving] = useState(false);
  if (canLeave && isLeaving) return <Departure onStay={() => setLeaving(false)} />;
  return <MenuBar onLeave={canLeave ? () => setLeaving(true) : undefined} />;
}
