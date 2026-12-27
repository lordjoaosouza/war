import type {
  BoardLobbyMessages,
  JoinFormMessages,
  LateArrivalMessages,
  LobbyMessages,
  PlayerLobbyMessages,
} from '../../messages/lobby-messages.ts';

export const lobby: LobbyMessages = {
  host: 'manda na sala',
  you: 'você',
  offline: 'caiu',
  waitingForPlayers: (missing) =>
    missing === 1 ? 'Falta 1 pessoa para começar.' : `Faltam ${missing} pessoas para começar.`,
};

export const boardLobby: BoardLobbyMessages = {
  firstIsHost: 'Quem entrar primeiro manda na sala.',
  hostCanStart: (host) => `${host} já pode iniciar a partida pelo celular.`,
  howToJoin: 'Aponte a câmera e entre pelo celular',
  codeFor: (address) => `QR code para ${address}`,
  publicLinkOff: 'O link público está desligado: por enquanto, só este computador abre o jogo.',
};

export const joinForm: JoinFormMessages = {
  yourName: 'Seu nome',
  armyColor: 'Cor do seu exército',
  takenColor: (color, owner) => `${color}, já é de ${owner}`,
  roomFull: (maximum) => `A sala está cheia: são no máximo ${maximum} pessoas. Se alguém sair, o formulário volta.`,
};

export const playerLobby: PlayerLobbyMessages = {
  joinRoom: 'Entrar na sala',
  firstToArrive: 'Você é a primeira pessoa aqui: quem entra primeiro manda na sala e inicia a partida.',
  hostAndSeats: (host, taken, total) => `${host} manda na sala. ${taken} de ${total} lugares ocupados.`,
  youAreHost: 'Você manda na sala.',
  startWhenReady: 'Comece quando todo mundo estiver aqui.',
  waitingForHost: (host) => `Esperando ${host ?? 'alguém'} iniciar a partida.`,
  startMatch: 'Iniciar partida',
  yourColor: 'Sua cor',
  leaveRoom: 'Sair da sala',
  invite: 'Convidar alguém',
  linkCopied: 'Link copiado',
};

export const lateArrival: LateArrivalMessages = {
  matchRunning: (round) =>
    `A partida já começou e está na rodada ${round}. Quando ela acabar, dá para entrar na próxima por aqui.`,
  isItYou: 'É você que caiu?',
  returnAs: (name) => `Voltar como ${name}`,
  everyoneIsTold: 'Todos na mesa ficam sabendo quando alguém assume um lugar.',
  atTheTable: 'Na mesa',
};
