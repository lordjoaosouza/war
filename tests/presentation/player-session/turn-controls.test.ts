import assert from 'node:assert/strict';
import { test } from 'node:test';
import { andre, andresSecondTurn, eventOf, orderFrom } from '../../support/match-scenario.ts';
import { PhoneFixture } from '../../support/phone-fixture.ts';

const attacking = () => andresSecondTurn({ brazil: [andre, 5], congo: [andre, 3], chita: [andre, 1] });

test('attacking starts from an own territory with armies to spare', () => {
  const { controls, selection } = new PhoneFixture(attacking());
  assert.deepEqual([...controls.selectable].toSorted(), ['brazil', 'congo']);
  controls.tap('chita');
  assert.equal(selection.origin.value, null);
  controls.tap('brazil');
  assert.equal(selection.origin.value, 'brazil');
  assert.ok(controls.selectable.has('algeria'));
  controls.tap('brazil');
  assert.equal(selection.origin.value, null);
});

test('tapping an enemy attacks from the strongest neighbor', () => {
  const { controls, selection } = new PhoneFixture(
    andresSecondTurn({ brazil: [andre, 4], egypt: [andre, 6], france: [andre, 2] }),
  );
  controls.tap('algeria');
  assert.equal(selection.origin.value, 'egypt');
  assert.equal(selection.target.value, 'algeria');
});

test('a single possible target is chosen at once', () => {
  const { controls, selection } = new PhoneFixture(
    andresSecondTurn({ australia: [andre, 4], newGuinea: [andre, 1], borneo: [andre, 1] }),
  );
  controls.tap('australia');
  assert.equal(selection.target.value, 'sumatra');
});

test('the dice choice lasts while the attack is the same', () => {
  const { controls, selection } = new PhoneFixture(attacking());
  controls.tap('brazil');
  controls.tap('algeria');
  assert.equal(selection.dice.value, 3);
  selection.chooseDice(1);
  selection.limitDice();
  assert.equal(selection.dice.value, 1);
  selection.chooseTarget('peru');
  assert.equal(selection.dice.value, 3);
});

test('the dice never exceed the armies that can leave', () => {
  const { controls, selection } = new PhoneFixture(attacking());
  controls.tap('congo');
  assert.equal(selection.dice.value, 2);
});

test('after moving in, the attack continues from the conquered territory', () => {
  const match = andresSecondTurn({ brazil: [andre, 5] }, { round: 3 });
  match.board.algeria.armies = 1;
  const phone = new PhoneFixture(match);
  phone.controls.tap('brazil');
  phone.controls.tap('algeria');
  const attackerRollsHigh = [5, 5, 5, 0];
  orderFrom(match, andre, { type: 'attack', from: 'brazil', to: 'algeria', dice: 3 }, () => attackerRollsHigh.shift()!);
  phone.show(match);
  assert.equal(match.phase, 'occupation');
  orderFrom(match, andre, { type: 'occupy', armies: 3 });
  phone.show(match);
  assert.equal(phone.selection.origin.value, 'algeria');
  assert.equal(phone.selection.target.value, null);
});

test('reinforcements respect the armies reserved for a continent', () => {
  const match = andresSecondTurn(
    { brazil: [andre, 1], congo: [andre, 1] },
    { phase: 'reinforcement', pool: { free: 1, byContinent: { southAmerica: 2 } } },
  );
  const { controls, table, draft } = new PhoneFixture(match);
  assert.equal(table.armiesToPlace, 3);
  controls.place('congo', 3);
  assert.equal(draft.armiesOn('congo'), 1);
  controls.place('brazil', 3);
  assert.equal(draft.armiesOn('brazil'), 2);
  assert.equal(table.armiesToPlace, 0);
  controls.place('brazil', -5);
  assert.equal(table.armiesOn('brazil'), 1);
  draft.reset();
});

test('fortifying offers every army that can still move', () => {
  const { controls, selection } = new PhoneFixture(
    andresSecondTurn({ brazil: [andre, 5], peru: [andre, 1], japan: [andre, 4] }, { phase: 'fortification' }),
  );
  assert.deepEqual([...controls.selectable], ['brazil']);
  controls.tap('brazil');
  assert.deepEqual([...controls.selectable], ['peru']);
  controls.tap('peru');
  assert.equal(selection.armies.value, 4);
});

test('nothing can be tapped while the dice roll or in the turn of someone else', () => {
  const match = attacking();
  const phone = new PhoneFixture(match);
  const events = orderFrom(match, andre, { type: 'attack', from: 'brazil', to: 'algeria', dice: 1 });
  phone.scene.rollingBattle.value = eventOf(events, 'battleFought');
  phone.controls.tap('brazil');
  assert.equal(phone.selection.origin.value, null);
  phone.scene.rollingBattle.value = null;
  match.currentPlayerIndex = 1;
  phone.show(match);
  assert.equal(phone.controls.selectable.size, 0);
});
