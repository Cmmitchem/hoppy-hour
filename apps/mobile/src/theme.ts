/**
 * Hoppy Hour design tokens — "Pop Glam", dark only.
 * Source: docs/design/DesignSystem.dc.html (token names map 1:1).
 */
import type { FormatFamily } from '@game-core/types';
import { Round } from '@game-core/types';

export const color = {
  bg: '#0D0A14',
  surface: '#19121F',
  surface2: '#231A2F',
  chip: '#2A1F36',
  field: '#120D19',
  line: '#2F2540',
  text: '#F7F2FF',
  textMuted: '#B3A7C9',
  textFaint: '#8E83A3',
  textSoft: '#E9DDFB',
  brandFrom: '#C026D3',
  brandTo: '#7C3AED',
  accent: '#E879F9',
  action: '#7EE08A',
  onAction: '#0A1F0D',
  badge: '#FACC15',
  onBadge: '#1A1400',
  danger: '#F43F5E',
  scrim: 'rgba(6, 4, 12, 0.74)',
} as const;

/** Round colors: the dot, glow and progress; `names` is the tint for player names on cards. */
export const roundColor: Record<Round, { main: string; names: string; label: string; name: string }> = {
  [Round.HeatingUp]: { main: '#14B8A6', names: '#2DD4BF', label: 'Round 1', name: 'Heating Up' },
  [Round.Crazy]: { main: '#F97316', names: '#FB923C', label: 'Round 2', name: 'Crazy' },
  [Round.WelcomeToHell]: { main: '#EC4899', names: '#F472B6', label: 'Round 3', name: 'Welcome to Hell' },
};

/**
 * Imposter game colors. PLACEHOLDER red theme until Claude Design delivers the
 * Imposter screens (see docs/prompts/imposter-design.md). Keep the key names.
 */
export const imposterColor = {
  main: '#EF4444',
  soft: '#FCA5A5',
  deep: '#7F1D1D',
  surface: '#1E0E12',
  line: '#4A1A22',
  onMain: '#1F0505',
} as const;

/** Badge colors for the 5 card format families. */
export const familyColor: Record<FormatFamily, { fg: string; bg: string }> = {
  inPlay: { fg: '#0B1A06', bg: '#B8F35A' },
  pointVote: { fg: '#04152E', bg: '#60A5FA' },
  spotlight: { fg: '#1F1400', bg: '#FBBF24' },
  groupPlay: { fg: '#140A2E', bg: '#A78BFA' },
  giveOut: { fg: '#2A0610', bg: '#FB7185' },
};

export const font = {
  medium: 'Outfit_500Medium',
  semibold: 'Outfit_600SemiBold',
  bold: 'Outfit_700Bold',
  black: 'Outfit_800ExtraBold',
} as const;

/** Type scale: size / line height. */
export const type = {
  display: { fontSize: 50, lineHeight: 56, fontFamily: font.black },
  title: { fontSize: 34, lineHeight: 40, fontFamily: font.black },
  card: { fontSize: 31, lineHeight: 39, fontFamily: font.bold },
  heading: { fontSize: 24, lineHeight: 30, fontFamily: font.black },
  button: { fontSize: 20, lineHeight: 24, fontFamily: font.black },
  body: { fontSize: 17, lineHeight: 23, fontFamily: font.semibold },
  label: { fontSize: 15, lineHeight: 20, fontFamily: font.bold },
  caption: { fontSize: 13, lineHeight: 18, fontFamily: font.semibold },
  badge: { fontSize: 14, fontFamily: font.black, letterSpacing: 1.4 },
} as const;

/** Base unit 4. Screen margin 16, card padding 24, sheet padding 20. */
export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32, huge: 48 } as const;

export const radius = { chip: 14, input: 20, button: 22, tile: 28, sheet: 32, card: 36 } as const;

/** Dynamic Type: menus and sheets scale up to 1.4×. */
export const MAX_FONT_SCALE = 1.4;

/** Minimum card text size (pt). */
export const MIN_CARD_TEXT = 28;
