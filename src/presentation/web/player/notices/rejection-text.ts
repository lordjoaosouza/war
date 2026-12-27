import { describeViolation } from '../../../i18n/messages/violation-phrases.ts';
import { messages } from '../../shared/i18n/i18n.ts';
import type { PlayerSession } from '../session/player-session.ts';

export interface NoticeText {
  readonly key: number;
  readonly text: string;
}

export function rejectionText({ connection, table }: PlayerSession): NoticeText | null {
  const rejection = connection.rejection.value;
  if (!rejection) return null;
  const { violation, receivedAt } = rejection;
  return { key: receivedAt, text: describeViolation(messages.value.violations, violation, table.nameOf) };
}
