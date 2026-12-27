export const NO_CELL = -1;

export class LevelQueue {
  private readonly firstCells: Int32Array;
  private readonly lastCells: Int32Array;
  private readonly nextCells: Int32Array;
  private currentLevel = 0;

  constructor(levels: number, cells: number) {
    this.firstCells = new Int32Array(levels).fill(NO_CELL);
    this.lastCells = new Int32Array(levels);
    this.nextCells = new Int32Array(cells);
  }

  addAtOrAboveCurrent(cell: number, level: number): void {
    const target = Math.max(this.currentLevel, level);
    this.nextCells[cell] = NO_CELL;
    if (this.firstCells[target] === NO_CELL) this.firstCells[target] = cell;
    else this.nextCells[this.lastCells[target]] = cell;
    this.lastCells[target] = cell;
  }

  takeLowest(): number {
    while (this.currentLevel < this.firstCells.length) {
      const cell = this.firstCells[this.currentLevel];
      if (cell !== NO_CELL) {
        this.firstCells[this.currentLevel] = this.nextCells[cell];
        return cell;
      }
      this.currentLevel++;
    }
    this.currentLevel = 0;
    return NO_CELL;
  }
}
