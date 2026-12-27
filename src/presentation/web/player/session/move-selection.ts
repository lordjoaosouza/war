import { batch, signal } from '@preact/signals';
import type { TerritoryId } from '#domain/board/territories.ts';
import { MAXIMUM_DICE } from '#domain/match/match-limits.ts';
import { GUARD_ARMIES } from '#domain/match/turn/fortification.ts';
import type { LiveScene } from './live-scene.ts';
import type { MatchTable } from './match-table.ts';

interface DicePreference {
  readonly route: string;
  readonly count: number;
}

export class MoveSelection {
  readonly origin = signal<TerritoryId | null>(null);
  readonly target = signal<TerritoryId | null>(null);
  readonly dice = signal(MAXIMUM_DICE);
  readonly armies = signal(1);
  private readonly table: MatchTable;
  private readonly scene: LiveScene;
  private preference: DicePreference | null = null;

  constructor(table: MatchTable, scene: LiveScene) {
    this.table = table;
    this.scene = scene;
  }

  chooseOrigin(territory: TerritoryId | null): void {
    batch(() => {
      this.origin.value = territory;
      this.target.value = null;
      this.scene.forgetBattle();
      this.limitDice();
    });
  }

  chooseTarget(territory: TerritoryId | null): void {
    batch(() => {
      this.target.value = territory;
      this.armies.value = this.movableArmies;
      this.scene.forgetBattle();
      this.limitDice();
    });
  }

  chooseDice(count: number): void {
    this.preference = { route: this.route, count };
    this.dice.value = count;
    this.scene.forgetBattle();
  }

  limitDice(): void {
    const origin = this.origin.value;
    const wanted = this.preference?.route === this.route ? this.preference.count : MAXIMUM_DICE;
    const available = origin ? this.table.armiesOn(origin) - GUARD_ARMIES : MAXIMUM_DICE;
    this.dice.value = Math.max(1, Math.min(wanted, available));
  }

  limitArmies(): void {
    this.armies.value = Math.min(this.armies.value, this.movableArmies);
  }

  clear(): void {
    this.origin.value = null;
    this.target.value = null;
  }

  private get movableArmies(): number {
    const origin = this.origin.value;
    return Math.max(1, origin ? this.table.movableFrom(origin) : 0);
  }

  private get route(): string {
    return `${this.origin.value}>${this.target.value}`;
  }
}
