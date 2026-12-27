import type { EntryMessages, ScreenMessages } from '../../messages/screen-messages.ts';

export const screen: ScreenMessages = {
  languageName: 'English',
  tagline: 'The die is cast',
  invitation: 'Join the room and play from your phone.',
  loadingFailed: 'The game could not be loaded. Reload the page.',
  crashed: 'This screen stopped working. Reloading.',
  crashedWhileOpening: 'This screen stopped working while opening.',
  reload: 'Reload',
};

export const entry: EntryMessages = {
  play: 'Play',
  openBoard: 'Open the board',
  help: 'The board is the screen for the stream: map, battles and dice, live. To give orders, each person opens Play, on a phone or right here.',
};
