import { useEffect, useState } from 'preact/hooks';

export interface FullScreen {
  readonly isAvailable: boolean;
  readonly isOn: boolean;
  readonly toggle: () => void;
}

const isOnNow = (): boolean => document.fullscreenElement !== null;

function toggle(): void {
  if (!document.fullscreenEnabled) return;
  const change = isOnNow() ? document.exitFullscreen() : document.documentElement.requestFullscreen();
  change.catch(() => undefined);
}

export function useFullScreen(): FullScreen {
  const [isOn, setOn] = useState(isOnNow);
  useEffect(() => {
    const follow = (): void => setOn(isOnNow());
    document.addEventListener('fullscreenchange', follow);
    return () => document.removeEventListener('fullscreenchange', follow);
  }, []);
  return { isAvailable: document.fullscreenEnabled, isOn, toggle };
}
