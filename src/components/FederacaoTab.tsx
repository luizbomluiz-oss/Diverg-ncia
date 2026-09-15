import React from 'react';
import { GameState } from '../types';
import { MapaBrasilPopularidade } from './MapaBrasilPopularidade';

interface FederacaoTabProps {
  state: GameState;
  onUpdateGameState?: (newState: GameState) => void;
}

export const FederacaoTab: React.FC<FederacaoTabProps> = ({
  state,
  onUpdateGameState
}) => {
  return (
    <div className="w-full h-[calc(100vh-115px)] flex flex-col overflow-hidden relative">
      <MapaBrasilPopularidade 
        state={state} 
        onUpdateGameState={onUpdateGameState}
      />
    </div>
  );
};

