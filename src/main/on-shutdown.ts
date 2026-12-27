const SHUTDOWN_SIGNALS = ['SIGINT', 'SIGTERM', 'SIGHUP'] as const;

export function onShutdown(shutDown: () => Promise<void>): void {
  let isShuttingDown = false;
  const handle = async (): Promise<void> => {
    if (isShuttingDown) return;
    isShuttingDown = true;
    await shutDown();
    process.exit(0);
  };
  for (const signal of SHUTDOWN_SIGNALS) process.on(signal, () => void handle());
}
