import { HAND_LIMIT } from '#domain/cards/trade-value.ts';
import type { Phase } from '#domain/match/match.ts';
import { battleSummarizer } from '../../messages/battle-phrases.ts';
import type { TurnMessages } from '../../messages/turn-messages.ts';
import { capitalized, object, plural, subject } from './grammar.ts';
import { armies, inContinent, placed, theTerritory } from './world.ts';

const DOING: Readonly<Record<Phase, string>> = {
  reinforcement: 'Reforço',
  attack: 'Ataque',
  occupation: 'Entrando no território conquistado',
  fortification: 'Remanejamento',
  finished: 'A partida acabou',
};

const summarizeBattle = battleSummarizer({
  conquered: (attacker, territory) =>
    `${subject(attacker)} ${attacker.isReader ? 'tomou' : 'toma'} ${theTerritory(territory)}`,
  eachLostOne: 'Cada lado perde 1',
  lost: (person, armiesLost) => `${subject(person)} perde ${armiesLost}`,
  bothLost: (attacker, attackLosses, defender, defenseLosses) =>
    `${subject(attacker)} perde ${attackLosses} e ${object(defender)} perde ${defenseLosses}`,
  withTieRule: (summary) => `${summary}. Empate é da defesa`,
});

export const turn: TurnMessages = {
  endTurn: 'Encerrar a vez',
  steps: { label: 'Etapas da vez', reinforcement: 'Reforço', attack: 'Ataque', fortification: 'Remanejamento' },
  counter: { decrease: 'Menos um', increase: 'Mais um' },
  battle: {
    versus: 'contra',
    rolling: 'Dados rolando',
    dieToRoll: 'a jogar',
    dieRolling: 'rolando',
    summary: summarizeBattle,
  },
  waiting: {
    turnOf: (name) => `Vez de ${name}`,
    doing: (phase) => DOING[phase],
    won: (winner) => `${subject(winner)} venceu a guerra`,
    droppedOut: (name) => `${name} caiu.`,
    turnPassesIn: 'Se não voltar, a vez passa em',
    playingBefore: (names) => `Antes de você: ${names.join(', ')}`,
    youAreNext: 'Você joga em seguida',
    eliminated: 'Seu exército saiu do mapa. Dá para acompanhar até o fim, e na próxima partida você volta.',
  },
  computersOnly: {
    title: 'Só restam computadores',
    whatNow: 'Seu exército saiu do mapa. Assista até o fim ou inicie outra partida agora.',
    startAnother: 'Iniciar outra partida',
  },
  reinforcement: {
    tradeFirst: 'Primeiro, troque três cartas',
    tradeIsMandatory: (value) => `Com ${HAND_LIMIT} cartas na mão, a troca é obrigatória. Ela vale ${armies(value)}.`,
    chooseCards: 'Escolher cartas',
    place: (count) => `Posicione ${armies(count)}`,
    allPlaced: 'Tudo posicionado',
    destinations: (anywhere, byContinent) =>
      [
        ...(anywhere > 0 ? [`${anywhere} onde quiser`] : []),
        ...byContinent.map(([id, count]) => `${count} só ${inContinent(id)}`),
      ].join(', '),
    armiesIn: (territory) => `Exércitos ${placed('em', territory)}`,
    removeOne: 'Tirar um',
    addOne: 'Pôr mais um',
    placeAll: 'Pôr todos aqui',
    all: 'Todos',
    howToPlace: 'Toque num território seu. Cada toque põe um exército.',
    firstRound: 'Na primeira rodada ninguém ataca.',
    tradeCards: (value) => `Trocar cartas: +${value}`,
    startAttacking: 'Ir para o ataque',
  },
  attack: {
    chooseOrigin: 'De onde você ataca?',
    howToChooseOrigin: 'Toque num território aceso. Só ataca quem tem 2 exércitos ou mais.',
    impossible: 'Sem ataque possível',
    whyImpossible: 'Nenhum território seu tem 2 exércitos e um vizinho inimigo.',
    fortify: 'Remanejar',
    origin: (territory, count) => `${capitalized(placed('de', territory))}, com ${count}`,
    chooseTarget: 'Quem você ataca?',
    changeOrigin: 'Outra origem',
    chooseDice: 'Quantos dados você joga?',
    diceLabel: 'Quantos dados jogar',
    dice: (count) => plural(count, 'dado', 'dados'),
    changeTarget: 'Outro alvo',
    attack: 'Atacar',
    attackAgain: 'Atacar de novo',
  },
  occupation: {
    conquered: (territory) => `Você tomou ${theTerritory(territory)}`,
    howMany: 'Quantos exércitos entram?',
    conqueredAndHowMany: (territory) => `Você tomou ${theTerritory(territory)}. Quantos entram?`,
  },
  fortification: {
    question: 'Quer remanejar tropas?',
    howTo: 'Toque no território de onde elas saem. Cada exército anda uma vez, para um vizinho seu.',
    nothingToMove: 'Nada para remanejar',
    whyNothing: 'Nenhum exército pode sair do lugar agora.',
    undo: 'Desfazer',
    origin: (territory, maximum) => `${capitalized(placed('de', territory))}, até ${maximum}`,
    chooseDestination: 'Para onde vão?',
    route: (from, to) => `${capitalized(placed('de', from))} ${placed('a', to)}`,
    armiesToMove: 'Exércitos para remanejar',
    all: 'Todos',
    changeOrigin: 'Outra origem',
    changeDestination: 'Outro destino',
    move: (count) => `Remanejar ${count}`,
  },
};
