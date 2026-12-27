import { useEffect, useState } from 'preact/hooks';
import type { ServerClock } from '../network/server-clock.ts';

const REFRESH_MS = 250;

export interface CountdownProps {
  readonly until: number;
  readonly clock: ServerClock;
}

const formatMinutes = (seconds: number): string =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

export function Countdown({ until, clock }: CountdownProps) {
  const secondsLeft = (): number => Math.max(0, Math.ceil((until - clock.now()) / 1000));
  const [seconds, setSeconds] = useState(secondsLeft);
  useEffect(() => {
    setSeconds(secondsLeft());
    const timer = setInterval(() => setSeconds(secondsLeft()), REFRESH_MS);
    return () => clearInterval(timer);
  }, [until, clock]);
  return <>{formatMinutes(seconds)}</>;
}
