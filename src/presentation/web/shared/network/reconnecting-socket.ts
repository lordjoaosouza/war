const FIRST_RETRY_MS = 400;
const RETRY_GROWTH = 1.7;
const LONGEST_RETRY_MS = 6000;

export interface SocketListener {
  onOpen(): void;
  onMessage(text: string): void;
  onDrop(): void;
}

export class ReconnectingSocket {
  private readonly address: string;
  private readonly listener: SocketListener;
  private socket: WebSocket | null = null;
  private failedAttempts = 0;
  private retryTimer: ReturnType<typeof setTimeout> | undefined;

  constructor(address: string, listener: SocketListener) {
    this.address = address;
    this.listener = listener;
  }

  get isOpen(): boolean {
    return this.socket?.readyState === WebSocket.OPEN;
  }

  get isConnecting(): boolean {
    return this.socket?.readyState === WebSocket.CONNECTING;
  }

  connect(): void {
    this.close();
    const socket = new WebSocket(this.address);
    this.socket = socket;
    socket.addEventListener('open', () => {
      this.failedAttempts = 0;
      this.listener.onOpen();
    });
    socket.addEventListener('message', ({ data }) => {
      if (this.socket === socket) this.listener.onMessage(data as string);
    });
    socket.addEventListener('close', () => {
      if (this.socket === socket) this.recover();
    });
  }

  send(text: string): boolean {
    if (!this.isOpen) return false;
    this.socket?.send(text);
    return true;
  }

  close(): void {
    clearTimeout(this.retryTimer);
    const { socket } = this;
    this.socket = null;
    socket?.close();
  }

  private recover(): void {
    this.listener.onDrop();
    const delayMs = Math.min(LONGEST_RETRY_MS, FIRST_RETRY_MS * RETRY_GROWTH ** this.failedAttempts);
    this.failedAttempts += 1;
    this.retryTimer = setTimeout(() => this.connect(), delayMs);
  }
}
