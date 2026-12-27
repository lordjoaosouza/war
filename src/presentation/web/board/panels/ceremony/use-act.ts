import { useEffect, useState } from 'preact/hooks';

const CURTAIN_TIMES_MS = [3200, 6200, 9200];

export function useAct(): number {
  const [act, setAct] = useState(0);
  useEffect(() => {
    const timers = CURTAIN_TIMES_MS.map((delayMs, index) => setTimeout(() => setAct(index + 1), delayMs));
    return () => timers.forEach(clearTimeout);
  }, []);
  return act;
}
