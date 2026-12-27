import assert from 'node:assert/strict';
import { test } from 'node:test';
import { COMPUTER_LEVELS } from '#application/computer/computer-level.ts';
import type { ViolationCode, ViolationOf } from '#application/contracts/violation.ts';
import { CONTINENT_IDS } from '#domain/board/continents.ts';
import { TERRITORY_IDS } from '#domain/board/territories.ts';
import type { ObjectiveReplacement } from '#domain/match/objectives/active-objective.ts';
import type { BattleFought } from '#domain/match/match-event.ts';
import { OBJECTIVES } from '#domain/objectives/objective-catalog.ts';
import { LOCALES, matchLocale } from '#presentation/i18n/locale.ts';
import {
  describeReplacement,
  objectiveDescription,
  objectiveTitle,
} from '#presentation/i18n/messages/objective-phrases.ts';
import { describeViolation } from '#presentation/i18n/messages/violation-phrases.ts';
import { webMessagesFor } from '#presentation/i18n/web-messages-for.ts';

const VIOLATIONS: { readonly [Code in ViolationCode]: ViolationOf<Code> } = {
  playerCount: { code: 'playerCount', minimum: 3, maximum: 6 },
  repeatedColor: { code: 'repeatedColor' },
  notInMatch: { code: 'notInMatch' },
  matchOver: { code: 'matchOver' },
  notYourTurn: { code: 'notYourTurn', currentPlayer: 'andre' },
  placeArmiesFirst: { code: 'placeArmiesFirst' },
  timeToAttack: { code: 'timeToAttack' },
  occupyFirst: { code: 'occupyFirst' },
  attacksAreOver: { code: 'attacksAreOver' },
  territoryNotYours: { code: 'territoryNotYours', territory: 'middleEast' },
  territoryAlreadyYours: { code: 'territoryAlreadyYours', territory: 'brazil' },
  cardsNotInHand: { code: 'cardsNotInHand' },
  invalidSet: { code: 'invalidSet' },
  tradeBeforePlacing: { code: 'tradeBeforePlacing', handLimit: 5 },
  tradeRequired: { code: 'tradeRequired', handLimit: 5 },
  nothingLeftToPlace: { code: 'nothingLeftToPlace' },
  onlyInContinents: { code: 'onlyInContinents', continents: ['asia', 'oceania'] },
  tooManyToPlace: { code: 'tooManyToPlace' },
  nothingPlacedHere: { code: 'nothingPlacedHere' },
  tooManyToWithdraw: { code: 'tooManyToWithdraw' },
  armiesLeftToPlace: { code: 'armiesLeftToPlace', armies: 1 },
  notNeighbors: { code: 'notNeighbors', from: 'middleEast', to: 'brazil' },
  guardMustStay: { code: 'guardMustStay', territory: 'egypt' },
  invalidDice: { code: 'invalidDice' },
  occupationRange: { code: 'occupationRange', minimum: 1, maximum: 3 },
  moveOnlyBetweenNeighbors: { code: 'moveOnlyBetweenNeighbors' },
  noArmyCanLeave: { code: 'noArmyCanLeave', territory: 'egypt' },
  tooManyToMove: { code: 'tooManyToMove', maximum: 2 },
  nothingToUndo: { code: 'nothingToUndo' },
  matchAlreadyStarted: { code: 'matchAlreadyStarted' },
  nameRequired: { code: 'nameRequired' },
  nameTaken: { code: 'nameTaken', name: 'André' },
  roomFull: { code: 'roomFull', maximum: 6 },
  colorTaken: { code: 'colorTaken' },
  seatUnavailable: { code: 'seatUnavailable' },
  playerAlreadyBack: { code: 'playerAlreadyBack', player: 'andre' },
  onlyHostDecides: { code: 'onlyHostDecides' },
  notEnoughPlayers: { code: 'notEnoughPlayers', minimum: 3 },
  noMatchRunning: { code: 'noMatchRunning' },
  waitForBoard: { code: 'waitForBoard' },
};

