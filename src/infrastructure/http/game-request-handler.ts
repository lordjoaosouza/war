import type { IncomingMessage, RequestListener, ServerResponse } from 'node:http';
import { toString as drawQrCode } from 'qrcode';
import { requestOrigin } from './request-origin.ts';
import { applySecurityHeaders } from './security-headers.ts';
import type { StaticSite } from './static-site.ts';
import type { StoredFile } from './stored-file.ts';

const INVITE_CODE_PATH = '/invite.svg';
const ONE_YEAR_CACHE = 'public, max-age=31536000, immutable';

export interface GameRequestHandlerOptions {
  readonly site: StaticSite;
  readonly inviteAddress: () => string | null;
  readonly previewTags: (path: string, origin: string | null) => string;
}

export class GameRequestHandler {
  private readonly site: StaticSite;
  private readonly inviteAddress: () => string | null;
  private readonly previewTags: (path: string, origin: string | null) => string;

  constructor({ site, inviteAddress, previewTags }: GameRequestHandlerOptions) {
    this.site = site;
    this.inviteAddress = inviteAddress;
    this.previewTags = previewTags;
  }

  readonly listener: RequestListener = (request, response) => {
    this.handle(request, response).catch((error: unknown) => {
      console.error('Request failed:', error);
      if (!response.headersSent) response.writeHead(500);
      response.end();
    });
  };

  private async handle(request: IncomingMessage, response: ServerResponse): Promise<void> {
    applySecurityHeaders(response);
    const { method = 'GET', url = '/' } = request;
    if (method !== 'GET' && method !== 'HEAD') return void response.writeHead(405).end();
    const [path] = url.split('?');
    if (path === INVITE_CODE_PATH) return this.sendInviteCode(response);
    const file = this.site.isScreen(path)
      ? this.site.screenWith(this.previewTags(path, requestOrigin(request)))
      : this.site.find(path);
    if (file) return this.sendFile(file, request, response);
    this.sendMissing(response);
  }

  private async sendInviteCode(response: ServerResponse): Promise<void> {
    const address = this.inviteAddress();
    if (!address) return this.sendMissing(response);
    const drawing = await drawQrCode(address, { type: 'svg', margin: 0, errorCorrectionLevel: 'M' });
    response.writeHead(200, { 'Content-Type': 'image/svg+xml', 'Cache-Control': 'no-store' }).end(drawing);
  }

  private sendFile(file: StoredFile, request: IncomingMessage, response: ServerResponse): void {
    const { body, encoding } = file.bodyFor(String(request.headers['accept-encoding'] ?? ''));
    if (encoding) response.setHeader('Content-Encoding', encoding);
    response.setHeader('Vary', 'Accept-Encoding');
    response.setHeader('Cache-Control', file.isImmutable ? ONE_YEAR_CACHE : 'no-cache');
    response.writeHead(200, { 'Content-Type': file.contentType, 'Content-Length': body.length });
    response.end(request.method === 'HEAD' ? undefined : body);
  }

  private sendMissing(response: ServerResponse): void {
    const [status, text] = this.site.isBuilt
      ? [404, 'Page not found.']
      : [503, 'The screens have not been built yet. Run: npm run build'];
    response.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' }).end(text);
  }
}
