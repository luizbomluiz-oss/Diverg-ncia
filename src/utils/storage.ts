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
import { normalizeTraitId, getTraitDefinition, getPoliticianSkills } from './traitEvaluator';
import { rehydratePresetTraitsInState } from '../data/presetPoliticians';
import { getPoliticianDynamicAge, getPoliticianDynamicHealth, resolveCanonicalPoliticianBirth } from './politicianEvaluator';
import { gerarBancoDeputados } from '../data/deputados';
import { INITIAL_STF } from '../data/stf';
import { JURISTAS_DATABASE } from '../data/juristasDatabase';
import { getMayorStaticDna, getMayorCanonicalId } from './portraitGenerator';
import {
  syncAllEntitiesCaixaPessoal,
  syncPartyPresidenciesByWealth,
  syncCongressPresidenciesByWealth,
  distributeCommissionsByWealthRank
} from './politicalWealthLogic';
import { syncAllPartiesFinances } from './partyWealthLogic';
import { INITIAL_PARTIES } from '../data/parties';
import customEntitiesJson from '../data/customEntities.json';
import customPhotosJson from '../data/customPhotos.json';

const STORAGE_KEY = 'planalto_saves';
const MAX_SAVES = 5;

export function sanitizeGameState(state: GameState): GameState {
  if (!state) return state;

  state = bindEntityToOffice(state);

  // Reidrata traits de políticos conhecidos e presets
  rehydratePresetTraitsInState(state);

  try {
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      localStorage.removeItem('divergencia_game_state');
    }
  } catch (e) {}

  if (typeof state.debugMode !== 'boolean') {
    state.debugMode = true;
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
    const norm = traits.map(t => {
      const key = typeof t === 'string' ? t : (t?.id ? String(t.id) : String(t || ''));
      const def = getTraitDefinition(key, state);
      return normalizeTraitId(def?.id || key || 'technocrat');
    }).filter(Boolean);
    return Array.from(new Set(norm));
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
  const currentMonth = ((Math.max(1, state.mes || 1) - 1) % 12) + 1;
  const canonicalDeputadosList = gerarBancoDeputados();
  const canonicalSenadoresList = gerarBancoSenadores();
  const canonicalJuristasList = JURISTAS_DATABASE;
  const canonicalSTFList = INITIAL_STF;

  const canonicalEntityMap = new Map<string, number>();

  canonicalDeputadosList.forEach(d => {
    if (d.id) canonicalEntityMap.set(String(d.id), d.idade);
    const norm = (d.nome || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (norm) canonicalEntityMap.set(norm, d.idade);
  });

  canonicalSenadoresList.forEach(s => {
    if (s.id) canonicalEntityMap.set(String(s.id), s.idade);
    const norm = (s.nome || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (norm) canonicalEntityMap.set(norm, s.idade);
  });

  canonicalSTFList.forEach(j => {
    if (j.id) canonicalEntityMap.set(String(j.id), j.idade);
    const norm = (j.nome || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (norm) canonicalEntityMap.set(norm, j.idade);
  });

  canonicalJuristasList.forEach(j => {
    if (j.id) canonicalEntityMap.set(String(j.id), j.idade);
    const norm = (j.nome || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    if (norm) canonicalEntityMap.set(norm, j.idade);
  });

  const updateEntityAgeAndHealth = (entity: any) => {
    if (!entity) return;

    // 1. Reconciliação biográfica estrita para figuras reais / canônicas
    const canonicalBirth = resolveCanonicalPoliticianBirth(entity);
    if (canonicalBirth) {
      entity.anoNascimento = canonicalBirth.birthYear;
      entity.mesNascimento = canonicalBirth.birthMonth || 1;
      entity.idadeInicial = 2026 - canonicalBirth.birthYear;
      if (entity.dataNascimento) {
        entity.dataNascimento.ano = canonicalBirth.birthYear;
        entity.dataNascimento.mes = canonicalBirth.birthMonth || 1;
      }
      if (entity.nascimento) {
        entity.nascimento.ano = canonicalBirth.birthYear;
        entity.nascimento.mes = canonicalBirth.birthMonth || 1;
      }
    } else {
      // 2. Se for deputado, senador, jurista ou ministro do STF, reconcilia com a idade inicial do banco
      if (!entity.anoNascimento || entity.anoNascimento > 2008 || entity.anoNascimento < 1920) {
        const normName = (entity.nome || entity.name || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        const canAge = (entity.id && canonicalEntityMap.get(String(entity.id))) || (normName && canonicalEntityMap.get(normName));
        if (typeof canAge === 'number' && canAge >= 18 && canAge <= 85) {
          entity.idadeInicial = canAge;
          entity.anoNascimento = 2026 - canAge;
        } else {
          // Se a entidade não tiver ano de nascimento válido, estabelece baseline a partir da idade inicial ou idade atual no início do jogo em 2026
          const elapsedYears = Math.max(0, currentYear - 2026);
          const baseAgeIn2026 = (typeof entity.idade === 'number' && entity.idade >= 18 && entity.idade <= 85)
            ? Math.max(18, entity.idade - elapsedYears)
            : (entity.idadeInicial || 50);
          entity.idadeInicial = baseAgeIn2026;
          entity.anoNascimento = 2026 - baseAgeIn2026;
        }
      }
    }

    entity.idade = getPoliticianDynamicAge(entity, currentYear, currentMonth);
    entity.saude = getPoliticianDynamicHealth(entity, state);
    entity.stats = getPoliticianSkills(entity);
  };

  if (!state.senadores || !Array.isArray(state.senadores) || state.senadores.length !== 81) {
    state.senadores = gerarBancoSenadores();
  }

  // Normalização estrita de fotos e IDs de autoridades por ID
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
  if (Array.isArray(state.deputadosLicenciados)) state.deputadosLicenciados.forEach(updateEntityAgeAndHealth);
  if (Array.isArray(state.ministros)) state.ministros.forEach(updateEntityAgeAndHealth);
  if (Array.isArray(state.governadores)) state.governadores.forEach(updateEntityAgeAndHealth);
  if (Array.isArray(state.bancoSuplentes)) state.bancoSuplentes.forEach(updateEntityAgeAndHealth);
  if (Array.isArray(state.bancoJuristas)) state.bancoJuristas.forEach(updateEntityAgeAndHealth);
  if (state.prefeitos && typeof state.prefeitos === 'object') {
    Object.values(state.prefeitos).forEach(updateEntityAgeAndHealth);
  }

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

  // Garante a sanitização e sincronização dos Caixas, PIB Local e Eficiência Fiscal Federativa (100% estável)
  if (state.fatorEficienciaMunicipal && typeof state.fatorEficienciaMunicipal === 'object') {
    Object.keys(state.fatorEficienciaMunicipal).forEach(k => {
      state.fatorEficienciaMunicipal![k] = 1.0;
    });
  }
  if (state.fatorEficienciaMicrorregiao && typeof state.fatorEficienciaMicrorregiao === 'object') {
    Object.keys(state.fatorEficienciaMicrorregiao).forEach(k => {
      state.fatorEficienciaMicrorregiao![k] = 1.0;
    });
  }
  if (state.fatorEficienciaEstadual && typeof state.fatorEficienciaEstadual === 'object') {
    Object.keys(state.fatorEficienciaEstadual).forEach(k => {
      state.fatorEficienciaEstadual![k] = 1.0;
    });
  }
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

  // Sincroniza Caixa Pessoal, Presidências Partidárias, Presidência das Casas e Distribuição de Comissões por Riqueza
  syncAllEntitiesCaixaPessoal(state);
  syncPartyPresidenciesByWealth(state);
  syncCongressPresidenciesByWealth(state);
  distributeCommissionsByWealthRank(state);

  // Sincroniza Dossiês Partidários e Caixa do Partido
  if (Array.isArray(state.partidos)) {
    state.partidos.forEach(p => {
      const canonical = INITIAL_PARTIES.find(ip => ip.id === p.id || ip.sigla.toUpperCase() === p.sigla.toUpperCase());
      if (canonical) {
        p.numeroEleitoral = p.numeroEleitoral || canonical.numeroEleitoral;
        p.fundacaoAno = p.fundacaoAno || canonical.fundacaoAno;
        p.sedeNacional = p.sedeNacional || canonical.sedeNacional;
        p.membrosFiliadosAprox = p.membrosFiliadosAprox || canonical.membrosFiliadosAprox;
        p.governadoresCount = p.governadoresCount || canonical.governadoresCount;
        p.prefeitosCount = p.prefeitosCount || canonical.prefeitosCount;
        p.faccoesInternas = p.faccoesInternas || canonical.faccoesInternas;
        p.escandalosHistoricos = p.escandalosHistoricos || canonical.escandalosHistoricos;
        p.historiaResumo = p.historiaResumo || canonical.historiaResumo;
      }
    });
    syncAllPartiesFinances(state);
  }

  // Preservação e integridade do Banco de Fotos e Customizações do Modo Debug
  if (state.photoLibrary && !Array.isArray(state.photoLibrary)) {
    state.photoLibrary = [];
  }
  if (state.customTraits && typeof state.customTraits !== 'object') {
    state.customTraits = {};
  }
  if (!Array.isArray(state.deletedTraitIds)) {
    state.deletedTraitIds = state.deletedTraitIds ? [String(state.deletedTraitIds)] : [];
  }
  if (!Array.isArray(state.deletedEntityIds)) {
    state.deletedEntityIds = state.deletedEntityIds ? [String(state.deletedEntityIds)] : [];
  }
  if (!Array.isArray(state.deletedPhotoIds)) {
    state.deletedPhotoIds = state.deletedPhotoIds ? [String(state.deletedPhotoIds)] : [];
  }
  if (state.customEntities && !Array.isArray(state.customEntities)) {
    state.customEntities = [];
  }
  if (!Array.isArray(state.customEntities)) {
    state.customEntities = [];
  }
  if (state.bancoDeputados && !Array.isArray(state.bancoDeputados)) state.bancoDeputados = [];
  if (state.bancoSenadores && !Array.isArray(state.bancoSenadores)) state.bancoSenadores = [];
  if (state.bancoGovernadores && !Array.isArray(state.bancoGovernadores)) state.bancoGovernadores = [];
  if (state.bancoPrefeitos && !Array.isArray(state.bancoPrefeitos)) state.bancoPrefeitos = [];
  if (state.bancoMinistraveis && !Array.isArray(state.bancoMinistraveis)) state.bancoMinistraveis = [];

  // Reconcilia entidades customizadas permanentes do repositório
  if (Array.isArray(customEntitiesJson) && customEntitiesJson.length > 0) {
    const deletedSet = new Set((state.deletedEntityIds || []).map(String));
    customEntitiesJson.forEach((ce: any) => {
      if (!ce || deletedSet.has(String(ce.id)) || deletedSet.has(String(ce.characterId))) return;

      // 1. Garante que está em state.customEntities
      if (!state.customEntities!.some(c => String(c.id) === String(ce.id))) {
        state.customEntities!.push(ce);
      }

      const roleStr = (ce.cargo || ce.category || ce.roleLabel || '').toLowerCase();

      // 2. Se for suplente, injeta em state.bancoSuplentes
      if (roleStr.includes('suplente') || roleStr.includes('reserva') || ce.category === 'suplente') {
        if (!Array.isArray(state.bancoSuplentes)) state.bancoSuplentes = [];
        if (!state.bancoSuplentes.some(s => String(s.id) === String(ce.id))) {
          state.bancoSuplentes.push({
            id: String(ce.id),
            characterId: ce.characterId || Number(ce.id) || 9999,
            titleId: ce.titleId || 250,
            nome: ce.nome,
            partido: ce.partido || ce.partidoId || 'Sem Partido',
            partidoId: (ce.partidoId || ce.partido || 'ind').toLowerCase(),
            estado: ce.estado || ce.uf || 'DF',
            ordem: ce.ordem || 30,
            idade: ce.idade || 45,
            competencia: ce.competencia ?? 50,
            experiencia: ce.experiencia ?? 10,
            custoApoio: ce.custoApoio ?? 20,
            votosEleicao: ce.votosEleicao ?? 40000,
            traits: Array.isArray(ce.traits) ? ce.traits : [],
            foto: ce.foto || '/photos/suplente_generic.jpg',
            biografia: ce.biografia || 'Suplente cadastrado no Modo Debug.',
            status: ce.status || 'disponivel',
            cargo: ce.cargo || 'Suplente / Político'
          } as any);
        }
      }

      // 3. Se for deputado, injeta em state.bancoDeputados e state.deputados
      if (roleStr.includes('deputado')) {
        if (!Array.isArray(state.deputados)) state.deputados = [];
        if (!state.deputados.some(d => String(d.id) === String(ce.id))) {
          state.deputados.push({
            id: String(ce.id),
            nome: ce.nome,
            partido: ce.partido || ce.partidoId || 'Sem Partido',
            estado: ce.estado || ce.uf || 'DF',
            idade: ce.idade || 48,
            competencia: ce.competencia ?? 60,
            lealdade: ce.lealdade ?? 50,
            fidelidadeGoverno: ce.fidelidadeGoverno ?? ce.lealdade ?? 50,
            traits: Array.isArray(ce.traits) ? ce.traits : [],
            foto: ce.foto || ce.avatarUrl || '/photos/lula.jpg',
            custoApoio: ce.custoApoio ?? 30,
            experiencia: ce.experiencia ?? 10
          } as any);
        }
      }

      // 4. Se for senador, injeta em state.senadores
      if (roleStr.includes('senador')) {
        if (!Array.isArray(state.senadores)) state.senadores = [];
        if (!state.senadores.some(s => String(s.id) === String(ce.id))) {
          state.senadores.push({
            id: String(ce.id),
            nome: ce.nome,
            partido: ce.partido || ce.partidoId || 'Sem Partido',
            estado: ce.estado || ce.uf || 'DF',
            idade: ce.idade || 55,
            competencia: ce.competencia ?? 65,
            lealdade: ce.lealdade ?? 50,
            fidelidadeGoverno: ce.fidelidadeGoverno ?? ce.lealdade ?? 50,
            traits: Array.isArray(ce.traits) ? ce.traits : [],
            foto: ce.foto || ce.avatarUrl || '/photos/rodrigo_pacheco.jpg',
            custoApoio: ce.custoApoio ?? 35,
            experiencia: ce.experiencia ?? 15
          } as any);
        }
      }
    });
  }

  // Reconcilia fotos da biblioteca
  if (Array.isArray(customPhotosJson) && customPhotosJson.length > 0) {
    if (!Array.isArray(state.photoLibrary)) state.photoLibrary = [];
    const delPhotoSet = new Set((state.deletedPhotoIds || []).map(String));
    customPhotosJson.forEach((p: any) => {
      if (p && !delPhotoSet.has(String(p.id)) && !state.photoLibrary!.some(x => x.id === p.id || x.url === p.url)) {
        state.photoLibrary!.unshift(p);
      }
    });
  }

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

import bundledBaseGameConfig from '../data/customBaseParameters.json';

export const BASE_GAME_PARAMS_KEY = 'brasim_base_game_parameters_v1';

let saveBaseGameDebounceTimer: any = null;

export const saveBaseGameParameters = async (state: GameState, immediate: boolean = true): Promise<boolean> => {
  try {
    const sanitizedState = sanitizeGameState(state);
    // Salva a partida ativa em uso
    saveGame(sanitizedState);
    // Grava como o novo baseline permanente do jogo base no navegador
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      localStorage.setItem(BASE_GAME_PARAMS_KEY, JSON.stringify(sanitizedState));
    }

    const doServerSync = async (): Promise<boolean> => {
      if (typeof window !== 'undefined') {
        try {
          const res = await fetch('/api/save-base-game', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(sanitizedState)
          });
          if (res.ok) {
            console.log('✅ [Storage] Parâmetros base sincronizados com src/data/customBaseParameters.json para exportação no Vercel!');
            window.dispatchEvent(new CustomEvent('base-game-saved', { detail: { success: true, timestamp: Date.now() } }));
            return true;
          }
        } catch (err) {
          console.warn('ℹ️ Servidor de escrita local indisponível; parâmetros mantidos no localStorage e disponíveis para exportação manual.');
        }
      }
      return false;
    };

    if (immediate) {
      if (saveBaseGameDebounceTimer) clearTimeout(saveBaseGameDebounceTimer);
      return await doServerSync();
    } else {
      if (saveBaseGameDebounceTimer) clearTimeout(saveBaseGameDebounceTimer);
      saveBaseGameDebounceTimer = setTimeout(() => {
        doServerSync();
      }, 350);
      return true;
    }
  } catch (e) {
    console.error('Failed to save base game parameters:', e);
    return false;
  }
};

export const getSavedBaseGameParameters = (): GameState | null => {
  try {
    // 1. Tenta carregar do localStorage do navegador atual
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      const raw = localStorage.getItem(BASE_GAME_PARAMS_KEY);
      if (raw) {
        try {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object' && Object.keys(parsed).length > 2) {
            return sanitizeGameState(parsed);
          }
        } catch (err) {
          console.error('Erro ao ler BASE_GAME_PARAMS_KEY do localStorage:', err);
        }
      }
    }

    // 2. Se o localStorage estiver limpo (ex: deploy novo no Vercel), usa os parâmetros embutidos no repositório
    if (bundledBaseGameConfig && typeof bundledBaseGameConfig === 'object' && Object.keys(bundledBaseGameConfig).length > 2) {
      return sanitizeGameState(bundledBaseGameConfig as any);
    }

    return null;
  } catch (e) {
    console.error('Failed to load base game parameters:', e);
    return null;
  }
};

/**
 * Faz download das configurações completas do jogo base em formato JSON
 */
export const downloadBaseGameConfigJson = (state: GameState): void => {
  try {
    const sanitized = sanitizeGameState(state);
    const jsonStr = JSON.stringify(sanitized, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'customBaseParameters.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  } catch (e) {
    console.error('Erro ao baixar configurações do jogo base:', e);
  }
};

/**
 * Importa e aplica configurações completas do jogo base a partir de texto JSON
 */
export const importBaseGameConfigFromJson = (jsonText: string): GameState => {
  const parsed = JSON.parse(jsonText);
  const sanitized = sanitizeGameState(parsed);
  saveBaseGameParameters(sanitized);
  return sanitized;
};
