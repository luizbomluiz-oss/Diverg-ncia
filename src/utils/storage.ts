import { GameState } from '../types';

const STORAGE_KEY = 'planalto_saves';
const MAX_SAVES = 5;

function sanitizeGameState(state: GameState): GameState {
  if (state && state.pgr && state.pgr.nome && state.pgr.nome.toLowerCase().includes('gonet')) {
    state.pgr.foto = '/photos/paulo_gonet.jpg';
  }
  return state;
}

export const getSavedGames = (): GameState[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) return [];
    const saves: GameState[] = JSON.parse(data);
    // Sanitize and sort
    const sanitized = saves.map(sanitizeGameState);
    return sanitized.sort((a, b) => b.lastSavedAt - a.lastSavedAt);
  } catch (e) {
    console.error('Failed to parse saves from localStorage:', e);
    return [];
  }
};

export const saveGame = (state: GameState): void => {
  try {
    const sanitizedState = sanitizeGameState(state);
    const saves = getSavedGames();
    
    // Update the timestamp before saving
    const stateToSave = { ...sanitizedState, lastSavedAt: Date.now() };

    const existingIdx = saves.findIndex((s) => s.id === stateToSave.id);
    if (existingIdx >= 0) {
      saves[existingIdx] = stateToSave;
    } else {
      saves.push(stateToSave);
    }

    // Sort descending by lastSavedAt (newest first)
    saves.sort((a, b) => b.lastSavedAt - a.lastSavedAt);

    // Enforce max 5 saves (this inherently removes the oldest ones at the end)
    const finalSaves = saves.slice(0, MAX_SAVES);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(finalSaves));
  } catch (e) {
    console.error('Failed to save game to localStorage:', e);
  }
};

export const deleteGame = (id: string): void => {
  try {
    let saves = getSavedGames();
    saves = saves.filter((s) => s.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saves));
  } catch (e) {
    console.error('Failed to delete game from localStorage:', e);
  }
};
