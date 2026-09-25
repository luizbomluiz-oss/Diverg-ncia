import { GameState } from '../types';
import { bindEntityToOffice } from './entityResolver';
import { gerarBancoSenadores } from '../data/senadores';
import { BRAZIL_GOVERNORS } from '../data/governors';
import { TITLE_IDS } from '../types/office';
import { INITIAL_COUNTRIES } from '../data/countries';
import { INITIAL_ECONOMY_SEGMENTS } from '../data/economySegmentsData';
import { BRAZIL_MICROREGIONS_BY_UF } from '../data/brazilLocationsData';
import { calculateSocialClassesForSM } from './economySimulation';
import { getInitialPreexistingSlots, completeWorkAndActivateFactory } from './industrySlotLogic';
import { updateFederativeFiscalHealth } from './federativeFiscalLogic';
import { syncAllNumericCharacterIds } from './politicianGenerator';
import { initializeCongressOfficeSlots } from './congress';
import { INITIAL_TRAITS } from '../data/traitsData';
import { ensureSTFJusticeTraits } from './stfLogic';
import { normalizeTraitId, getTraitDefinition } from './traitEvaluator';
import { rehydratePresetTraitsInState } from '../data/presetPoliticians';
import { getPoliticianDynamicAge, getPoliticianDynamicHealth } from './politicianEvaluator';
import { getMayorStaticDna, getMayorCanonicalId } from './portraitGenerator';

const STORAGE_KEY = 'planalto_saves';
const MAX_SAVES = 5;

