import { createContext, Dispatch, ReactNode, useContext, useReducer } from 'react';

import { createImposterState, ImposterAction, imposterReducer, ImposterState } from '@game-core/imposter';

interface ImposterContextValue {
  state: ImposterState;
  dispatch: Dispatch<ImposterAction>;
}

const ImposterContext = createContext<ImposterContextValue | null>(null);

/** Holds the Imposter game state. It stays in memory on the phone. Nothing is saved or sent. */
export function ImposterProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer((s: ImposterState, a: ImposterAction) => imposterReducer(s, a), undefined, createImposterState);
  return <ImposterContext.Provider value={{ state, dispatch }}>{children}</ImposterContext.Provider>;
}

export function useImposter(): ImposterContextValue {
  const ctx = useContext(ImposterContext);
  if (!ctx) throw new Error('useImposter must be used inside <ImposterProvider>');
  return ctx;
}
