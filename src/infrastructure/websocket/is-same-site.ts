import type { IncomingMessage } from 'node:http';

export function isSameSite({ headers }: IncomingMessage, publicAddress: string | null): boolean {
  const { origin } = headers;
  if (!origin) return true;
  if (!URL.canParse(origin)) return false;
  const ownHosts = [headers.host, headers['x-forwarded-host'], publicAddress && new URL(publicAddress).host];
  return ownHosts.includes(new URL(origin).host);
}
