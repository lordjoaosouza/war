import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { RoomEvent } from '#application/contracts/room-event.ts';
import type { BattleFought } from '#domain/match/match-event.ts';
import type { PlayerId } from '#domain/match/match.ts';
import type { Locale } from '#presentation/i18n/locale.ts';
import { narrate } from '#presentation/i18n/messages/narration-phrases.ts';
import { webMessagesFor } from '#presentation/i18n/web-messages-for.ts';

const NAMES: Readonly<Record<PlayerId, string>> = { andre: 'André', beto: 'Beto' };

const describeFor = (reader: PlayerId | null) => (player: PlayerId) => ({
  name: NAMES[player],
  isReader: player === reader,
});

const read = (locale: Locale, event: RoomEvent, reader: PlayerId | null = null): string | null =>
  narrate(webMessagesFor(locale).narration, event, describeFor(reader));

const battle = (changes: Partial<BattleFought> = {}): BattleFought => ({
  type: 'battleFought',
  player: 'andre',
  defender: 'beto',
  from: 'algeria',
  to: 'middleEast',
  attack: [6, 5],
  defense: [4, 3],
  attackLosses: 0,
  defenseLosses: 2,
  conquered: false,
  sameRouteAsBefore: false,
  ...changes,
});

test('the board tells every play with the name of who made it', () => {
  const placed: RoomEvent = { type: 'armiesPlaced', player: 'andre', territory: 'brazil', armies: 3 };
  assert.equal(read('en', placed), 'André places 3 armies in Brazil');
  assert.equal(read('pt-BR', placed), 'André põe 3 exércitos no Brasil');

  const moved: RoomEvent = { type: 'armiesMoved', player: 'beto', from: 'algeria', to: 'middleEast', armies: 1 };
  assert.equal(read('en', moved), 'Beto moves 1 army from Algeria to the Middle East');
  assert.equal(read('pt-BR', moved), 'Beto leva 1 exército da Argélia ao Oriente Médio');
});

test('a phone speaks to its owner', () => {
  const traded: RoomEvent = {
    type: 'cardsTraded',
    player: 'andre',
    cards: ['brazil', 'peru', 'alaska'],
    armies: 4,
    reinforced: [],
  };
  assert.equal(read('en', traded, 'andre'), 'You trade three cards for 4 armies');
  assert.equal(read('en', traded, 'beto'), 'André trades three cards for 4 armies');
  assert.equal(read('pt-BR', traded, 'andre'), 'Você troca três cartas por 4 exércitos');

  assert.equal(read('en', battle(), 'beto'), 'André attacks the Middle East and you lose 2 armies');
  assert.equal(read('pt-BR', battle(), 'beto'), 'André ataca o Oriente Médio e você perde 2 exércitos');
});

test('each outcome of a battle has its own sentence', () => {
  assert.equal(read('en', battle({ conquered: true })), 'André takes the Middle East from Beto');
  assert.equal(read('pt-BR', battle({ conquered: true })), 'André toma o Oriente Médio de Beto');

  const held = battle({ attackLosses: 2, defenseLosses: 0 });
  assert.equal(read('en', held), 'Beto holds the Middle East without losing anyone');
  assert.equal(read('en', held, 'beto'), 'You hold the Middle East without losing anyone');

  const even = battle({ attackLosses: 1, defenseLosses: 1 });
  assert.equal(read('en', even), 'Both sides lose: 1 in the attack, 1 in the defense');
  assert.equal(read('pt-BR', even), 'Os dois lados perdem: 1 no ataque, 1 na defesa');
});

test('departures do not guess how anyone prefers to be called', () => {
  const deserted: RoomEvent = { type: 'playerDeserted', player: 'beto' };
  assert.equal(read('en', deserted), 'Beto left the match. Their armies stay on the map, only defending');
  assert.equal(read('en', deserted, 'beto'), 'You left the match. Your armies stay on the map, only defending');
});

test('what needs no sentence stays silent', () => {
  assert.equal(read('en', { type: 'phaseStarted', player: 'andre', phase: 'attack' }), null);
});
