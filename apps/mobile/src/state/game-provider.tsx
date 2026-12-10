import { createContext, Dispatch, ReactNode, useContext, useReducer } from 'react';

import { createInitialState, GameAction, gameReducer } from '@game-core/game-reducer';
import type { GameState } from '@game-core/types';

interface GameContextValue {
  state: GameState;
  dispatch: Dispatch<GameAction>;
}

const GameContext = createContext<GameContextValue | null>(null);

/** Holds the Pick & Choose game state. All of it stays on the phone. */
export function GameProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(gameReducer, undefined, createInitialState);
  return <GameContext.Provider value={{ state, dispatch }}>{children}</GameContext.Provider>;
}

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used inside <GameProvider>');
  return ctx;
}
