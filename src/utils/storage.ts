import { GameState } from '../types';
import { INITIAL_COUNTRIES } from '../data/countries';
import { INITIAL_ECONOMY_SEGMENTS } from '../data/economySegmentsData';
import { BRAZIL_MICROREGIONS_BY_UF } from '../data/brazilLocationsData';
import { calculateSocialClassesForSM } from './economySimulation';
import { getInitialPreexistingSlots } from './industrySlotLogic';
import { updateFederativeFiscalHealth } from './federativeFiscalLogic';

const STORAGE_KEY = 'planalto_saves';
const MAX_SAVES = 5;

function sanitizeGameState(state: GameState): GameState {
  if (!state) return state;

  if (state.pgr && state.pgr.nome && state.pgr.nome.toLowerCase().includes('gonet')) {
    state.pgr.foto = '/photos/paulo_gonet.jpg';
  }
  if (!state.countries) {
    state.countries = JSON.parse(JSON.stringify(INITIAL_COUNTRIES));
  }
  if (!state.economiaSegmentos || !Array.isArray(state.economiaSegmentos) || state.economiaSegmentos.length !== 37 || (state.economiaSegmentos[0] && state.economiaSegmentos[0].id.startsWith('p0'))) {
    state.economiaSegmentos = JSON.parse(JSON.stringify(INITIAL_ECONOMY_SEGMENTS));
  }
  if (Array.isArray(state.governadores)) {
    state.governadores.forEach((g: any) => {
      delete g.atendida;
      delete g.demandaAtual;
    });
  }
  if (!Array.isArray(state.construcoesEmAndamento)) {
    state.construcoesEmAndamento = [];
  }
  if (!state.slotsOcupados || Object.keys(state.slotsOcupados).length === 0) {
    state.slotsOcupados = getInitialPreexistingSlots();
  } else {
    for (const [muniId, slot] of Object.entries(state.slotsOcupados)) {
      if (!slot.microrregiaoId) {
        for (const [uf, microList] of Object.entries(BRAZIL_MICROREGIONS_BY_UF)) {
          for (const micro of microList) {
            if (micro.municipios && micro.municipios.some(m => m.id === muniId)) {
              slot.microrregiaoId = micro.id;
              slot.microrregiaoNome = micro.nome;
              slot.uf = uf;
              break;
            }
          }
        }
      }
    }
  }
  if (!state.aprovacaoMunicipal) {
    state.aprovacaoMunicipal = {};
  }
  if (!state.pibRegional) {
    state.pibRegional = {};
  }

  // Garante a sanitização e sincronização do Caixas, PIB Local e Eficiência Fiscal Federativa
  updateFederativeFiscalHealth(state);

  // Ensure economia structure
  if (!state.economia) {
    state.economia = {
      pibGrowth: 2.3,
      inflation: 4.2,
      selic: 10.5,
      unemployment: 7.6,
      dolar: 5.45,
      dividaPib: 74.5,
      orcamentoLivre: 45,
      superavitDeficit: -0.1,
      reservaInternacional: 350,
      confiancaEmpresarial: 60,
      salarioMinimo: 1518
    };
  }

  if (state.economia.orcamentoLivre === undefined || isNaN(state.economia.orcamentoLivre)) {
    state.economia.orcamentoLivre = 45;
  }
  if (!state.economia.salarioMinimo) {
    state.economia.salarioMinimo = 1518;
  }

  // Ensure social classes
  if (!state.economia.classesSociais || !state.economia.classesSociais.classeE) {
    state.economia.classesSociais = calculateSocialClassesForSM(
      state.economia.salarioMinimo,
      state.economia.classesSociais
    );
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