const LEAKED_VALUE = /undefined|null|NaN|\[object/;

const assertSentence = (text: string): void => {
  assert.match(text, /^\p{Lu}.*\.$/u);
  assert.doesNotMatch(text, LEAKED_VALUE);
};

const nameOf = (): string => 'André';

const battle: BattleFought = {
  type: 'battleFought',
  player: 'andre',
  defender: 'beto',
  from: 'brazil',
  to: 'algeria',
  attack: [5, 3],
  defense: [5, 1],
  attackLosses: 1,
  defenseLosses: 1,
  conquered: false,
  sameRouteAsBefore: false,
};

for (const locale of LOCALES) {
  const messages = webMessagesFor(locale);

  test(`${locale}: every refusal is a full sentence`, () => {
    for (const violation of Object.values(VIOLATIONS))
      assertSentence(describeViolation(messages.violations, violation, nameOf));
  });

  test(`${locale}: every territory and every continent has a name of its own`, () => {
    const names = [
      ...TERRITORY_IDS.map((id) => messages.world.territory(id)),
      ...CONTINENT_IDS.map((id) => messages.world.continent(id)),
    ];
    assert.equal(new Set(names).size, TERRITORY_IDS.length + CONTINENT_IDS.length);
  });

  test(`${locale}: the signs on the map spell the same names`, () => {
    const { mapLabels, territory, continent } = messages.world;
    for (const id of TERRITORY_IDS) assert.equal(mapLabels.territory(id).join(' '), territory(id));
    for (const id of CONTINENT_IDS) assert.equal(mapLabels.continent(id).join(' '), continent(id));
  });

  test(`${locale}: every objective has a title and an order`, () => {
    for (const { id } of OBJECTIVES) {
      assert.doesNotMatch(objectiveTitle(messages.objectives, id), LEAKED_VALUE);
      assertSentence(objectiveDescription(messages.objectives, id, null));
      assertSentence(objectiveDescription(messages.objectives, id, 'Beto'));
    }
  });

  test(`${locale}: every level of the computer has a name and a description of its own`, () => {
    const { levelName, describeLevel, playsAt } = messages.computer;
    for (const text of [levelName, describeLevel, playsAt])
      assert.equal(new Set(COMPUTER_LEVELS.map(text)).size, COMPUTER_LEVELS.length);
    for (const text of [describeLevel, playsAt]) COMPUTER_LEVELS.map(text).forEach(assertSentence);
  });

  test(`${locale}: a replaced objective says why`, () => {
    const replacements: readonly ObjectiveReplacement[] = [
      { reason: 'ownColor' },
      { reason: 'colorNotPlaying' },
      { reason: 'eliminatedByAnother', by: 'andre' },
      { reason: 'eliminatedByAnother', by: null },
    ];
    const texts = replacements.map((replacement) => describeReplacement(messages.objectives, replacement, nameOf));
    texts.forEach(assertSentence);
    assert.equal(new Set(texts).size, replacements.length);
  });
}

test('the summary of a tied battle reminds whose ties are', () => {
  const describe = (player: string) => ({ name: 'Beto', isReader: player === 'andre' });
  assert.equal(
    webMessagesFor('en').turn.battle.summary(battle, describe),
    'Each side loses 1. Ties go to the defense',
  );
  assert.equal(
    webMessagesFor('pt-BR').turn.battle.summary({ ...battle, attackLosses: 2, defenseLosses: 0 }, describe),
    'Você perde 2. Empate é da defesa',
  );
});

test('the income adds up in both languages', () => {
  const income = {
    isFirstRound: false,
    total: 14,
    territories: 14,
    territoryArmies: 7,
    bonuses: [['asia', 7]],
  } as const;
  assert.equal(webMessagesFor('en').board.income(income), '14 armies: 14 territories give 7 and Asia gives 7 more');
  assert.equal(
    webMessagesFor('pt-BR').board.income(income),
    '14 exércitos: 14 territórios dão 7 e a Ásia dá mais 7',
  );
});

test('the averages follow the decimal mark of each language', () => {
  const award = { kind: 'luckiestDice', player: 'andre', average: 4.5 } as const;
  assert.equal(webMessagesFor('en').ceremony.awards.detail(award), 'average roll of 4.50');
  assert.equal(webMessagesFor('pt-BR').ceremony.awards.detail(award), 'média de 4,50 nos dados');
});

test('the language follows what the device prefers', () => {
  assert.equal(matchLocale(['pt-PT', 'en']), 'pt-BR');
  assert.equal(matchLocale(['fr-FR', 'en-GB']), 'en');
  assert.equal(matchLocale(['fr-FR']), 'en');
});
