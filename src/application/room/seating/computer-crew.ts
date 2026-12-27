import type { ArmyColor } from '#domain/army/army-color.ts';
import type { PlayerId } from '#domain/match/match.ts';
import type { ComputerLevel } from '../../computer/computer-level.ts';
import { isSameName } from '../player-name.ts';
import type { Seating } from './seating.ts';

const COMPUTER_NAMES = ['Ares', 'Zeus', 'Thor', 'Odin', 'Atlas', 'Hades'];

export class ComputerCrew {
  private readonly seating: Seating;
  private currentLevel: ComputerLevel;

  constructor(seating: Seating, level: ComputerLevel) {
    this.seating = seating;
    this.currentLevel = level;
  }

  get level(): ComputerLevel {
    return this.currentLevel;
  }

  changeLevel(level: ComputerLevel): void {
    this.currentLevel = level;
  }

  enlist(id: PlayerId): void {
    this.seating.add({ kind: 'computer', id, name: this.freeName, color: this.seating.freeColor });
  }

  dismissLast(): void {
    const last = this.seating.computers.at(-1);
    if (last) this.seating.remove(last);
  }

  giveUpName(name: string): void {
    const holder = this.seating.computers.find((seat) => isSameName(seat.name, name));
    if (holder) holder.name = this.freeName;
  }

  giveUpColor(color: ArmyColor, replacement: ArmyColor): void {
    const holder = this.seating.computers.find((seat) => seat.color === color);
    if (holder) holder.color = replacement;
  }

  private get freeName(): string {
    return COMPUTER_NAMES.find((name) => this.seating.all.every((seat) => !isSameName(seat.name, name)))!;
  }
}
