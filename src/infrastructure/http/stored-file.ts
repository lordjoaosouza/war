import { extname } from 'node:path';
import { brotliCompressSync, constants, gzipSync } from 'node:zlib';

const BROTLI_QUALITY = 9;

const CONTENT_TYPES: Readonly<Record<string, string>> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json',
};

const ALREADY_COMPRESSED: ReadonlySet<string> = new Set(['.woff2', '.png', '.jpg', '.webp']);

interface EncodedBody {
  readonly encoding: 'br' | 'gzip';
  readonly body: Buffer;
}

function encodeBody(body: Buffer): readonly EncodedBody[] {
  const brotli = brotliCompressSync(body, { params: { [constants.BROTLI_PARAM_QUALITY]: BROTLI_QUALITY } });
  return [
    { encoding: 'br', body: brotli },
    { encoding: 'gzip', body: gzipSync(body) },
  ];
}

export class StoredFile {
  readonly contentType: string;
  readonly isImmutable: boolean;
  private readonly body: Buffer;
  private readonly encodedBodies: readonly EncodedBody[];

  constructor(name: string, body: Buffer, isImmutable: boolean) {
    const extension = extname(name);
    this.contentType = CONTENT_TYPES[extension] ?? 'application/octet-stream';
    this.isImmutable = isImmutable;
    this.body = body;
    this.encodedBodies = ALREADY_COMPRESSED.has(extension) ? [] : encodeBody(body);
  }

  get text(): string {
    return this.body.toString('utf8');
  }

  bodyFor(acceptedEncodings: string): { readonly body: Buffer; readonly encoding: string | null } {
    const accepted = new Set(acceptedEncodings.split(',').map((entry) => entry.split(';')[0].trim()));
    return this.encodedBodies.find(({ encoding }) => accepted.has(encoding)) ?? { body: this.body, encoding: null };
  }
}
