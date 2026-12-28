import type { PlayerView } from '#application/contracts/match-view.ts';
import type { TerritoryId } from '#domain/board/territories.ts';
import { ARMY_PALETTE } from '../../shared/theme/army-palette.ts';
import type { WorldScene } from '../../world/world-scene.ts';
import type { Soundtrack } from '../audio/music/soundtrack.ts';

const WAVE_MS = 2400;
const WAVE_HEIGHT = 1.7;
const PAUSE_BETWEEN_WAVES_MS = 500;
const WHITE = '#FFFFFF';

export class Celebration {
  private readonly world: WorldScene;
  private readonly music: Soundtrack;
  private party: symbol | null = null;

  constructor(world: WorldScene, music: Soundtrack) {
    this.world = world;
    this.music = music;
  }

  get isRunning(): boolean {
    return this.party !== null;
  }

  start({ color }: PlayerView, territories: readonly TerritoryId[]): void {
    const { paint } = ARMY_PALETTE[color];
    this.world.startConfetti([paint, paint, paint, WHITE, WHITE]);
    this.music.play('triumph');
    this.party = Symbol('party');
    void this.waveWhile(this.party, territories);
  }

  stop(): void {
    if (!this.isRunning) return;
    this.party = null;
    this.world.stopConfetti();
    this.music.stop();
  }

  private async waveWhile(party: symbol, territories: readonly TerritoryId[]): Promise<void> {
    const { world } = this;
    while (this.party === party) {
      await world.wave(territories, WAVE_MS, WAVE_HEIGHT);
      await world.animator.wait(PAUSE_BETWEEN_WAVES_MS);
      if (world.animator.instant) return;
    }
  }
}
