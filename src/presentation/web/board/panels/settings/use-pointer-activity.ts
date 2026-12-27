import { useEffect, useState } from 'preact/hooks';

const IDLE_AFTER_MS = 2600;

export function usePointerActivity(): boolean {
  const [isActive, setActive] = useState(false);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const { style } = document.body;
    const rest = (): void => {
      setActive(false);
      style.cursor = 'none';
    };
    const wake = (): void => {
      setActive(true);
      style.cursor = '';
      clearTimeout(timer);
      timer = setTimeout(rest, IDLE_AFTER_MS);
    };
    window.addEventListener('pointermove', wake);
    return () => {
      clearTimeout(timer);
      style.cursor = '';
      window.removeEventListener('pointermove', wake);
    };
  }, []);
  return isActive;
}
