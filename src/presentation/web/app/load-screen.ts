import type { ComponentType } from 'preact';

const LARGEST_PHONE_SIDE_PX = 700;

const isPhone = (): boolean =>
  matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < LARGEST_PHONE_SIDE_PX;

const loadBoard = async (): Promise<ComponentType> => (await import('../board/board-screen.tsx')).BoardScreen;

const loadPlayer = async (): Promise<ComponentType> => (await import('../player/player-screen.tsx')).PlayerScreen;

const loadEntry = async (): Promise<ComponentType> => (await import('../entry/entry-screen.tsx')).EntryScreen;

export function loadScreen(address: string): Promise<ComponentType> {
  const path = address.replace(/\/+$/, '');
  if (path === '/board') return loadBoard();
  if (path === '/play' || isPhone()) return loadPlayer();
  return loadEntry();
}
