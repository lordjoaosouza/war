import type { IncomingMessage } from 'node:http';

const firstOf = (header: string | string[] = ''): string => String(header).split(',')[0].trim();

export function requestOrigin({ headers }: IncomingMessage): string | null {
  const host = firstOf(headers['x-forwarded-host']) || firstOf(headers.host);
  const protocol = firstOf(headers['x-forwarded-proto']) === 'https' ? 'https' : 'http';
  const address = `${protocol}://${host}`;
  return URL.canParse(address) ? new URL(address).origin : null;
}
