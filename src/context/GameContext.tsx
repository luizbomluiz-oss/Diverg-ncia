import React, { createContext, useContext } from 'react';
import { GameState } from '../types';
import { rehydratePresetTraitsInState } from '../data/presetPoliticians';

export interface GameContextType {
  gameState: GameState | null;
  setGameState: React.Dispatch<React.SetStateAction<GameState | null>>;
  rehydrateTraits: (state: GameState) => GameState;
}

export const GameContext = createContext<GameContextType | undefined>(undefined);

export const useGameContext = () => {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGameContext deve ser utilizado dentro de um GameContextProvider');
  }
  return context;
};

export { rehydratePresetTraitsInState };
