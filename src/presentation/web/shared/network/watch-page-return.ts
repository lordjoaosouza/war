export function watchPageReturn(onReturn: (hiddenForMs: number) => void): () => void {
  let hiddenSince: number | null = null;
  const watching = new AbortController();
  const { signal } = watching;

  const update = (): void => {
    if (document.visibilityState !== 'visible') {
      hiddenSince ??= Date.now();
      return;
    }
    const hiddenForMs = hiddenSince === null ? 0 : Date.now() - hiddenSince;
    hiddenSince = null;
    onReturn(hiddenForMs);
  };

  document.addEventListener('visibilitychange', update, { signal });
  window.addEventListener('online', update, { signal });
  window.addEventListener('pageshow', update, { signal });
  return () => watching.abort();
}
