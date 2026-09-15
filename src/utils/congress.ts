/**
 * Congress & Institutional Office Slots Engine
 * Divergência 2.0 / Planalto Simulator
 */

import { GameState, LawProject, Deputado } from '../types';
import { OfficeSlot, PRESET_CHARACTER_IDS } from '../types/politician';
import { resolveNumericCharacterId } from './politicianGenerator';

/**
 * Inicializa ou sincroniza os slots de cargos institucionais com seus respectivos ocupantes numéricos
 */
export function initializeCongressOfficeSlots(state: GameState): void {
  if (!state) return;

  const presId = state.presidente?.characterId ?? resolveNumericCharacterId(state.presidente, 'Lula');
  if (state.presidente) {
    state.presidente.characterId = presId;
  }

  const pgrId = state.pgr?.characterId ?? resolveNumericCharacterId(state.pgr, 'Paulo Gonet');
  if (state.pgr) {
    state.pgr.characterId = pgrId;
  }

  // Identifica ocupante da Presidência da Câmara e Senado
  const camaraOccupantId = PRESET_CHARACTER_IDS.LIRA; // Arthur Lira
  const senadoOccupantId = PRESET_CHARACTER_IDS.PACHECO; // Rodrigo Pacheco
  const stfOccupantId = PRESET_CHARACTER_IDS.BARROSO; // Luís Roberto Barroso

  if (!state.cargoSlots) {
    state.cargoSlots = {
      presidencia: {
        slotId: 'presidencia_republica',
        title: 'Presidência da República',
        currentOccupantId: presId,
        pastOccupants: []
      },
      presidenciaCamara: {
        slotId: 'presidencia_camara',
        title: 'Presidência da Câmara dos Deputados',
        currentOccupantId: camaraOccupantId,
        pastOccupants: []
      },
      presidenciaSenado: {
        slotId: 'presidencia_senado',
        title: 'Presidência do Senado Federal',
        currentOccupantId: senadoOccupantId,
        pastOccupants: []
      },
      pgr: {
        slotId: 'procuradoria_geral',
        title: 'Procuradoria-Geral da República',
        currentOccupantId: pgrId,
        pastOccupants: []
      },
      presidenciaSTF: {
        slotId: 'presidencia_stf',
        title: 'Presidência do Supremo Tribunal Federal',
        currentOccupantId: stfOccupantId,
        pastOccupants: []
      },
      ministerios: {}
    };
  } else {
    state.cargoSlots.presidencia.currentOccupantId = presId;
    if (!state.cargoSlots.presidenciaCamara) {
      state.cargoSlots.presidenciaCamara = {
        slotId: 'presidencia_camara',
        title: 'Presidência da Câmara dos Deputados',
        currentOccupantId: camaraOccupantId
      };
    }
    if (!state.cargoSlots.presidenciaSenado) {
      state.cargoSlots.presidenciaSenado = {
        slotId: 'presidencia_senado',
        title: 'Presidência do Senado Federal',
        currentOccupantId: senadoOccupantId
      };
    }
    if (!state.cargoSlots.pgr) {
      state.cargoSlots.pgr = {
        slotId: 'procuradoria_geral',
        title: 'Procuradoria-Geral da República',
        currentOccupantId: pgrId
      };
    }
    if (!state.cargoSlots.presidenciaSTF) {
      state.cargoSlots.presidenciaSTF = {
        slotId: 'presidencia_stf',
        title: 'Presidência do Supremo Tribunal Federal',
        currentOccupantId: stfOccupantId
      };
    }
  }

  // Sincroniza ministérios nos slots
  if (Array.isArray(state.ministros)) {
    if (!state.cargoSlots.ministerios) {
      state.cargoSlots.ministerios = {};
    }
    state.ministros.forEach(m => {
      const minId = m.characterId ?? resolveNumericCharacterId(m);
      m.characterId = minId;
      const key = m.id || m.pasta;
      state.cargoSlots!.ministerios![key] = {
        slotId: `slot_min_${key}`,
        title: m.pasta || m.nome,
        currentOccupantId: minId
      };
    });
  }

  // Sincroniza bancadas e memberIds dos partidos
  if (Array.isArray(state.partidos) && Array.isArray(state.deputados)) {
    state.partidos.forEach(p => {
      const partyMembers = state.deputados
        .filter(d => d.partidoId === p.id)
        .map(d => {
          if (!d.characterId) {
            d.characterId = resolveNumericCharacterId(d);
          }
          return d.characterId;
        });
      p.memberIds = partyMembers;
    });
  }

  // Sincroniza histórico de votos numéricos nas leis
  if (Array.isArray(state.leis)) {
    state.leis.forEach(l => {
      if (!Array.isArray(l.votedBy)) {
        l.votedBy = [];
      }
      if (!Array.isArray(l.votedAgainst)) {
        l.votedAgainst = [];
      }
    });
  }
}

/**
 * Registra o voto de um deputado com seu characterId numérico no histórico da lei
 */
export function recordDeputadoVoteOnLaw(law: LawProject, deputyCharacterId: number, isFavor: boolean): void {
  if (!law) return;
  if (!Array.isArray(law.votedBy)) law.votedBy = [];
  if (!Array.isArray(law.votedAgainst)) law.votedAgainst = [];

  // Remove de ambos para evitar duplicidade
  law.votedBy = law.votedBy.filter(id => id !== deputyCharacterId);
  law.votedAgainst = law.votedAgainst.filter(id => id !== deputyCharacterId);

  if (isFavor) {
    law.votedBy.push(deputyCharacterId);
  } else {
    law.votedAgainst.push(deputyCharacterId);
  }
}

/**
 * Atualiza o ocupante de um slot de cargo institucional
 */
export function updateOfficeOccupant(
  state: GameState,
  slotName: 'presidencia' | 'presidenciaCamara' | 'presidenciaSenado' | 'pgr' | 'presidenciaSTF',
  newOccupantId: number | null
): void {
  if (!state.cargoSlots) {
    initializeCongressOfficeSlots(state);
  }
  const slot = state.cargoSlots?.[slotName];
  if (slot) {
    if (slot.currentOccupantId && slot.currentOccupantId !== newOccupantId) {
      if (!slot.pastOccupants) slot.pastOccupants = [];
      slot.pastOccupants.push(slot.currentOccupantId);
    }
    slot.currentOccupantId = newOccupantId;
  }
}
