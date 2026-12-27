import type { RoomEventOf } from '#application/contracts/room-event.ts';
import { SCENE_TIMING } from '#application/pacing/scene-timing.ts';
import type { ContinentId } from '#domain/board/continents.ts';
import type { TurnIncome } from '../../../../i18n/messages/board-messages.ts';
import type { Scene } from './scene.ts';

function incomeOf(event: RoomEventOf<'turnStarted'>, territories: number): TurnIncome {
  const { round, territoryArmies, continentArmies } = event;
  const bonuses = Object.entries(continentArmies) as [ContinentId, number][];
  const total = bonuses.reduce((sum, [, bonus]) => sum + bonus, territoryArmies);
  return { isFirstRound: round === 1, total, territories, territoryArmies, bonuses };
}

export const turnScene: Scene<'turnStarted'> = (stage, event) => {
  const { view, board, battlefield, announcer, sounds } = stage;
  battlefield.leave();
  const { name, color, territories } = board.player(event.player);
  view.round.value = event.round;
  view.turn.value = {
    player: event.player,
    phase: 'reinforcement',
    pool: { free: event.territoryArmies, byContinent: event.continentArmies },
    target: null,
  };
  sounds.turnStarted();
  const income = incomeOf(event, territories);
  announcer.narrate((messages) => messages.board.income(income), event.player);
  return announcer.announce(
    {
      color,
      lines: [
        { text: (messages) => messages.board.announcements.turn, sizeRem: 2.6 },
        { text: () => name, sizeRem: 10 },
      ],
    },
    SCENE_TIMING.turnMs,
  );
};
