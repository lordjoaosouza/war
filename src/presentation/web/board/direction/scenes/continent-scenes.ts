import type { RoomEventOf } from '#application/contracts/room-event.ts';
import { SCENE_TIMING } from '#application/pacing/scene-timing.ts';
import { CONTINENT_BONUS } from '#domain/board/continents.ts';
import { territoriesOf } from '#domain/board/territories.ts';
import type { AnnouncementContent } from '../announcer.ts';
import type { Stage } from '../stage.ts';
import type { Scene } from './scene.ts';

const CAMERA_FLIGHT_MS = 700;
const WAVE_MARGIN_MS = 200;
const WAVE_HEIGHT = 2.2;

type ContinentEvent = RoomEventOf<'continentConquered'> | RoomEventOf<'continentLost'>;

function describeContinent({ board }: Stage, { type, player, continent }: ContinentEvent): AnnouncementContent {
  const { name, color } = board.player(player);
  const bonus = CONTINENT_BONUS[continent];
  const isLoss = type === 'continentLost';
  return {
    color,
    isLoss,
    lines: [
      {
        text: ({ board: { announcements } }) => (isLoss ? announcements.loses(name) : announcements.conquers(name)),
        sizeRem: 4,
      },
      { text: ({ world }) => world.continentInSentence(continent), sizeRem: 7.4 },
    ],
    detail: ({ board: { announcements } }) =>
      isLoss ? announcements.bonusLost(bonus) : announcements.bonusGained(bonus),
  };
}

export const continentConqueredScene: Scene<'continentConquered'> = (stage, event) => {
  const { world, sounds, battlefield, announcer, movements } = stage;
  battlefield.leave(CAMERA_FLIGHT_MS);
  sounds.continentChanged(true);
  movements.track(world.wave(territoriesOf(event.continent), SCENE_TIMING.continentMs - WAVE_MARGIN_MS, WAVE_HEIGHT));
  return announcer.announce(describeContinent(stage, event), SCENE_TIMING.continentMs);
};

export const continentLostScene: Scene<'continentLost'> = (stage, event) => {
  const { sounds, battlefield, announcer } = stage;
  battlefield.leave(CAMERA_FLIGHT_MS);
  sounds.continentChanged(false);
  return announcer.announce(describeContinent(stage, event), SCENE_TIMING.continentMs);
};
