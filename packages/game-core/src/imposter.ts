/**
 * Imposter: all players get the same secret word, except the imposters.
 * The imposters get no word. A setting can show them the category as a hint. Players pass one phone around.
 * Players are numbers (Player 1 holds the phone first). No names, no data leaves the phone.
 */
import { imposterWords } from "./data/imposter-words";

export interface ImposterWord {
  word: string;
  category: string;
}

export const IMPOSTER_MIN_PLAYERS = 3;
export const IMPOSTER_MAX_PLAYERS = 20;
/** A word from the last N rounds is not dealt again, when the list has other words. */
export const IMPOSTER_RECENT_LIMIT = 40;

/** 1 imposter for 3–6 players, 2 for 7–10, 3 for 11 or more. */
export function suggestedImposters(playerCount: number): number {
  if (playerCount >= 11) return 3;
  if (playerCount >= 7) return 2;
  return 1;
}

/** Imposters must always be fewer than half of the players. */
export function maxImposters(playerCount: number): number {
  return Math.max(1, Math.floor((playerCount - 1) / 2));
}

export function clampPlayers(playerCount: number): number {
  return Math.min(IMPOSTER_MAX_PLAYERS, Math.max(IMPOSTER_MIN_PLAYERS, Math.round(playerCount)));
}

export function clampImposters(playerCount: number, imposterCount: number): number {
  return Math.min(maxImposters(playerCount), Math.max(1, Math.round(imposterCount)));
}

export interface ImposterRound {
  word: string;
  category: string;
  /** Player numbers (1-based, in passing order) of the imposters. Sorted. */
  imposters: number[];
  /** The player who asks the first question. Never an imposter: they have nothing to go on. */
  starter: number;
}

export function dealImposterRound({
  playerCount,
  imposterCount,
  words,
  recent = [],
  random = Math.random,
}: {
  playerCount: number;
  imposterCount: number;
  words: readonly ImposterWord[];
  recent?: readonly string[];
  random?: () => number;
}): ImposterRound {
  if (words.length === 0) throw new Error("Imposter: the word list is empty.");
  const players = clampPlayers(playerCount);
  const count = clampImposters(players, imposterCount);

  const recentSet = new Set(recent);
  const fresh = words.filter((w) => !recentSet.has(w.word));
  const pool = fresh.length > 0 ? fresh : words;
  const pick = pool[Math.floor(random() * pool.length)];

  const seats = Array.from({ length: players }, (_, i) => i + 1);
  for (let i = seats.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [seats[i], seats[j]] = [seats[j], seats[i]];
  }
  const imposters = seats.slice(0, count).sort((a, b) => a - b);
  const others = seats.slice(count);
  const starter = others[Math.floor(random() * others.length)];

  return { word: pick.word, category: pick.category, imposters, starter };
}

// ─── Game state ──────────────────────────────────────────────────────────────

export enum ImposterPhase {
  Setup = "setup",
  /** Players pass the phone. Each player looks at their word, then hides it. */
  Pass = "pass",
  /** All players looked. They ask questions out loud, then vote out loud. */
  Discuss = "discuss",
  /** The app shows the imposters and the word. */
  Reveal = "reveal",
}

export interface ImposterState {
  phase: ImposterPhase;
  playerCount: number;
  imposterCount: number;
  /** Setting: show the category on every card, so the imposters get a hint. Off by default. */
  showCategory: boolean;
  round: ImposterRound | null;
  /** The player who holds the phone now (1-based). */
  currentPlayer: number;
  /** True while the current player's word is on the screen. */
  showing: boolean;
  /** Words from recent rounds, newest last. Kept in memory only. */
  recentWords: string[];
}

export type ImposterAction =
  | { type: "START"; playerCount: number; imposterCount: number; showCategory?: boolean }
  | { type: "SHOW" }
  | { type: "HIDE" }
  | { type: "REVEAL" }
  | { type: "NEW_ROUND" }
  | { type: "RESET" };

export function createImposterState(): ImposterState {
  return {
    phase: ImposterPhase.Setup,
    playerCount: 4,
    imposterCount: suggestedImposters(4),
    showCategory: false,
    round: null,
    currentPlayer: 1,
    showing: false,
    recentWords: [],
  };
}

function deal(state: ImposterState, words: readonly ImposterWord[], random: () => number): ImposterState {
  const round = dealImposterRound({
    playerCount: state.playerCount,
    imposterCount: state.imposterCount,
    words,
    recent: state.recentWords,
    random,
  });
  return {
    ...state,
    phase: ImposterPhase.Pass,
    round,
    currentPlayer: 1,
    showing: false,
    recentWords: [...state.recentWords, round.word].slice(-IMPOSTER_RECENT_LIMIT),
  };
}

export function imposterReducer(
  state: ImposterState,
  action: ImposterAction,
  words: readonly ImposterWord[] = imposterWords,
  random: () => number = Math.random,
): ImposterState {
  switch (action.type) {
    case "START": {
      const playerCount = clampPlayers(action.playerCount);
      const imposterCount = clampImposters(playerCount, action.imposterCount);
      const showCategory = action.showCategory ?? state.showCategory;
      return deal({ ...state, playerCount, imposterCount, showCategory }, words, random);
    }
    case "SHOW":
      if (state.phase !== ImposterPhase.Pass || state.showing) return state;
      return { ...state, showing: true };
    case "HIDE":
      if (state.phase !== ImposterPhase.Pass || !state.showing) return state;
      if (state.currentPlayer >= state.playerCount) return { ...state, showing: false, phase: ImposterPhase.Discuss };
      return { ...state, showing: false, currentPlayer: state.currentPlayer + 1 };
    case "REVEAL":
      if (state.phase !== ImposterPhase.Discuss) return state;
      return { ...state, phase: ImposterPhase.Reveal };
    case "NEW_ROUND":
      if (state.phase === ImposterPhase.Setup) return state;
      return deal(state, words, random);
    case "RESET":
      return { ...state, phase: ImposterPhase.Setup, round: null, currentPlayer: 1, showing: false };
    default:
      return state;
  }
}

/** True if this player (1-based) is an imposter in this round. */
export function isImposter(round: ImposterRound, player: number): boolean {
  return round.imposters.includes(player);
}
