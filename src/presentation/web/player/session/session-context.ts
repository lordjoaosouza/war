import { createContext } from 'preact';
import { useContext } from 'preact/hooks';
import type { PlayerSession } from './player-session.ts';

export const SessionContext = createContext<PlayerSession | null>(null);

export const useSession = (): PlayerSession => useContext(SessionContext)!;
