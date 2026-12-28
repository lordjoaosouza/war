import assert from 'node:assert/strict';
import { setImmediate } from 'node:timers/promises';
import { test } from 'node:test';
import { SoundSwitch } from '#presentation/web/board/audio/sound-switch.ts';
import { STORAGE_KEYS } from '#presentation/web/shared/storage/browser-storage.ts';
import { FakeAudioDevice } from '../../support/fake-audio-device.ts';

const MUTED = '1';
const NOT_MUTED = '0';

function installSwitch(remembered: string | null = null) {
  const device = new FakeAudioDevice();
  const page = new EventTarget();
  let saved = remembered;
  const memory = {
    read: (key: string) => (key === STORAGE_KEYS.soundMuted ? saved : null),
    write(_key: string, value: string) {
      saved = value;
      return true;
    },
  };
  const sound = new SoundSwitch(device, page, memory);
  const gesture = async (type: string): Promise<void> => {
    page.dispatchEvent(new Event(type));
    await setImmediate();
  };
  return {
    device,
    sound,
    savedChoice: () => saved,
    clickOnThePage: () => gesture('click'),
    clickOnTheButton: async () => {
      sound.toggle();
      await gesture('click');
    },
    pressTheShortcut: async () => {
      sound.toggle();
      await gesture('keyup');
    },
  };
}

test('until the first gesture the browser keeps the board silent, and the button offers to turn the sound on', () => {
  const { sound } = installSwitch();
  assert.equal(sound.isAudible.value, false);
  assert.equal(sound.isMuted.value, false);
  assert.equal(sound.awaitsGesture.value, true);
});

test('the first click on the button turns the sound on, and never mutes it', async () => {
  const { sound, clickOnTheButton, savedChoice } = installSwitch();
  await clickOnTheButton();
  assert.equal(sound.isAudible.value, true);
  assert.equal(sound.awaitsGesture.value, false);
  assert.equal(savedChoice(), NOT_MUTED);
});

test('the shortcut does the same as the button', async () => {
  const { sound, pressTheShortcut, savedChoice } = installSwitch();
  await pressTheShortcut();
  assert.equal(sound.isAudible.value, true);
  await pressTheShortcut();
  assert.equal(sound.isMuted.value, true);
  assert.equal(savedChoice(), MUTED);
});

test('any click on the page is enough for the sound to begin', async () => {
  const { sound, clickOnThePage } = installSwitch();
  await clickOnThePage();
  assert.equal(sound.isAudible.value, true);
});

test('whoever muted the board finds it muted, with no request for a click', async () => {
  const { sound, clickOnThePage, clickOnTheButton } = installSwitch(MUTED);
  assert.equal(sound.awaitsGesture.value, false);
  await clickOnThePage();
  assert.equal(sound.isAudible.value, false);
  await clickOnTheButton();
  assert.equal(sound.isAudible.value, true);
});

test('a board that the browser silences again asks for another gesture', async () => {
  const { device, sound, clickOnThePage } = installSwitch();
  await clickOnThePage();
  device.change('suspended');
  assert.equal(sound.awaitsGesture.value, true);
});
