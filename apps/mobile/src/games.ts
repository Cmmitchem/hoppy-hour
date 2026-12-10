import type { Href } from 'expo-router';

/**
 * The game menu. Home renders this list, so a new game is one entry here
 * plus its screens. Home itself does not change.
 */
export interface GameEntry {
  id: string;
  name: string;
  tagline: string;
  players: string;
  status: 'available' | 'coming-soon';
  route: Href;
}

export const GAMES: GameEntry[] = [
  {
    id: 'pick-and-choose',
    name: 'Pick & Choose',
    tagline: 'Cards, curses and questionable choices.',
    players: '2–10 players',
    status: 'available',
    route: '/players',
  },
  {
    id: 'imposter',
    name: 'Imposter',
    tagline: '',
    players: '',
    status: 'coming-soon',
    route: '/',
  },
];
