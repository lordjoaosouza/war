import type { Phase } from '#domain/match/match.ts';
import type { PlayerMessages } from '../../messages/player-messages.ts';
import { list } from './grammar.ts';
import { armies, placed } from './world.ts';

const STEP_NAMES: Readonly<Record<Phase, string>> = {
  reinforcement: 'reforço',
  attack: 'ataque',
  occupation: 'ataque',
  fortification: 'remanejamento',
  finished: 'fim',
};

export const player: PlayerMessages = {
  joining: 'Entrando na sala',
  serverSilent: 'O servidor não respondeu. Tentando de novo.',
  connectionLost: 'Sem conexão. Tentando reconectar.',
  yourTurn: 'Sua vez',
  close: 'Fechar',
  status: {
    matchOver: 'A partida acabou',
    yourTurn: (phase) => `Sua vez: ${STEP_NAMES[phase]}`,
  },
  tabs: { objective: 'Objetivo', cards: 'Cartas', players: 'Jogadores' },
  menu: { rules: 'Regras', leave: 'Sair' },
  opening: {
    lookAt: 'Olhe para',
    theBoard: 'o tabuleiro',
    rollOff: 'Cada um joga um dado. O maior distribui os territórios.',
    deal: 'Os territórios estão sendo distribuídos. Em seguida, seu objetivo secreto aparece aqui.',
  },
  map: {
    opening: 'Abrindo o mapa',
    zoomIn: 'Aproximar',
    zoomOut: 'Afastar',
    unavailable:
      'O mapa em 3D não abriu neste aparelho. Acompanhe pelo tabuleiro e escolha seus territórios por aqui.',
    retry: 'Tentar de novo',
    territoriesToTap: 'Territórios para tocar',
  },
  objectiveSheet: {
    title: 'Seu objetivo secreto',
    reveal: 'Toque para ver',
    privacy: 'Confira se ninguém está olhando sua tela.',
    howToWin:
      'Você vence assim que cumprir o objetivo na sua vez. Ele só aparece para os outros no fim da partida.',
    whenEliminated:
      'Você saiu do mapa, então ele não vale mais nesta partida. Guarde segredo: os outros só veem no fim.',
  },
  handSheet: {
    title: (cards) => (cards ? `Suas cartas: ${cards}` : 'Suas cartas'),
    empty: 'Nenhuma ainda. Conquiste pelo menos um território na sua vez e você ganha uma carta ao encerrar.',
    yours: 'É seu: +2',
    yoursAloud: 'é seu: mais 2 nele',
    anySymbol: 'Vale por qualquer uma',
    notNow: 'Troque na sua vez, no reforço',
    tradeFor: (value) => `Trocar por ${armies(value)}`,
    chooseThree: 'Escolha três que combinem',
    alsoReinforces: (territories) => `Além disso, ${list(territories.map((id) => `mais 2 ${placed('em', id)}`))}.`,
    explanation: (value) =>
      `Combinam três símbolos iguais ou três diferentes, e o coringa completa qualquer trio. O valor sobe a cada troca feita na mesa: a próxima vale ${value}.`,
  },
  playersSheet: {
    title: 'Jogadores',
    territories: 'territórios',
    armies: 'exércitos',
    cards: 'cartas',
    deserted: 'Saiu, só defende',
    absent: 'Caiu, esperando voltar',
    playing: 'Jogando agora',
    you: 'Você',
    standing: (round, nextTradeValue) =>
      `Rodada ${round}. A próxima troca de cartas vale ${armies(nextTradeValue)}.`,
    continentBonus: 'Bônus por continente inteiro',
    leaveWarning:
      'Sair de vez? Seus exércitos ficam no mapa, só na defesa, e não dá para voltar nesta partida.',
    keepPlaying: 'Continuar jogando',
    leaveMatch: 'Sair da partida',
    endWarning: 'Encerrar a partida? Sem você só restam computadores, e a sala reabre com eles.',
    endMatch: 'Encerrar a partida',
  },
};
