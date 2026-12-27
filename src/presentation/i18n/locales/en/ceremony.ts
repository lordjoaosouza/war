import type { VictoryReason } from '#domain/match/match.ts';
import type { Award } from '#domain/match/results/awards.ts';
import type { AwardMessages, CeremonyMessages } from '../../messages/ceremony-messages.ts';
import { average, ordinal, plural, verb } from './grammar.ts';
import { territories } from './world.ts';

const AWARD_TITLES: Readonly<Record<Award['kind'], string>> = {
  steamroller: 'Steamroller',
  wall: 'Stone wall',
  luckiestDice: 'Lucky dice',
  unluckiestDice: 'Unlucky dice',
};

const OBJECTIVE_INTRODUCTIONS: Readonly<Record<VictoryReason, string>> = {
  objective: 'Objective accomplished: ',
  domination: 'Conquered the whole map. The objective was ',
  walkover: 'Everyone else left. The objective was ',
};

function describeAward(award: Award): string {
  if (award.kind === 'steamroller') return `${territories(award.conquests)} conquered`;
  if (award.kind === 'wall') return `${plural(award.attackersRepelled, 'army', 'armies')} stopped in defense`;
  return `average roll of ${average(award.average)}`;
}

const awards: AwardMessages = { title: (kind) => AWARD_TITLES[kind], detail: describeAward };

export const ceremony: CeremonyMessages = {
  victory: (winner, reason) => (reason === 'walkover' ? `${verb(winner, 'keep')} the map` : 'won the war'),
  objectiveIntroduction: (reason) => OBJECTIVE_INTRODUCTIONS[reason],
  place: ordinal,
  yourPlace: (position) => `You finished in ${ordinal(position)} place.`,
  you: 'You',
  howItEnded: 'How it ended',
  awards,
  nextRoom: {
    opensIn: 'New room in',
    alreadyIn: 'Already in the next one:',
    firstIsHost: 'The first to join is the host of the next match.',
  },
  nextMatchIn: 'Next match in',
  joinNextMatch: 'Join the next match',
  youHostNext: 'You joined first: you start the next match.',
  nextHost: (host) => `You are in. ${host} is the host of the next room.`,
  hostAlreadyIn: (host) => `${host} is already in and is the host of the next room.`,
};
