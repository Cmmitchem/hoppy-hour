import { GamePhase, GameState, HydratedCard, Player, Round } from "./types";
import { approvedCards as cardTemplates } from "./data/approved-cards";
import { buildDeck, buildHybridDeck, rehydrateUpcoming } from "./deck-builder";
import { advanceActiveRules, initialActiveRules } from "./rule-tracker";

/** Unique enough for a local player list. (crypto.randomUUID is not in React Native.) */
function newId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

// ─── Action Types ───────────────────────────────────────────────────────────

export type GameAction =
  | { type: "ADD_PLAYER"; payload: { name: string } }
  | { type: "REMOVE_PLAYER"; payload: { id: string } }
  | { type: "START_GAME" }
  | { type: "START_GAME_WITH_AI_CARDS"; payload: { aiCards: HydratedCard[] } }
  | { type: "NEXT_CARD" }
  | { type: "REMOVE_RULE"; payload: { id: string } }
  | { type: "REFRESH_DECK" }
  | { type: "REFRESH_DECK_WITH_AI_CARDS"; payload: { aiCards: HydratedCard[] } }
  | { type: "RESTART_GAME" }
  | { type: "GO_TO_PLAYER_ENTRY" }
  | { type: "SET_PHASE"; payload: { phase: GamePhase } };

// ─── Initial State ───────────────────────────────────────────────────────────

export function createInitialState(): GameState {
  return {
    phase: GamePhase.Start,
    players: [],
    currentRound: Round.HeatingUp,
    deck: [] as HydratedCard[],
    currentCardIndex: 0,
    cardsPerRound: 0,
    roundCardCount: 0,
    activeRules: [],
  };
}

/** Maximum number of players in one game */
export const MAX_PLAYERS = 10;

// ─── Reducer ─────────────────────────────────────────────────────────────────

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "ADD_PLAYER": {
      const trimmedName = action.payload.name.trim();

      // Validation: non-empty name
      if (!trimmedName) return state;

      // Validation: max players
      if (state.players.length >= MAX_PLAYERS) return state;

      // Validation: no duplicate names (case-insensitive)
      const lower = trimmedName.toLowerCase();
      if (state.players.some((p) => p.name.toLowerCase() === lower)) return state;

      const newPlayer: Player = {
        id: newId(),
        name: trimmedName,
      };
      const players = [...state.players, newPlayer];

      // Mid-game: put the new player into the cards that are still to come
      if (state.phase === GamePhase.Playing) {
        return {
          ...state,
          players,
          deck: rehydrateUpcoming(state.deck, state.currentCardIndex, players, cardTemplates),
        };
      }

      return { ...state, players };
    }

    case "REMOVE_PLAYER": {
      return {
        ...state,
        players: state.players.filter((p) => p.id !== action.payload.id),
      };
    }

    case "START_GAME": {
      if (state.players.length < 2) return state;

      const deck = buildDeck(state.players, cardTemplates);
      const cardsPerRound = Math.floor(deck.length / 3);

      return {
        ...state,
        phase: GamePhase.Playing,
        deck,
        currentCardIndex: 0,
        currentRound: Round.HeatingUp,
        cardsPerRound,
        roundCardCount: 0,
        activeRules: initialActiveRules(deck),
      };
    }

    case "START_GAME_WITH_AI_CARDS": {
      if (state.players.length < 2) return state;

      const deck = buildHybridDeck(
        state.players,
        cardTemplates,
        action.payload.aiCards
      );
      const cardsPerRound = Math.floor(deck.length / 3);

      return {
        ...state,
        phase: GamePhase.Playing,
        deck,
        currentCardIndex: 0,
        currentRound: Round.HeatingUp,
        cardsPerRound,
        roundCardCount: 0,
        activeRules: initialActiveRules(deck),
      };
    }

    case "NEXT_CARD": {
      const nextIndex = state.currentCardIndex + 1;
      const nextRoundCardCount = state.roundCardCount + 1;

      // Game over — we've shown every card
      if (nextIndex >= state.deck.length) {
        return {
          ...state,
          phase: GamePhase.GameOver,
          currentCardIndex: nextIndex,
          roundCardCount: nextRoundCardCount,
        };
      }

      // Determine whether we should advance to the next round
      // The round is the round of the card on screen. (Rounds can have
      // different sizes when a round has fewer approved cards.)
      const newRound = state.deck[nextIndex].round;

      return {
        ...state,
        currentCardIndex: nextIndex,
        roundCardCount:
          newRound !== state.currentRound ? 0 : nextRoundCardCount,
        currentRound: newRound,
        activeRules: advanceActiveRules(
          state.activeRules,
          state.deck,
          nextIndex,
          state.currentRound,
          newRound
        ),
      };
    }

    case "REMOVE_RULE": {
      return {
        ...state,
        activeRules: state.activeRules.filter((r) => r.id !== action.payload.id),
      };
    }

    case "REFRESH_DECK": {
      if (state.players.length < 2) return state;

      const freshDeck = buildDeck(state.players, cardTemplates);
      const cardsPerRound = Math.floor(freshDeck.length / 3);

      return {
        ...state,
        deck: freshDeck,
        currentCardIndex: 0,
        currentRound: Round.HeatingUp,
        cardsPerRound,
        roundCardCount: 0,
        activeRules: initialActiveRules(freshDeck),
      };
    }

    case "REFRESH_DECK_WITH_AI_CARDS": {
      if (state.players.length < 2) return state;

      const freshDeck = buildHybridDeck(
        state.players,
        cardTemplates,
        action.payload.aiCards
      );
      const cardsPerRound = Math.floor(freshDeck.length / 3);

      return {
        ...state,
        deck: freshDeck,
        currentCardIndex: 0,
        currentRound: Round.HeatingUp,
        cardsPerRound,
        roundCardCount: 0,
        activeRules: initialActiveRules(freshDeck),
      };
    }

    case "RESTART_GAME": {
      return createInitialState();
    }

    case "GO_TO_PLAYER_ENTRY": {
      return {
        ...createInitialState(),
        phase: GamePhase.PlayerEntry,
      };
    }

    case "SET_PHASE": {
      return {
        ...state,
        phase: action.payload.phase,
      };
    }

    default: {
      // Exhaustive check — TypeScript will error if a case is unhandled
      const _exhaustive: never = action;
      return _exhaustive;
    }
  }
}
