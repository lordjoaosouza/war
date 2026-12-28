import { computed, signal, type ReadonlySignal } from '@preact/signals';
import { STORAGE_KEYS, deviceStorage } from '../../shared/storage/browser-storage.ts';

const UNLOCKING_GESTURES = ['click', 'keyup'] as const;

export type AudioDevice = Pick<AudioContext, 'state' | 'resume' | 'addEventListener'>;

export type Memory = Pick<typeof deviceStorage, 'read' | 'write'>;

export class SoundSwitch {
  private readonly device: AudioDevice;
  private readonly memory: Memory;
  private readonly unlocked = signal(false);
  private readonly muted = signal(false);
  readonly isMuted: ReadonlySignal<boolean> = this.muted;
  readonly isAudible: ReadonlySignal<boolean> = computed(() => this.unlocked.value && !this.muted.value);
  readonly awaitsGesture: ReadonlySignal<boolean> = computed(() => !this.unlocked.value && !this.muted.value);

  constructor(device: AudioDevice, gestures: EventTarget = window, memory: Memory = deviceStorage) {
    this.device = device;
    this.memory = memory;
    this.muted.value = memory.read(STORAGE_KEYS.soundMuted) === '1';
    this.followDevice();
    device.addEventListener('statechange', () => this.followDevice());
    for (const gesture of UNLOCKING_GESTURES) gestures.addEventListener(gesture, () => this.unlock());
  }

  toggle(): void {
    const isMuted = this.isAudible.value;
    this.muted.value = isMuted;
    this.memory.write(STORAGE_KEYS.soundMuted, isMuted ? '1' : '0');
    if (!isMuted) this.unlock();
  }

  private unlock(): void {
    void this.device.resume().then(() => this.followDevice());
  }

  private followDevice(): void {
    this.unlocked.value = this.device.state === 'running';
  }
}
