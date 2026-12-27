import type { WebSocket } from 'ws';

const INTERVAL_MS = 20_000;

export class Heartbeat {
  private readonly sockets: Iterable<WebSocket>;
  private readonly responsive = new WeakSet<WebSocket>();
  private readonly timer: NodeJS.Timeout;

  constructor(sockets: Iterable<WebSocket>) {
    this.sockets = sockets;
    this.timer = setInterval(() => this.beat(), INTERVAL_MS);
  }

  watch(socket: WebSocket): void {
    const markResponsive = (): void => void this.responsive.add(socket);
    markResponsive();
    socket.on('pong', markResponsive);
    socket.on('message', markResponsive);
  }

  stop(): void {
    clearInterval(this.timer);
  }

  private beat(): void {
    for (const socket of this.sockets) {
      const answered = this.responsive.delete(socket);
      if (answered) socket.ping();
      else socket.terminate();
    }
  }
}
