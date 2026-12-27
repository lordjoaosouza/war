import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Report } from './report.ts';

const BYTES_PER_KILOBYTE = 1024;

export class AssetWriter {
  private readonly folder: string;
  private readonly report: Report;

  constructor(folder: string, report: Report) {
    this.folder = folder;
    this.report = report;
  }

  write(name: string, data: string | Uint8Array): void {
    mkdirSync(this.folder, { recursive: true });
    writeFileSync(join(this.folder, name), data);
    this.report(`${name}  ${(Buffer.byteLength(data) / BYTES_PER_KILOBYTE).toFixed(1)} KB`);
  }
}
