import type { Scene } from 'three';
import type { HeightAt } from '../scene-space.ts';
import { ConfettiShower } from './confetti-shower.ts';

export class Confetti {
  private readonly scene: Scene;
  private readonly heightAt: HeightAt;
  private shower: ConfettiShower | null = null;

  constructor(scene: Scene, heightAt: HeightAt) {
    this.scene = scene;
    this.heightAt = heightAt;
  }

  get isFalling(): boolean {
    return this.shower !== null;
  }

  start(colors: readonly string[]): void {
    this.stop();
    this.shower = new ConfettiShower(colors, this.heightAt);
    this.scene.add(this.shower.mesh);
  }

  stop(): void {
    if (!this.shower) return;
    this.scene.remove(this.shower.mesh);
    this.shower.dispose();
    this.shower = null;
  }

  advance(elapsedMs: number): void {
    this.shower?.advance(elapsedMs / 1000);
  }
}
