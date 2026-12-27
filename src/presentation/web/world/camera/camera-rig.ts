import { MathUtils, Vector3, type PerspectiveCamera } from 'three';
import type { Animator } from '../animation/animator.ts';
import type { Framing } from './framing.ts';
import { HALF_VIEW_TANGENT } from './lens.ts';

const SWAY_SPEED = 0.11;
const PULLBACK_PER_TRAVELED_UNIT = 0.22;
const LONGEST_PULLBACK = 14;
const TREMOR_DECAY_MS = 130;
const FAINTEST_TREMOR = 0.01;

function blendFramings(from: Framing, to: Framing, progress: number, pullback: number): Framing {
  return {
    target: from.target.clone().lerp(to.target, progress),
    distance: MathUtils.lerp(from.distance, to.distance, progress) + Math.sin(progress * Math.PI) * pullback,
    elevation: MathUtils.lerp(from.elevation, to.elevation, progress),
    heading: MathUtils.lerp(from.heading, to.heading, progress),
    sway: MathUtils.lerp(from.sway ?? 0, to.sway ?? 0, progress),
    signVisibility: MathUtils.lerp(from.signVisibility ?? 1, to.signVisibility ?? 1, progress),
  };
}

export class CameraRig {
  private readonly camera: PerspectiveCamera;
  private readonly animator: Animator;
  private current: Framing;
  private destination: Framing;
  private flights = 0;
  private tremor = 0;

  constructor(camera: PerspectiveCamera, animator: Animator, framing: Framing) {
    this.camera = camera;
    this.animator = animator;
    this.current = framing;
    this.destination = framing;
  }

  get isMoving(): boolean {
    return !!this.current.sway || this.tremor > FAINTEST_TREMOR;
  }

  get distance(): number {
    return this.current.distance;
  }

  get visibleHeight(): number {
    return 2 * this.current.distance * HALF_VIEW_TANGENT;
  }

  get signVisibility(): number {
    return this.current.signVisibility ?? 1;
  }

  get destinationLookDirection(): Vector3 {
    const { elevation, heading } = this.destination;
    const horizontal = Math.cos(elevation);
    return new Vector3(-Math.sin(heading) * horizontal, -Math.sin(elevation), -Math.cos(heading) * horizontal);
  }

  async flyTo(destination: Framing, durationMs: number): Promise<void> {
    this.flights++;
    const flight = this.flights;
    const origin = this.current;
    const traveled = origin.target.distanceTo(destination.target);
    const pullback = Math.min(LONGEST_PULLBACK, traveled * PULLBACK_PER_TRAVELED_UNIT);
    this.destination = destination;
    await this.animator.animate(durationMs, (progress) => {
      const wasOvertaken = flight !== this.flights;
      if (!wasOvertaken) this.current = blendFramings(origin, destination, progress, pullback);
    });
  }

  jumpTo(framing: Framing): void {
    this.flights++;
    this.current = framing;
    this.destination = framing;
  }

  refit(): void {
    const refitted = this.destination.refit?.();
    if (refitted) this.jumpTo(refitted);
  }

  shake(strength: number): void {
    this.tremor = Math.max(this.tremor, strength);
  }

  calm(elapsedMs: number): void {
    this.tremor *= Math.exp(-elapsedMs / TREMOR_DECAY_MS);
  }

  aim(seconds: number): void {
    const { target, distance, elevation, heading, sway = 0 } = this.current;
    const { position } = this.camera;
    const angle = heading + Math.sin(seconds * SWAY_SPEED) * sway;
    const horizontal = Math.cos(elevation) * distance;
    position.set(
      target.x + Math.sin(angle) * horizontal,
      target.y + Math.sin(elevation) * distance,
      target.z + Math.cos(angle) * horizontal,
    );
    if (this.tremor > FAINTEST_TREMOR) {
      position.x += (Math.random() - 0.5) * this.tremor;
      position.y += (Math.random() - 0.5) * this.tremor;
    }
    this.camera.lookAt(target);
  }
}
