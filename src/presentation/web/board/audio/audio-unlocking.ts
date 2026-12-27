import type { Signal } from '@preact/signals';

const UNLOCKING_GESTURES = ['pointerdown', 'keydown'] as const;

export function unlockOnGesture(context: AudioContext, isOn: Signal<boolean>): void {
  const refresh = (): void => {
    isOn.value = context.state === 'running';
  };
  const unlock = (): void => {
    void context.resume().then(refresh);
  };
  context.onstatechange = refresh;
  refresh();
  for (const gesture of UNLOCKING_GESTURES) window.addEventListener(gesture, unlock);
}
