import type { Href } from 'expo-router';

import type { IconName } from '@/components/icon';
import { color, imposterColor } from '@/theme';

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
  icon: IconName;
  /** Icon color on the tile. */
  accent: string;
  /** Tile border color. */
  border: string;
}

export const GAMES: GameEntry[] = [
  {
    id: 'pick-and-choose',
    name: 'Pick & Choose',
    tagline: 'Cards, curses and questionable choices.',
    players: '2\u2060–\u206010 players', // word joiners: never break the line at the dash
    status: 'available',
    route: '/players',
    icon: 'cards',
    accent: color.accent,
    border: '#A855F7',
  },
  {
    id: 'imposter',
    name: 'Imposter',
    tagline: 'One of you is faking it.',
    players: '3\u2060–\u206020 players',
    status: 'available',
    route: '/imposter',
    icon: 'eye',
    accent: imposterColor.soft,
    border: imposterColor.main,
  },
];
