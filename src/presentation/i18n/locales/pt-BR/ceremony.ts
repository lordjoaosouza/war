import type { VictoryReason } from '#domain/match/match.ts';
import type { Award } from '#domain/match/results/awards.ts';
import type { AwardMessages, CeremonyMessages } from '../../messages/ceremony-messages.ts';
import { average, plural } from './grammar.ts';

const AWARD_TITLES: Readonly<Record<Award['kind'], string>> = {
  steamroller: 'Rolo compressor',
  wall: 'Muralha',
  luckiestDice: 'Pé-quente',
  unluckiestDice: 'Pé-frio',
};

const OBJECTIVE_INTRODUCTIONS: Readonly<Record<VictoryReason, string>> = {
  objective: 'Objetivo cumprido: ',
  domination: 'Dominou o mapa inteiro. O objetivo era ',
  walkover: 'Todos os outros saíram. O objetivo era ',
};

function describeAward(award: Award): string {
  if (award.kind === 'steamroller')
    return plural(award.conquests, 'território conquistado', 'territórios conquistados');
  if (award.kind === 'wall')
    return `${plural(award.attackersRepelled, 'exército barrado', 'exércitos barrados')} na defesa`;
  return `média de ${average(award.average)} nos dados`;
}

const awards: AwardMessages = { title: (kind) => AWARD_TITLES[kind], detail: describeAward };

export const ceremony: CeremonyMessages = {
  victory: (_winner, reason) => (reason === 'walkover' ? 'fica com o mapa' : 'venceu a guerra'),
  objectiveIntroduction: (reason) => OBJECTIVE_INTRODUCTIONS[reason],
  place: (position) => `${position}º`,
  yourPlace: (position) => `Você ficou em ${position}º lugar.`,
  you: 'Você',
  howItEnded: 'Como terminou',
  awards,
  nextRoom: {
    opensIn: 'Sala nova em',
    alreadyIn: 'Já entraram na próxima:',
    firstIsHost: 'O primeiro a entrar manda na próxima partida.',
  },
  nextMatchIn: 'Próxima partida em',
  joinNextMatch: 'Entrar na próxima partida',
  youHostNext: 'Você entrou primeiro: a próxima partida é você quem inicia.',
  nextHost: (host) => `Você está dentro. ${host} manda na próxima sala.`,
  hostAlreadyIn: (host) => `${host} já entrou e manda na próxima sala.`,
};
