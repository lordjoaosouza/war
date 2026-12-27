export class SafeStorage {
  private readonly open: () => Storage;

  constructor(open: () => Storage) {
    this.open = open;
  }

  read(key: string): string | null {
    try {
      return this.open().getItem(key);
    } catch {
      return null;
    }
  }

  write(key: string, value: string): boolean {
    try {
      this.open().setItem(key, value);
      return true;
    } catch {
      return false;
    }
  }
}
