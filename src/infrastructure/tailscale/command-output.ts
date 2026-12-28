import type { ChildProcess } from 'node:child_process';

const TAILSCALE_LINK = /https:\/\/login\.tailscale\.com\/\S+/;

export class CommandOutput {
  private readonly onLink: (link: string) => void;
  private content = '';
  private hasAnnouncedLink = false;

  constructor(process: ChildProcess, onLink: (link: string) => void) {
    this.onLink = onLink;
    process.stdout?.on('data', (chunk) => this.read(String(chunk)));
    process.stderr?.on('data', (chunk) => this.read(String(chunk)));
  }

  get text(): string {
    return this.content.trim();
  }

  private read(chunk: string): void {
    this.content += chunk;
    const link = TAILSCALE_LINK.exec(this.content)?.[0];
    if (!link || this.hasAnnouncedLink) return;
    this.hasAnnouncedLink = true;
    this.onLink(link);
  }
}
