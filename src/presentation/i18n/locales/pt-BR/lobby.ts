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
    missing === 1 ? 'Falta 1 jogador para começar.' : `Faltam ${missing} jogadores para começar.`,
};

export const boardLobby: BoardLobbyMessages = {
  firstIsHost: 'Quem entrar primeiro manda na sala.',
  hostCanStart: (host) => `${host} já pode iniciar a partida pelo celular.`,
  pointTheCamera: 'Aponte a câmera e entre pelo celular',
  codeFor: (address) => `QR code para ${address}`,
  sameNetwork: 'O celular precisa estar no mesmo Wi-Fi deste computador.',
  joinByPhone: 'Entre pelo celular',
  openByAddress: (port) =>
    `Para o QR code aparecer, abra este tabuleiro pelo IP do computador, como em 192.168.0.10:${port}/board.`,
  addressForPhones: 'Os celulares, no mesmo Wi-Fi, usam o mesmo endereço, sem /board.',
  publicLinkOff: 'O link público está desligado: por enquanto, só este computador abre o jogo.',
};

export const joinForm: JoinFormMessages = {
  yourName: 'Seu nome',
  armyColor: 'Cor do seu exército',
  takenColor: (color, owner) => `${color}, já é de ${owner}`,
  roomFull: (maximum) => `A sala está cheia: são no máximo ${maximum} jogadores. Se alguém sair, o formulário volta.`,
};

export const playerLobby: PlayerLobbyMessages = {
  joinRoom: 'Entrar na sala',
  firstToArrive: 'Você é a primeira pessoa aqui: quem entra primeiro manda na sala e inicia a partida.',
  hostIs: (host) => `${host} manda na sala.`,
  roomFor: (people) => (people === 1 ? 'Cabe mais 1 pessoa.' : `Cabem mais ${people} pessoas.`),
  youAreHost: 'Você manda na sala.',
  completeTheTable: (missing) =>
    `${missing === 1 ? 'Falta 1 jogador' : `Faltam ${missing} jogadores`}: convide alguém ou complete com o computador.`,
  startWhenReady: 'Inicie quando quiser.',
  waitingForHost: (host) => `Esperando ${host ?? 'alguém'} iniciar a partida.`,
  startMatch: 'Iniciar a partida',
  yourColor: 'Sua cor',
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
