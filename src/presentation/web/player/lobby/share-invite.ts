import { copyText } from '../../shared/ui/copy-text.ts';

const wasDismissed = (error: unknown): boolean => error instanceof DOMException && error.name === 'AbortError';

export type InviteOutcome = 'shared' | 'copied' | 'dismissed';

export async function shareInvite(text: string, url: string): Promise<InviteOutcome> {
  try {
    if (navigator.share) {
      await navigator.share({ title: 'War', text, url });
      return 'shared';
    }
    await copyText(url);
    return 'copied';
  } catch (error) {
    if (!wasDismissed(error)) console.error('The invite could not be shared:', error);
    return 'dismissed';
  }
}
