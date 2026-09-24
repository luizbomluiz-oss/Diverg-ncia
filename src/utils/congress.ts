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
  const camaraOccupantId = state.congresso?.presidenteCamaraOccupantId ?? PRESET_CHARACTER_IDS.LIRA; // Arthur Lira
  const senadoOccupantId = state.congresso?.presidenteSenadoOccupantId ?? PRESET_CHARACTER_IDS.PACHECO; // Rodrigo Pacheco
  const stfOccupantId = PRESET_CHARACTER_IDS.BARROSO; // Luís Roberto Barroso

  if (!state.congresso) {
    state.congresso = {
      deputadosBase: 210,
      deputadosCentrao: 195,
      deputadosOposicao: 108,
      senadoresBase: 46,
      senadoresOposicao: 35,
      relacaoPresidenteCamara: 50,
      relacaoPresidenteSenado: 50,
      presidenteCamaraNome: 'Arthur Lira',
      presidenteSenadoNome: 'Rodrigo Pacheco',
      presidenteCamaraOccupantId: camaraOccupantId,
      presidenteSenadoOccupantId: senadoOccupantId,
      membrosComissoesNomes: [],
      governabilidade: 50,
      emendasPagasAno: 0,
      emendasOrcamentoTotal: 20,
      climaCPI: 10,
      riscoImpeachment: 5
    };
  } else {
    if (!state.congresso.presidenteCamaraOccupantId) {
      state.congresso.presidenteCamaraOccupantId = camaraOccupantId;
    }
    if (!state.congresso.presidenteSenadoOccupantId) {
      state.congresso.presidenteSenadoOccupantId = senadoOccupantId;
    }
  }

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
        currentOccupantId: state.congresso.presidenteCamaraOccupantId,
        pastOccupants: []
      },
      presidenciaSenado: {
        slotId: 'presidencia_senado',
        title: 'Presidência do Senado Federal',
        currentOccupantId: state.congresso.presidenteSenadoOccupantId,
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
        currentOccupantId: state.congresso.presidenteCamaraOccupantId
      };
    }
    if (!state.cargoSlots.presidenciaSenado) {
      state.cargoSlots.presidenciaSenado = {
        slotId: 'presidencia_senado',
        title: 'Presidência do Senado Federal',
        currentOccupantId: state.congresso.presidenteSenadoOccupantId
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

  // Assegura que lideranças da Câmara e do Senado não estão cassadas
  ensureActiveCongressionalLeadership(state);
}

/**
 * Garante que a Presidência da Câmara e do Senado estejam ocupadas por parlamentares ativos e não cassados.
 * Se o ocupante atual foi cassado pelo STF, realiza a sucessão regimental imediata.
 */
export function ensureActiveCongressionalLeadership(state: GameState): void {
  if (!state) return;
  if (!state.congresso) {
    state.congresso = {
      deputadosBase: 210,
      deputadosCentrao: 195,
      deputadosOposicao: 108,
      senadoresBase: 46,
      senadoresOposicao: 35,
      relacaoPresidenteCamara: 50,
      relacaoPresidenteSenado: 50,
      presidenteCamaraNome: 'Arthur Lira',
      presidenteSenadoNome: 'Rodrigo Pacheco',
      presidenteCamaraOccupantId: PRESET_CHARACTER_IDS.LIRA,
      presidenteSenadoOccupantId: PRESET_CHARACTER_IDS.PACHECO,
      membrosComissoesNomes: [],
      governabilidade: 50,
      emendasPagasAno: 0,
      emendasOrcamentoTotal: 20,
      climaCPI: 10,
      riscoImpeachment: 5
    };
  }

  if (!state.deputados) state.deputados = [];
  if (!state.senadores) state.senadores = [];

  // Verifica se o presidente da Câmara atual foi cassado
  const camaraId = state.congresso.presidenteCamaraOccupantId ?? PRESET_CHARACTER_IDS.LIRA;
  const camaraDep = state.deputados.find(d => d.characterId === Number(camaraId) || d.id === String(camaraId) || d.nome === state.congresso.presidenteCamaraNome);
  const isCamaraCassado = camaraDep?.cassadoPeloSTF || state.politicosCassados?.some(c => c.id === camaraDep?.id || c.nome === camaraDep?.nome || c.nome === state.congresso.presidenteCamaraNome);

  if (isCamaraCassado || !camaraDep || camaraDep.cassadoPeloSTF) {
    const novoDep = state.deputados.find(d => !d.cassadoPeloSTF && d.characterId !== PRESET_CHARACTER_IDS.LIRA) || state.deputados.find(d => !d.cassadoPeloSTF) || state.deputados[0];
    if (novoDep) {
      novoDep.characterId = novoDep.characterId ?? resolveNumericCharacterId(novoDep);
      state.congresso.presidenteCamaraOccupantId = novoDep.characterId;
      state.congresso.presidenteCamaraNome = novoDep.nome;
      if (!state.noticiasRecentes) state.noticiasRecentes = [];
      state.noticiasRecentes.unshift({
        manchete: `⚡ SUCESSÃO NA CÂMARA: Com a cassação de ${camaraDep?.nome || 'ex-presidente'}, a Mesa Diretora empossa o deputado ${novoDep.nome} (${novoDep.partidoId?.toUpperCase()}) como novo Presidente da Câmara dos Deputados.`,
        jornal: 'Agência Câmara & Situation Room',
        tipo: 'neutra'
      });
    }
  }

  // Verifica se o presidente do Senado atual foi cassado
  const senadoId = state.congresso.presidenteSenadoOccupantId ?? PRESET_CHARACTER_IDS.PACHECO;
  const senadoSen = state.senadores.find((s: any) => s.characterId === Number(senadoId) || s.id === String(senadoId) || s.nome === state.congresso.presidenteSenadoNome);
  const isSenadoCassado = senadoSen?.cassadoPeloSTF || state.politicosCassados?.some(c => c.id === senadoSen?.id || c.nome === senadoSen?.nome || c.nome === state.congresso.presidenteSenadoNome);

  if (isSenadoCassado || !senadoSen || senadoSen.cassadoPeloSTF) {
    const novoSen = state.senadores.find((s: any) => !s.cassadoPeloSTF && s.characterId !== PRESET_CHARACTER_IDS.PACHECO) || state.senadores.find((s: any) => !s.cassadoPeloSTF) || state.senadores[0];
    if (novoSen) {
      novoSen.characterId = novoSen.characterId ?? resolveNumericCharacterId(novoSen);
      state.congresso.presidenteSenadoOccupantId = novoSen.characterId;
      state.congresso.presidenteSenadoNome = novoSen.nome;
      if (!state.noticiasRecentes) state.noticiasRecentes = [];
      state.noticiasRecentes.unshift({
        manchete: `⚡ SUCESSÃO NO SENADO: Com a vacância da presidência anterior, o senador ${novoSen.nome} assume a Presidência do Senado Federal.`,
        jornal: 'Agência Senado',
        tipo: 'neutra'
      });
    }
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
