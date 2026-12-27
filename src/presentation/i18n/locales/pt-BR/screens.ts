import type { EntryMessages, ScreenMessages } from '../../messages/screen-messages.ts';

export const screen: ScreenMessages = {
  languageName: 'Português',
  tagline: 'A sorte está lançada',
  invitation: 'Entre na sala e jogue pelo celular.',
  loadingFailed: 'Não consegui carregar o jogo. Recarregue a página.',
  crashed: 'Esta tela travou. Recarregando.',
  crashedWhileOpening: 'Esta tela travou ao abrir.',
  reload: 'Recarregar',
};

export const entry: EntryMessages = {
  play: 'Jogar',
  openBoard: 'Abrir o tabuleiro',
  help: 'O tabuleiro é a tela da transmissão: mapa, batalhas e dados ao vivo. Para comandar, cada pessoa entra em Jogar, no celular ou aqui mesmo.',
};
