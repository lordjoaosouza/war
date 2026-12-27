import { useEffect, useState } from 'preact/hooks';
import type { ObjectiveView } from '#application/contracts/match-view.ts';
import { describeReplacement, objectiveTitle } from '../../../../i18n/messages/objective-phrases.ts';
import { describeObjective } from '../../../shared/i18n/describe-objective.ts';
import { messages } from '../../../shared/i18n/i18n.ts';
import { classNames } from '../../../shared/ui/class-names.ts';
import { useSession } from '../../session/session-context.ts';
import { Sheet } from '../sheet.tsx';
import { ObjectiveProgressList } from './objective-progress-list.tsx';
import './objective-sheet.css';

const HIDES_ITSELF_AFTER_MS = 20_000;

function RevealedOrder({ id, replacement }: ObjectiveView) {
  const { table } = useSession();
  const { objectives } = messages.value;
  return (
    <>
      <strong>{objectiveTitle(objectives, id)}</strong>
      <span>{describeObjective(id, table.self!.id, table.match!.players)}</span>
      {replacement && <em>{describeReplacement(objectives, replacement, table.nameOf)}</em>}
    </>
  );
}

function HiddenOrder() {
  const { reveal, privacy } = messages.value.player.objectiveSheet;
  return (
    <>
      <strong>{reveal}</strong>
      <span>{privacy}</span>
    </>
  );
}

export function ObjectiveSheet() {
  const { table } = useSession();
  const { objective } = table.secrets!;
  const { objectiveSheet } = messages.value.player;
  const [isRevealed, reveal] = useState(false);
  useEffect(() => {
    if (!isRevealed) return;
    const timer = setTimeout(() => reveal(false), HIDES_ITSELF_AFTER_MS);
    return () => clearTimeout(timer);
  }, [isRevealed]);
  return (
    <Sheet title={objectiveSheet.title}>
      <button
        type="button"
        class={classNames('secret-order', isRevealed && 'paper')}
        aria-expanded={isRevealed}
        onClick={() => reveal(!isRevealed)}
      >
        {isRevealed ? <RevealedOrder {...objective} /> : <HiddenOrder />}
      </button>
      {isRevealed && <ObjectiveProgressList progress={objective.progress} />}
      <p class="small-print">{table.self?.eliminated ? objectiveSheet.whenEliminated : objectiveSheet.howToWin}</p>
    </Sheet>
  );
}
