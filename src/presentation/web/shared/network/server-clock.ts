export class ServerClock {
  private offsetMs = 0;

  synchronize(serverNow: number): void {
    this.offsetMs = serverNow - Date.now();
  }

  now(): number {
    return Date.now() + this.offsetMs;
  }
}
