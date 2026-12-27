import type { BoardMessages, TurnIncome } from '../../messages/board-messages.ts';
import { list } from './grammar.ts';
import { armies, placed, territories, theContinent, theTerritory } from './world.ts';

function describeIncome({ isFirstRound, total, territories: owned, territoryArmies, bonuses }: TurnIncome): string {
  const sources = [
    `${territories(owned)} ${owned === 1 ? 'dá' : 'dão'} ${territoryArmies}`,
    ...bonuses.map(([id, bonus]) => `${theContinent(id)} dá mais ${bonus}`),
  ];
  const sum = `${armies(total)}: ${list(sources)}`;
  return isFirstRound ? `Na primeira rodada, todos só posicionam. ${sum}` : sum;
}

export const board: BoardMessages = {
  documentTitle: 'War: tabuleiro',
  unsupported:
    'Este navegador não abriu o tabuleiro em 3D. Ligue a aceleração de vídeo nas configurações e recarregue a página.',
  connectionLost: 'Sem conexão com o servidor. Tentando de novo.',
  scoreboard: {
    label: 'Placar',
    round: (round) => `Rodada ${round}`,
    nextTrade: 'Próxima troca',
    left: 'saiu',
    placing: (armiesLeft) => (armiesLeft ? `Reforço: ${armiesLeft} para posicionar` : 'Reforço: tudo no mapa'),
    attacking: 'Hora do ataque',
    occupying: (territory) => `Entrando ${placed('em', territory)}`,
    fortifying: 'Remanejando tropas',
    won: 'Venceu a partida',
  },
  rollOff: {
    question: 'Quem distribui os territórios?',
    dealer: (name, value) => `${name} tirou ${value} e distribui`,
    tie: (value) => `Empate no ${value}: jogam de novo`,
    dealing: 'Um território para cada um, em roda, até acabar o mapa',
  },
  duel: {
    attacksFrom: (territory) => `ataca ${placed('de', territory)}`,
    defends: (territory) => `defende ${theTerritory(territory)}`,
    tie: 'Empate: a defesa vence',
    conquered: (attacker, territory) => `${attacker} toma ${theTerritory(territory)}`,
  },
  trade: {
    title: (name) => `${name} troca cartas`,
    reinforcedHere: '+2 aqui',
  },
  announcements: {
    turn: 'Vez de',
    conquers: (name) => `${name} domina`,
    loses: (name) => `${name} perde`,
    bonusGained: (bonus) => `${armies(bonus)} a mais por rodada`,
    bonusLost: (bonus) => `Acabou o bônus de ${armies(bonus)}`,
    eliminated: 'fora do mapa',
    cardsInherited: (heir, cards, previousOwner) =>
      `${heir} fica com ${cards === 1 ? 'a carta' : `as ${cards} cartas`} de ${previousOwner}`,
    eliminatedBy: (name) => `Obra de ${name}`,
    objectivesDealt: 'Objetivos na mão',
    objectivesHint: 'Cada um recebeu uma ordem secreta. Olhe no seu celular, sem mostrar a ninguém.',
  },
  income: describeIncome,
  absence: {
    droppedOut: (name) => `${name} caiu.`,
    turnPassesIn: 'A vez passa em',
    returnAt: (address) => `Para voltar, abra ${address}`,
  },
  settings: {
    clickForSound: 'Clique para ligar o som',
    soundOn: 'Ligar o som',
    soundOff: 'Desligar o som',
    fullScreen: 'Tela cheia',
    exitFullScreen: 'Sair da tela cheia',
  },
};
