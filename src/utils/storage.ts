import { GameState } from '../types';
import { INITIAL_COUNTRIES } from '../data/countries';
import { INITIAL_ECONOMY_SEGMENTS } from '../data/economySegmentsData';
import { BRAZIL_MICROREGIONS_BY_UF } from '../data/brazilLocationsData';
import { calculateSocialClassesForSM } from './economySimulation';
import { getInitialPreexistingSlots } from './industrySlotLogic';
import { updateFederativeFiscalHealth } from './federativeFiscalLogic';
import { syncAllNumericCharacterIds } from './politicianGenerator';
import { initializeCongressOfficeSlots } from './congress';
import { INITIAL_TRAITS } from '../data/traitsData';
import { ensureSTFJusticeTraits } from './stfLogic';
import { normalizeTraitId, getTraitDefinition } from './traitEvaluator';
import { rehydratePresetTraitsInState } from '../data/presetPoliticians';
import { getPoliticianDynamicAge, getPoliticianDynamicHealth } from './politicianEvaluator';

const STORAGE_KEY = 'planalto_saves';
const MAX_SAVES = 5;

function sanitizeGameState(state: GameState): GameState {
  if (!state) return state;

  // Reidrata traits de políticos conhecidos e presets
  rehydratePresetTraitsInState(state);

  try {
    localStorage.removeItem('divergencia_game_state');
  } catch (e) {}

  if (typeof state.debugMode !== 'boolean') {
    state.debugMode = false;
  }

  if (state.presidente && !state.presidente.id) {
    state.presidente.id = 'pres-001';
  }
  if (state.pgr) {
    if (!state.pgr.id) {
      state.pgr.id = state.pgr.nome && state.pgr.nome.toLowerCase().includes('gonet') ? 'pgr-paulo-gonet' : 'pgr-001';
    }
    if (state.pgr.nome && state.pgr.nome.toLowerCase().includes('gonet')) {
      state.pgr.foto = '/photos/paulo_gonet.jpg';
    }
  }

  // Sanitize traits for president, ministers, deputies, governors
  const sanitizeTraits = (traits: any[]) => {
    if (!Array.isArray(traits)) return ['technocrat', 'pragmatic'];
    return traits.map(t => {
      const key = typeof t === 'string' ? t : (t?.id ? String(t.id) : String(t || ''));
      const def = getTraitDefinition(key);
      return def?.id || 'technocrat';
    });
  };

  if (state.presidente && (state.presidente as any).traits) {
    (state.presidente as any).traits = sanitizeTraits((state.presidente as any).traits);
  }
  if (Array.isArray(state.deputados)) {
    state.deputados.forEach((d: any) => {
      if (d.traits) d.traits = sanitizeTraits(d.traits);
    });
  }
  if (Array.isArray(state.ministros)) {
    state.ministros.forEach((m: any) => {
      if (m.traits) m.traits = sanitizeTraits(m.traits);
      if (!m.id) {
        m.id = `min-${m.pastaId || m.nome.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
      }
    });
  }
  if (Array.isArray(state.governadores)) {
    state.governadores.forEach((g: any) => {
      if (!g.id && g.uf) {
        g.id = `gov-${g.uf.toLowerCase()}`;
      }
      if (g.traits) g.traits = sanitizeTraits(g.traits);
      delete g.atendida;
      delete g.demandaAtual;
    });
  }

  // Reidrata e trava traits biográficas fixas de políticos conhecidos e presets
  rehydratePresetTraitsInState(state);

  // Sanitiza e sincroniza Idade e Saúde dinâmicas em todos os atores políticos
  const currentYear = 2026 + (state.ano ? state.ano - 1 : 0);
  const currentMonth = state.mes || 1;
  const updateEntityAgeAndHealth = (entity: any) => {
    if (!entity) return;
    entity.idade = getPoliticianDynamicAge(entity, currentYear, currentMonth);
    entity.saude = getPoliticianDynamicHealth(entity, state);
  };

  if (state.presidente) updateEntityAgeAndHealth(state.presidente);
  if (state.pgr) updateEntityAgeAndHealth(state.pgr);
  if (Array.isArray(state.deputados)) state.deputados.forEach(updateEntityAgeAndHealth);
  if (Array.isArray(state.ministros)) state.ministros.forEach(updateEntityAgeAndHealth);
  if (Array.isArray(state.governadores)) state.governadores.forEach(updateEntityAgeAndHealth);
  if (Array.isArray(state.bancoSuplentes)) state.bancoSuplentes.forEach(updateEntityAgeAndHealth);

  if (state.stf) {
    if (Array.isArray(state.stf.ministros)) {
      state.stf.ministros.forEach((m: any) => {
        ensureSTFJusticeTraits(m, false);
        updateEntityAgeAndHealth(m);
      });
    }
    if (Array.isArray(state.stf.ministrosAposentados)) {
      state.stf.ministrosAposentados.forEach((m: any) => {
        ensureSTFJusticeTraits(m, true);
        updateEntityAgeAndHealth(m);
      });
    }
  }
  if (!state.prefeitos) {
    state.prefeitos = {};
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

  // Sincroniza IDs Numéricos de Personagens e Slots Institucionais de Cargos
  syncAllNumericCharacterIds(state);
  initializeCongressOfficeSlots(state);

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
