import type { ObjectiveProgress } from '#domain/match/objectives/objective-progress.ts';
import { describeProgress } from '../../../../i18n/messages/objective-phrases.ts';
import { messages } from '../../../shared/i18n/i18n.ts';
import { ProgressScale } from '../../../shared/ui/progress-scale.tsx';
import { useSession } from '../../session/session-context.ts';
import './objective-progress-list.css';

export interface ObjectiveProgressListProps {
  readonly progress: readonly ObjectiveProgress[];
}

function ProgressItem({ item }: { readonly item: ObjectiveProgress }) {
  const { table } = useSession();
  const { objectives } = messages.value;
  const label = describeProgress(objectives, item, table.nameOf);
  if (item.kind === 'elimination')
    return (
      <li>
        <span>{label}</span>
        <b>{item.territoriesLeft}</b>
      </li>
    );
  const { current, target } = item;
  return (
    <li>
      <span>{label}</span>
      <b>{objectives.tally(current, target)}</b>
      <ProgressScale current={current} target={target} label={label} />
    </li>
  );
}

export function ObjectiveProgressList({ progress }: ObjectiveProgressListProps) {
  return (
    <ul class="progress">
      {progress.map((item, position) => (
        <ProgressItem key={position} item={item} />
      ))}
    </ul>
  );
}
