const ATTEMPTS = 3;
const RETRY_DELAY_MS = 900;

const pause = (durationMs: number): Promise<void> => new Promise((done) => setTimeout(done, durationMs));

const bypassingCache = (url: string, attempt: number): string => (attempt ? `${url}?${attempt}` : url);

async function decodeImage(url: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.decoding = 'async';
  image.src = url;
  await image.decode();
  return image;
}

export async function loadImage(url: string, attempt = 0): Promise<HTMLImageElement> {
  try {
    return await decodeImage(bypassingCache(url, attempt));
  } catch (error) {
    if (attempt === ATTEMPTS - 1) throw error;
    await pause(RETRY_DELAY_MS * (attempt + 1));
    return loadImage(url, attempt + 1);
  }
}
