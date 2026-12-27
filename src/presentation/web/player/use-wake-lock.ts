import { useEffect } from 'preact/hooks';

class ScreenWakeLock {
  private sentinel: WakeLockSentinel | null = null;
  private isWanted = true;

  readonly acquire = async (): Promise<void> => {
    const isHeld = this.sentinel !== null && !this.sentinel.released;
    if (document.visibilityState !== 'visible' || isHeld) return;
    this.sentinel = await navigator.wakeLock.request('screen').catch(() => null);
    if (!this.isWanted) this.release();
  };

  release(): void {
    this.isWanted = false;
    void this.sentinel?.release();
  }
}

export function useWakeLock(isWanted: boolean): void {
  useEffect(() => {
    if (!isWanted || !('wakeLock' in navigator)) return;
    const wakeLock = new ScreenWakeLock();
    void wakeLock.acquire();
    document.addEventListener('visibilitychange', wakeLock.acquire);
    document.addEventListener('pointerdown', wakeLock.acquire);
    return () => {
      document.removeEventListener('visibilitychange', wakeLock.acquire);
      document.removeEventListener('pointerdown', wakeLock.acquire);
      wakeLock.release();
    };
  }, [isWanted]);
}
