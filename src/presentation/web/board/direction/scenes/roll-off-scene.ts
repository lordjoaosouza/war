import type { MatchView } from '#application/contracts/match-view.ts';
import { SCENE_TIMING } from '#application/pacing/scene-timing.ts';
import type { Roll } from '#domain/match/match-event.ts';
import type { PlayerId } from '#domain/match/match.ts';
import type { Roller } from '../../view/board-view.ts';
import type { Phrase } from '../../../shared/i18n/phrase.ts';
import type { Stage } from '../stage.ts';
import type { Scene } from './scene.ts';

interface RoundTiming {
  readonly pauseMs: number;
  readonly rollMs: number;
  readonly totalMs: number;
}

const FIRST_ROUND: RoundTiming = { pauseMs: 500, rollMs: 1500, totalMs: SCENE_TIMING.rollOffMs };
const TIE_BREAK: RoundTiming = { pauseMs: 250, rollMs: 1050, totalMs: SCENE_TIMING.tieBreakMs };

const CAMERA_FLIGHT_MS = 1800;
const TRAY_HALF_DEPTH = 2.4;
const ARRANGE_MS = 320;
const FADE_MS = 260;

const highestOf = (rolls: readonly Roll[]): number => Math.max(...rolls.map(({ value }) => value));

function openMatch({ view, camera, sounds }: Stage, match: MatchView): void {
  sounds.music.play('advance');
  view.players.value = match.players.map((player) => ({ ...player, territories: 0, armies: 0, cards: 0 }));
  view.stage.value = 'match';
  view.turn.value = null;
  view.round.value = match.round;
  view.nextTradeValue.value = match.nextTradeValue;
  camera.showWorld(CAMERA_FLIGHT_MS);
}

function judge(rollers: readonly Roller[], rolls: readonly Roll[], isLastRound: boolean): Roller[] {
  const highest = highestOf(rolls);
  const values = new Map(rolls.map(({ player, value }) => [player, value]));
  return rollers.map((roller) => {
    const isStillIn = values.get(roller.id) === highest;
    const survivor = isLastRound ? 'won' : 'rolling';
    return { ...roller, value: values.get(roller.id) ?? roller.value, state: isStillIn ? survivor : 'out' };
  });
}

async function rollRound({ board, dice, sounds }: Stage, rolls: readonly Roll[], rollMs: number): Promise<void> {
  const requests = rolls.map(({ player, value }, position) => ({
    value,
    color: board.player(player).color,
    side: position < rolls.length / 2 ? (-1 as const) : (1 as const),
  }));
  await dice.roll(requests, rollMs, (strength) => sounds.dieHit(strength));
}

function verdict({ board }: Stage, rolls: readonly Roll[], dealer: PlayerId, isLastRound: boolean): Phrase {
  const highest = highestOf(rolls);
  const { name } = board.player(dealer);
  return ({ board: { rollOff } }) => (isLastRound ? rollOff.dealer(name, highest) : rollOff.tie(highest));
}

export const rollOffScene: Scene<'dealerChosen'> = async (stage, { rounds, dealer }, { after }) => {
  if (after.stage === 'lobby') return;
  const { view, dice, sounds, wait } = stage;
  openMatch(stage, after.match);
  let rollers: readonly Roller[] = after.match.players.map(({ id, name, color }) => ({
    id,
    name,
    color,
    state: 'rolling',
    value: null,
  }));
  const lane = (player: PlayerId): readonly [number, number] => {
    const position = rollers.findIndex(({ id }) => id === player);
    return [((position + 0.5) / rollers.length - 0.5) * dice.usableWidth, 0];
  };
  view.rollOff.value = { title: ({ board }) => board.rollOff.question, rollers };
  sounds.whoosh();

  for (const [index, rolls] of rounds.entries()) {
    const isFirstRound = index === 0;
    const isLastRound = index === rounds.length - 1;
    const { pauseMs, rollMs, totalMs } = isFirstRound ? FIRST_ROUND : TIE_BREAK;
    dice.clear();
    await wait(pauseMs);
    if (isFirstRound) dice.prepare(TRAY_HALF_DEPTH);
    await rollRound(stage, rolls, rollMs);
    await dice.arrange(rolls.map(({ player }) => lane(player)), ARRANGE_MS);
    rollers = judge(rollers, rolls, isLastRound);
    view.rollOff.value = { title: verdict(stage, rolls, dealer, isLastRound), rollers };
    sounds.whoosh(0.6);
    const highest = highestOf(rolls);
    const beaten = rolls.flatMap(({ value }, position) => (value < highest ? [position] : []));
    const fading = beaten.length ? dice.fade(beaten, FADE_MS) : null;
    await Promise.all([fading, wait(totalMs - pauseMs - rollMs - ARRANGE_MS)]);
  }
  dice.clear();
  view.rollOff.value = null;
};
