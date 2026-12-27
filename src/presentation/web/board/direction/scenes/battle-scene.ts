import { battleTiming, type BattleTiming } from '#application/pacing/scene-timing.ts';
import type { TerritoryId } from '#domain/board/territories.ts';
import type { BattleFought } from '#domain/match/match-event.ts';
import type { PlayerId } from '#domain/match/match.ts';
import type { Duel, DuelRole, DuelSide } from '../../view/board-view.ts';
import type { Phrase } from '../../../shared/i18n/phrase.ts';
import type { Stage } from '../stage.ts';
import type { Scene } from './scene.ts';

const TRAY_HALF_DEPTH = 3.9;
const COLUMN_X = 2.05;
const ROW_GAP = 2.3;
const ROWS_SHIFT = 0.3;
const ARRANGE_HEADSTART_MS = 60;
const FADE_UNPAIRED_MS = 250;
const FADE_CONQUERED_MS = 380;
const CONQUEST_SHAKE = 0.9;

const tieNotice: Phrase = ({ board }) => board.duel.tie;

function sideOf({ board }: Stage, player: PlayerId, territory: TerritoryId): DuelSide {
  const { name, color } = board.player(player);
  return { name, color, territory, armies: board.armiesOn(territory), lost: 0 };
}

function updateDuel({ view }: Stage, update: (duel: Duel) => Duel): void {
  if (view.duel.value) view.duel.value = update(view.duel.value);
}

function openDuel(stage: Stage, { player, defender, from, to }: BattleFought): void {
  const { view, dice, sounds, battlefield, announcer } = stage;
  const key = `${from}>${to}`;
  const isSameRoute = view.duel.value?.key === key;
  const attack = sideOf(stage, player, from);
  if (view.turn.value) view.turn.value = { ...view.turn.value, player, phase: 'attack', target: null };
  announcer.silence();
  view.duel.value = { key, attack, defense: sideOf(stage, defender, to), notice: null };
  dice.clear();
  if (!isSameRoute) sounds.whoosh();
  battlefield.enter(from, to, attack.color, isSameRoute);
}

async function rollDice({ board, dice, sounds }: Stage, battle: BattleFought, { rollMs }: BattleTiming): Promise<void> {
  const attackColor = board.player(battle.player).color;
  const defenseColor = board.player(battle.defender).color;
  dice.prepare(TRAY_HALF_DEPTH);
  await dice.roll(
    [
      ...battle.attack.map((value) => ({ value, color: attackColor, side: -1 as const })),
      ...battle.defense.map((value) => ({ value, color: defenseColor, side: 1 as const })),
    ],
    rollMs,
    (strength) => sounds.dieHit(strength),
  );
}

async function lineUpDice({ dice, wait }: Stage, battle: BattleFought, { alignMs }: BattleTiming): Promise<void> {
  const { attack, defense } = battle;
  const rows = Math.max(attack.length, defense.length);
  const pairs = Math.min(attack.length, defense.length);
  const depthOf = (row: number): number => (row - (rows - 1) / 2) * ROW_GAP + ROWS_SHIFT;
  const places = [
    ...attack.map((_, row) => [-COLUMN_X, depthOf(row)] as const),
    ...defense.map((_, row) => [COLUMN_X, depthOf(row)] as const),
  ];
  await Promise.all([dice.arrange(places, alignMs - ARRANGE_HEADSTART_MS), wait(alignMs)]);
  const isUnpaired = (die: number): boolean => (die < attack.length ? die : die - attack.length) >= pairs;
  const unpaired = [...places.keys()].filter(isUnpaired);
  if (unpaired.length) void dice.fade(unpaired, FADE_UNPAIRED_MS);
}

function loseArmy(stage: Stage, battle: BattleFought, loser: DuelRole, isTied: boolean): void {
  const { board, world, sounds } = stage;
  const [fallen, enemy] = loser === 'defense' ? [battle.to, battle.from] : [battle.from, battle.to];
  sounds.pairLost(loser);
  world.lose(fallen, 1, enemy);
  updateDuel(stage, (duel) => {
    const side = duel[loser];
    return {
      ...duel,
      [loser]: { ...side, armies: side.armies - 1, lost: side.lost + 1 },
      notice: isTied ? tieNotice : null,
    };
  });
  board.change(fallen, -1);
}

async function comparePairs(stage: Stage, battle: BattleFought, { comparePairMs }: BattleTiming): Promise<void> {
  const { dice, wait } = stage;
  const { attack, defense } = battle;
  const pairs = Math.min(attack.length, defense.length);
  for (let pair = 0; pair < pairs; pair++) {
    const attackWins = attack[pair] > defense[pair];
    loseArmy(stage, battle, attackWins ? 'defense' : 'attack', attack[pair] === defense[pair]);
    const attackDie = pair;
    const defenseDie = attack.length + pair;
    const [winner, loser] = attackWins ? [attackDie, defenseDie] : [defenseDie, attackDie];
    await Promise.all([dice.compare(winner, loser, comparePairMs), wait(comparePairMs)]);
  }
}

function conquer(stage: Stage, { player, to }: BattleFought): Phrase {
  const { board, world, sounds, movements } = stage;
  const { name } = board.player(player);
  sounds.territoryConquered();
  world.shake(CONQUEST_SHAKE);
  movements.track(world.paint(to, null, { durationMs: FADE_CONQUERED_MS }));
  board.vacate(to);
  return (messages) => messages.board.duel.conquered(name, to);
}

function showOutcome(stage: Stage, battle: BattleFought): void {
  if (!battle.defenseLosses) stage.sounds.defenseHeld();
  const notice = battle.conquered ? conquer(stage, battle) : stage.announcer.phraseFor<'battleFought'>(battle);
  updateDuel(stage, (duel) => ({ ...duel, notice }));
}

export const battleScene: Scene<'battleFought'> = async (stage, battle) => {
  const timing = battleTiming(battle.sameRouteAsBefore);
  openDuel(stage, battle);
  await stage.wait(timing.aimMs);
  await rollDice(stage, battle, timing);
  await lineUpDice(stage, battle, timing);
  await comparePairs(stage, battle, timing);
  showOutcome(stage, battle);
  await stage.wait(timing.aftermathMs);
};
