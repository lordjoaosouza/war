type Settle = (isAccepted: boolean) => void;

export interface OpenOrder {
  readonly number: number;
  readonly outcome: Promise<boolean>;
}

export class OrderLedger {
  private lastNumber = 0;
  private readonly unsettled = new Map<number, Settle>();

  open(): OpenOrder {
    this.lastNumber += 1;
    const number = this.lastNumber;
    const outcome = new Promise<boolean>((settle) => this.unsettled.set(number, settle));
    return { number, outcome };
  }

  settle(number: number, isAccepted: boolean): void {
    this.unsettled.get(number)?.(isAccepted);
    this.unsettled.delete(number);
  }

  abandonAll(): void {
    for (const settle of this.unsettled.values()) settle(false);
    this.unsettled.clear();
  }
}