function sanitizeGameState(state: GameState): GameState {
  if (!state) return state;

  state = bindEntityToOffice(state);

  // Reidrata traits de políticos conhecidos e presets
  rehydratePresetTraitsInState(state);

  try {
    localStorage.removeItem('divergencia_game_state');
  } catch (e) {}

  if (typeof state.debugMode !== 'boolean') {
    state.debugMode = false;
  }

  if (state.presidente) {
    state.presidente.id = state.presidente.id || 'pres-001';
    state.presidente.titleId = TITLE_IDS.TITLE_PRESIDENT;
    state.presidente.cargo = state.presidente.cargo || 'Presidente da República';
  }
  if (state.pgr) {
    if (!state.pgr.id) {
      state.pgr.id = state.pgr.nome && state.pgr.nome.toLowerCase().includes('gonet') ? 'pgr-paulo-gonet' : 'pgr-001';
    }
    if (state.pgr.nome && state.pgr.nome.toLowerCase().includes('gonet')) {
      state.pgr.foto = '/photos/paulo_gonet.jpg';
    }
    state.pgr.titleId = TITLE_IDS.TITLE_PGR;
    state.pgr.cargo = state.pgr.cargo || 'Procurador-Geral da República';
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
      if (d.characterId === 1016 || d.id === 'dep_160541' || d.nome?.includes('Lira')) {
        d.titleId = TITLE_IDS.TITLE_CHAMBER_PRESIDENT;
        d.cargo = d.cargo || 'Presidente da Câmara dos Deputados';
      } else {
        d.titleId = TITLE_IDS.TITLE_DEPUTY;
        d.cargo = d.cargo || 'Deputado Federal';
      }
    });
  }
  if (Array.isArray(state.senadores)) {
    state.senadores.forEach((s: any) => {
      if (s.traits) s.traits = sanitizeTraits(s.traits);
      if (s.characterId === 1015 || s.id === 'sen_5558' || s.nome?.includes('Pacheco')) {
        s.titleId = TITLE_IDS.TITLE_SENATE_PRESIDENT;
        s.cargo = s.cargo || 'Presidente do Senado Federal';
      } else {
        s.titleId = TITLE_IDS.TITLE_SENATOR;
        s.cargo = s.cargo || 'Senador da República';
      }
    });
  }
  if (Array.isArray(state.ministros)) {
    state.ministros.forEach((m: any) => {
      if (m.traits) m.traits = sanitizeTraits(m.traits);
      if (!m.id) {
        m.id = `min-${m.pastaId || m.nome.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
      }
      m.titleId = TITLE_IDS.TITLE_MINISTER;
      m.cargo = m.cargo || 'Ministro de Estado';
    });
  }
  if (!state.governadores || !Array.isArray(state.governadores) || state.governadores.length !== 27) {
    state.governadores = JSON.parse(JSON.stringify(BRAZIL_GOVERNORS));
  } else {
    state.governadores.forEach((g: any) => {
      const canonical = BRAZIL_GOVERNORS.find(bg => bg.uf === g.uf || bg.id === g.id);
      if (canonical) {
        g.id = canonical.id;
        g.characterId = canonical.characterId;
        g.titleId = canonical.titleId || TITLE_IDS.TITLE_GOVERNOR;
        g.regiao = canonical.regiao;
        g.estado = canonical.estado;
      } else if (!g.id && g.uf) {
        g.id = `gov-${g.uf.toLowerCase()}`;
        g.titleId = TITLE_IDS.TITLE_GOVERNOR;
      }
      g.cargo = g.cargo || 'Governador de Estado';
      if (g.traits) g.traits = sanitizeTraits(g.traits);
      delete g.atendida;
      delete g.demandaAtual;
    });
  }
  if (state.jogadorGovernador) {
    state.jogadorGovernador.titleId = TITLE_IDS.TITLE_GOVERNOR;
    state.jogadorGovernador.cargo = state.jogadorGovernador.cargo || 'Governador de Estado';
  }
  if (Array.isArray(state.bancoSuplentes)) {
    state.bancoSuplentes.forEach((b: any) => {
      b.titleId = b.titleId || TITLE_IDS.TITLE_DEPUTY;
      b.cargo = b.cargo || 'Suplente / Político';
    });
  }
  if (state.stf && Array.isArray(state.stf.ministros)) {
    state.stf.ministros.forEach((m: any, idx: number) => {
      m.titleId = idx === 0 ? TITLE_IDS.TITLE_STF_PRESIDENT : TITLE_IDS.TITLE_STF_JUSTICE;
      m.cargo = m.cargo || (idx === 0 ? 'Presidente do STF' : 'Ministro do STF');
    });
  }
  if (state.jogadorPrefeito) {
    state.jogadorPrefeito.titleId = TITLE_IDS.TITLE_MAYOR;
    state.jogadorPrefeito.cargo = state.jogadorPrefeito.cargo || `Prefeito de ${state.jogadorPrefeito.municipioNome || 'Município'}`;
    const canId = getMayorCanonicalId(state.jogadorPrefeito.uf, state.jogadorPrefeito.municipioNome, state.jogadorPrefeito.id || state.jogadorPrefeito.municipioId);
    state.jogadorPrefeito.id = state.jogadorPrefeito.id || canId;
    if (!state.jogadorPrefeito.dna || !state.jogadorPrefeito.dna.headVariant) {
      state.jogadorPrefeito.dna = getMayorStaticDna(state.jogadorPrefeito);
    }
  }
  if (state.prefeitos) {
    Object.values(state.prefeitos).forEach((pref: any) => {
      pref.titleId = TITLE_IDS.TITLE_MAYOR;
      pref.cargo = pref.cargo || `Prefeito de ${pref.municipioNome || 'Município'}`;
      const canId = getMayorCanonicalId(pref.uf, pref.municipioNome, pref.id || pref.municipioId);
      pref.id = pref.id || canId;
      if (!pref.dna || !pref.dna.headVariant) {
        pref.dna = getMayorStaticDna(pref);
      }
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

  if (!state.senadores || !Array.isArray(state.senadores) || state.senadores.length !== 81) {
    state.senadores = gerarBancoSenadores();
  }

  // Normalização estrita de fotos de autoridades por ID
  if (Array.isArray(state.deputados)) {
    const lira = state.deputados.find(d => d.id === 'dep_160541' || d.characterId === 1016 || d.nome === 'Arthur Lira');
    if (lira) {
      lira.foto = '/photos/arthur_lira.jpg';
      lira.id = 'dep_160541';
      lira.characterId = 1016;
    }
  }

  if (Array.isArray(state.senadores)) {
    const pacheco = state.senadores.find(s => s.id === 'sen_5558' || s.characterId === 1015 || s.nome.includes('Pacheco'));
    if (pacheco) {
      pacheco.foto = '/photos/rodrigo_pacheco.jpg';
      pacheco.id = 'sen_5558';
      pacheco.characterId = 1015;
    }
    const moro = state.senadores.find(s => s.id === 'sen_5995' || s.nome.includes('Moro'));
    if (moro) {
      moro.foto = '/photos/sergio_moro.jpg';
    }
  }

  if (state.presidente) updateEntityAgeAndHealth(state.presidente);
  if (state.pgr) updateEntityAgeAndHealth(state.pgr);
  if (Array.isArray(state.deputados)) state.deputados.forEach(updateEntityAgeAndHealth);
  if (Array.isArray(state.senadores)) state.senadores.forEach(updateEntityAgeAndHealth);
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
    // Recupera ministros indevidamente aposentados pelo bug de envelhecimento acelerado
    if (Array.isArray(state.stf.ministrosAposentados)) {
      if (!Array.isArray(state.stf.ministros)) state.stf.ministros = [];
      state.stf.ministrosAposentados = state.stf.ministrosAposentados.filter((m: any) => {
        ensureSTFJusticeTraits(m, true);
        updateEntityAgeAndHealth(m);
        if (m.idade < 75 && state.stf.ministros.length < 11 && !state.stf.ministros.some((active: any) => active.id === m.id || active.nome === m.nome)) {
          m.aposentado = false;
          delete m.dataAposentadoria;
          ensureSTFJusticeTraits(m, false);
          state.stf.ministros.push(m);
          return false;
        }
        return true;
      });
      state.stf.vagasAbertas = Math.max(0, 11 - state.stf.ministros.length);
    }
  }
  if (!state.id) {
    state.id = `save_${state.cargoJogavel ? state.cargoJogavel.toLowerCase() : 'mandato'}_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`;
  }
  if (!state.cargoJogavel) {
    state.cargoJogavel = 'PRESIDENTE';
  }
  if (state.cargoJogavel === 'PREFEITO') {
    if (state.pontosPoder === undefined || isNaN(state.pontosPoder)) {
      state.pontosPoder = 70;
    }
    const muniId = state.municipioId || state.localidadeId || state.jogadorPrefeito?.municipioId || 'pref-sp-sao-paulo';
    const muniNome = state.municipioNome || state.jogadorPrefeito?.municipioNome || 'São Paulo';
    const muniUf = state.jogadorPrefeito?.uf || (state.localidadeId && state.localidadeId.includes('-') ? state.localidadeId.split('-')[1]?.toUpperCase() : 'SP') || 'SP';

    if (!state.jogadorPrefeito) {
      state.jogadorPrefeito = {
        id: `pref-${muniUf.toLowerCase()}-${muniNome.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        characterId: 7001,
        titleId: TITLE_IDS.TITLE_MAYOR,
        cargo: `Prefeito de ${muniNome}`,
        traits: ['gestor', 'municipalista', 'articulador'],
        nome: 'Prefeito Eleito',
        sobrenome: '',
        partido: 'MDB',
        ideologia: 'centro',
        foto: '/photos/prefeito_generic.jpg',
        localidadeId: muniId,
        municipioId: muniId,
        municipioNome: muniNome,
        uf: muniUf,
        macrorregiaoId: (state.macrorregiaoId as any) || 'sudeste',
        macrorregiaoNome: state.macrorregiaoNome || 'Sudeste',
        pontosPoder: 75,
        aprovacaoLocal: 60,
        reputacaoRegional: 65
      };
    } else {
      state.jogadorPrefeito.titleId = TITLE_IDS.TITLE_MAYOR;
      state.jogadorPrefeito.cargo = state.jogadorPrefeito.cargo || `Prefeito de ${muniNome}`;
      state.jogadorPrefeito.municipioId = state.jogadorPrefeito.municipioId || muniId;
      state.jogadorPrefeito.municipioNome = state.jogadorPrefeito.municipioNome || muniNome;
      state.jogadorPrefeito.uf = state.jogadorPrefeito.uf || muniUf;
      state.jogadorPrefeito.foto = (state.jogadorPrefeito.foto && state.jogadorPrefeito.foto !== '/photos/governador_generic.jpg') ? state.jogadorPrefeito.foto : '/photos/prefeito_generic.jpg';
      if (state.jogadorPrefeito.aprovacaoLocal === undefined || isNaN(state.jogadorPrefeito.aprovacaoLocal)) {
        state.jogadorPrefeito.aprovacaoLocal = 60;
      }
    }
  } else if (state.cargoJogavel === 'GOVERNADOR') {
    const targetUf = state.jogadorGovernador?.uf || state.localidadeId || 'SP';
    const govPreset = state.governadores?.find(g => g.uf === targetUf) || BRAZIL_GOVERNORS.find(bg => bg.uf === targetUf) || BRAZIL_GOVERNORS[0];

    if (!state.jogadorGovernador) {
      state.jogadorGovernador = {
        id: govPreset.id,
        characterId: govPreset.characterId || 6001,
        titleId: govPreset.titleId || TITLE_IDS.TITLE_GOVERNOR,
        nome: govPreset.nome || 'Governador Eleito',
        sobrenome: '',
        partido: govPreset.partido || 'Republicanos',
        foto: govPreset.foto || '/photos/tarcisio_freitas.jpg',
        uf: govPreset.uf || 'SP',
        estado: govPreset.estado || 'São Paulo',
        regiao: govPreset.regiao || 'sudeste',
        aprovacaoLocal: govPreset.aprovacaoLocal || 60,
        relacaoPresidente: govPreset.afinidadeGoverno || 50,
        caixaEstadualMi: 450,
        reputacaoEstadual: 65,
        emCrisePolitica: false,
        mesesRestantesCrise: undefined,
        historicoRepassesFederaisMi: 0,
        obrasFederaisAtivas: []
      };
    } else {
      // Garante ID e characterId canônicos do cargo ocupado mantendo dados do jogador
      state.jogadorGovernador.id = state.jogadorGovernador.id || govPreset.id;
      state.jogadorGovernador.characterId = state.jogadorGovernador.characterId || govPreset.characterId;
      state.jogadorGovernador.titleId = TITLE_IDS.TITLE_GOVERNOR;
      state.jogadorGovernador.uf = state.jogadorGovernador.uf || govPreset.uf;
      state.jogadorGovernador.estado = state.jogadorGovernador.estado || govPreset.estado;
      state.jogadorGovernador.regiao = state.jogadorGovernador.regiao || govPreset.regiao;
      state.jogadorGovernador.nome = state.jogadorGovernador.nome || govPreset.nome || 'Governador Eleito';
      state.jogadorGovernador.foto = state.jogadorGovernador.foto || govPreset.foto || '/photos/governador_generic.jpg';

      if (state.jogadorGovernador.aprovacaoLocal === undefined || isNaN(state.jogadorGovernador.aprovacaoLocal)) {
        state.jogadorGovernador.aprovacaoLocal = govPreset.aprovacaoLocal || 65;
      }
      if (state.jogadorGovernador.relacaoPresidente === undefined || isNaN(state.jogadorGovernador.relacaoPresidente)) {
        state.jogadorGovernador.relacaoPresidente = 50;
      }
      if (state.jogadorGovernador.caixaEstadualMi === undefined || isNaN(state.jogadorGovernador.caixaEstadualMi)) {
        state.jogadorGovernador.caixaEstadualMi = 450;
      }
      if (!Array.isArray(state.jogadorGovernador.obrasFederaisAtivas)) {
        state.jogadorGovernador.obrasFederaisAtivas = [];
      }
    }

    // Sincroniza o array de governadores para que o Governador do Estado ocupado seja a entidade do jogador
    if (Array.isArray(state.governadores)) {
      const idx = state.governadores.findIndex(g => g.uf === state.jogadorGovernador!.uf || g.id === state.jogadorGovernador!.id);
      if (idx !== -1) {
        state.governadores[idx] = {
          ...state.governadores[idx],
          id: state.jogadorGovernador.id,
          characterId: state.jogadorGovernador.characterId,
          titleId: TITLE_IDS.TITLE_GOVERNOR,
          nome: state.jogadorGovernador.nome,
          partido: state.jogadorGovernador.partido,
          foto: state.jogadorGovernador.foto,
          aprovacaoLocal: state.jogadorGovernador.aprovacaoLocal,
          afinidadeGoverno: state.jogadorGovernador.relacaoPresidente,
          relacaoPresidente: state.jogadorGovernador.relacaoPresidente,
          emCrisePolitica: state.jogadorGovernador.emCrisePolitica
        };
      }
    }
  }

  if (Array.isArray(state.governadores)) {
    state.governadores.forEach(g => {
      if (g.relacaoPresidente === undefined || isNaN(g.relacaoPresidente)) {
        g.relacaoPresidente = g.afinidadeGoverno ?? 50;
      }
    });
  }

  if (!state.prefeitos) {
    state.prefeitos = {};
  } else {
    Object.entries(state.prefeitos).forEach(([id, p]) => {
      if (!p.id) p.id = id;
      if (p.pontosPoder === undefined || isNaN(p.pontosPoder)) {
        p.pontosPoder = 50;
      }
      if (p.relacaoComJogador === undefined || isNaN(p.relacaoComJogador)) {
        p.relacaoComJogador = 50;
      }
      if (!p.statusRegional) {
        p.statusRegional = p.apoiaJogador ? 'aliado' : 'neutro';
      }
    });
  }
  if (!Array.isArray(state.construcoesEmAndamento)) {
    state.construcoesEmAndamento = [];
  } else {
    // Sanitização de obras concluídas que ainda constavam na fila
    const pendentes = [];
    for (const obra of state.construcoesEmAndamento) {
      if (obra && obra.mesesRestantes <= 0) {
        completeWorkAndActivateFactory(obra, state);
      } else if (obra) {
        pendentes.push(obra);
      }
    }
    state.construcoesEmAndamento = pendentes;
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

  // Ensure popularidade structure
  if (!state.popularidade || typeof state.popularidade !== 'object') {
    state.popularidade = {
      geral: 50,
      rejeicao: 35,
      regioes: {
        norte: 50,
        nordeste: 55,
        centro_oeste: 48,
        sudeste: 52,
        sul: 47
      },
      classes: {
        classe_ab: 45,
        classe_c: 50,
        classe_de: 55
      },
      grupos: {
        mercado: 50,
        evangelicos: 48,
        agro: 45,
        sindicatos: 55,
        servidores: 52,
        militares_seguranca: 48,
        operarios: 52,
        advogados: 50,
        empresarios: 50,
        professores: 52
      },
      historico: [
        { mes: state.mes || 1, ano: state.ano || 1, aprovacao: 50, rejeicao: 35, pib: state.economia?.pibGrowth || 2.3, inflacao: state.economia?.inflation || 4.2 }
      ]
    };
  } else {
    if (typeof state.popularidade.geral !== 'number' || isNaN(state.popularidade.geral)) {
      state.popularidade.geral = 50;
    }
    if (typeof state.popularidade.rejeicao !== 'number' || isNaN(state.popularidade.rejeicao)) {
      state.popularidade.rejeicao = Math.max(5, Math.min(95, 100 - state.popularidade.geral - 8));
    }
    if (!state.popularidade.regioes || typeof state.popularidade.regioes !== 'object') {
      state.popularidade.regioes = { norte: 50, nordeste: 55, centro_oeste: 48, sudeste: 52, sul: 47 };
    }
    if (!state.popularidade.classes || typeof state.popularidade.classes !== 'object') {
      state.popularidade.classes = { classe_ab: 45, classe_c: 50, classe_de: 55 };
    } else {
      if (state.popularidade.classes.classe_ab === undefined || state.popularidade.classes.classe_ab === null) state.popularidade.classes.classe_ab = 45;
      if (state.popularidade.classes.classe_c === undefined || state.popularidade.classes.classe_c === null) state.popularidade.classes.classe_c = 50;
      if (state.popularidade.classes.classe_de === undefined || state.popularidade.classes.classe_de === null) state.popularidade.classes.classe_de = 55;
    }
    if (!state.popularidade.grupos || typeof state.popularidade.grupos !== 'object') {
      state.popularidade.grupos = { mercado: 50, evangelicos: 48, agro: 45, sindicatos: 55, servidores: 52, militares_seguranca: 48, operarios: 52, advogados: 50, empresarios: 50, professores: 52 };
    }
    if (!Array.isArray(state.popularidade.historico)) {
      state.popularidade.historico = [];
    }
  }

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

  if (state.eventoDelacaoPremiadaAtivo === undefined) {
    state.eventoDelacaoPremiadaAtivo = null;
  }
  if (typeof state.conversaPGRDelacaoAtiva !== 'boolean') {
    state.conversaPGRDelacaoAtiva = false;
  }
  if (state.eventoConversaPGRAtivo === undefined) {
    state.eventoConversaPGRAtivo = null;
  }
  if (state.eventoRecusaPGRAtivo === undefined) {
    state.eventoRecusaPGRAtivo = null;
  }
  if (state.eventoInterferenciaPGRAtivo === undefined) {
    state.eventoInterferenciaPGRAtivo = null;
  }
  if (state.eventoAtivoPopup === undefined) {
    state.eventoAtivoPopup = null;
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
