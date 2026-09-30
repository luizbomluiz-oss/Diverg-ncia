import { GameState, Governor, Prefeito } from '../types';
import { CharacterStats } from '../types/character';
import { BRAZIL_GOVERNORS } from '../data/governors';
import { BANCO_PREFEITOS_REGIONAL, getPrefeitoById, buscarOuGerarCidadeJogavel, CIDADES_JOGAVEIS_PREFEITO } from '../data/prefeitosData';
import { SENADORES_DATABASE } from '../data/senadores';
import { gerarBancoDeputados } from '../data/deputados';
import { INITIAL_STF } from '../data/stf';
import { TITLE_IDS, getTitleDefinition, OfficeTitleDefinition } from '../types/office';
import { PRESET_CHARACTER_IDS } from '../types/politician';
import { EXPLICIT_PORTRAITS } from './governorApi';
import { getMayorStaticDna } from './portraitGenerator';
import { getPoliticianDynamicAge } from './politicianEvaluator';
import { lockAndEnsurePoliticianTraits } from '../data/biographicTraits';
import { getPoliticianSkills, getCharacterActiveTraits, resolveCharacterTitleId } from './traitEvaluator';
import { resolveNumericCharacterId } from './politicianGenerator';

export interface OfficeQuery {
  cargo: 'GOVERNADOR' | 'PRESIDENTE' | 'PREFEITO' | 'MINISTRO' | 'PGR' | 'DEPUTADO' | 'SENADOR' | 'STF' | string;
  uf?: string;
  municipioId?: string;
  municipioNome?: string;
  titulo?: string;
  id?: string;
  characterId?: number;
  nome?: string;
  partido?: string;
  pasta?: string;
  dna?: any;
}

export interface ResolvedEntityData {
  characterId: number;
  id: string;
  nome: string;
  sobrenome: string;
  nomeCompleto: string;
  foto: string;
  dna?: any;
  idade: number;
  anoNascimento?: number;
  partido: string;
  partidoId: string;
  ideologia?: string;
  biografia: string;
  slogan?: string;
  traits: string[];

  // Título / Cargo / Função com ID próprio vinculado à Entidade
  titleId: number;
  titleDef: OfficeTitleDefinition;
  cargo: string;
  funcao: string;
  categoriaCargo: string;
  tierCargo: number;
  jurisdicao: string;

  // Competências dinâmicas
  skills: CharacterStats;
  activeTraits: any[];
  effectiveStats: CharacterStats;
  aprovacao?: number;
  lealdade?: number;
  caixaPessoal?: number;
  statusPolitico?: string;
  raw: any;
}

function getDeterministicCharacterId(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return 5500 + (Math.abs(hash) % 4000);
}

/**
 * Motor central de resolução de entidades para cargos e títulos.
 * Verifica o cargo (ex: PRESIDENTE, GOVERNADOR, PREFEITO, MINISTRO, PGR, STF, DEPUTADO, SENADOR),
 * localiza a entidade que ocupa aquela função no GameState ou na base canônica,
 * e vincula a entidade oficial ao título do cargo correspondente com seu ID próprio.
 */
export function resolveEntityForOffice(query: OfficeQuery, state?: GameState): any {
  if (!query) return null;

  const cargoUpper = (query.cargo || '').toUpperCase();

  // 1. PRESIDENTE DA REPÚBLICA (ID: 100)
  if (cargoUpper.includes('PRESIDENTE') && !cargoUpper.includes('CAMARA') && !cargoUpper.includes('CÂMARA') && !cargoUpper.includes('SENADO') && !cargoUpper.includes('STF')) {
    if (state?.presidente) {
      const p = state.presidente;
      const charId = p.characterId || 1001;
      return {
        ...p,
        id: p.id || 'presidente',
        characterId: charId,
        titleId: TITLE_IDS.TITLE_PRESIDENT,
        cargo: 'Presidente da República',
        funcao: 'Chefe de Estado e de Governo da República',
        jurisdicao: 'República Federativa do Brasil',
        nomeCompleto: p.sobrenome ? `${p.nome} ${p.sobrenome}` : p.nome,
        foto: p.foto || '/photos/lula.jpg',
        traits: lockAndEnsurePoliticianTraits(p)
      };
    }
    return {
      id: 'presidente',
      characterId: PRESET_CHARACTER_IDS.LULA,
      titleId: TITLE_IDS.TITLE_PRESIDENT,
      nome: 'Luiz Inácio',
      sobrenome: 'Lula da Silva',
      nomeCompleto: 'Luiz Inácio Lula da Silva',
      partido: 'PT',
      partidoId: 'pt',
      cargo: 'Presidente da República',
      funcao: 'Chefe de Estado e de Governo da República',
      jurisdicao: 'República Federativa do Brasil',
      foto: '/photos/lula.jpg',
      traits: ['ex_president', 'sindicalista', 'populist', 'charismatic', 'master_orator']
    };
  }

  // 2. PROCURADOR-GERAL DA REPÚBLICA (PGR - ID: 800)
  if (cargoUpper.includes('PGR') || cargoUpper.includes('PROCURADOR')) {
    if (state?.pgr) {
      const pgr = state.pgr;
      const charId = pgr.characterId || PRESET_CHARACTER_IDS.GONET;
      return {
        ...pgr,
        id: pgr.id || 'pgr',
        characterId: charId,
        titleId: TITLE_IDS.TITLE_PGR,
        cargo: 'Procurador-Geral da República',
        funcao: 'Chefe do Ministério Público da União',
        jurisdicao: 'Poder Judiciário e MPF Federal',
        nomeCompleto: pgr.nome,
        foto: pgr.foto || '/photos/paulo_gonet.jpg',
        traits: lockAndEnsurePoliticianTraits(pgr)
      };
    }
    return {
      id: 'pgr-paulo-gonet',
      characterId: PRESET_CHARACTER_IDS.GONET,
      titleId: TITLE_IDS.TITLE_PGR,
      nome: 'Paulo Gonet',
      sobrenome: 'Branco',
      nomeCompleto: 'Paulo Gonet Branco',
      partido: 'Independente / MPF',
      partidoId: 'mpf',
      cargo: 'Procurador-Geral da República',
      funcao: 'Chefe do Ministério Público da União',
      jurisdicao: 'Poder Judiciário e MPF Federal',
      foto: '/photos/paulo_gonet.jpg',
      traits: ['lawyer', 'professor', 'technocrat']
    };
  }

  // 3. MINISTRO DE ESTADO (ID: 600)
  if (cargoUpper.includes('MINISTR') && !cargoUpper.includes('STF')) {
    if (state && Array.isArray(state.ministros)) {
      const searchStr = (query.pasta || query.nome || query.id || '').toLowerCase();
      const foundMin = state.ministros.find(m => 
        (query.id && m.id === query.id) ||
        (query.characterId && m.characterId === query.characterId) ||
        (query.pasta && m.pasta?.toLowerCase().includes(query.pasta.toLowerCase())) ||
        (searchStr && (m.pasta?.toLowerCase().includes(searchStr) || m.nome?.toLowerCase().includes(searchStr)))
      );
      if (foundMin) {
        return {
          ...foundMin,
          titleId: TITLE_IDS.TITLE_MINISTER,
          cargo: (foundMin as any).pasta || (foundMin as any).cargo || 'Ministro de Estado',
          funcao: `Titular do ${foundMin.pasta || 'Ministério setorial'}`,
          jurisdicao: 'Executivo Federal',
          traits: lockAndEnsurePoliticianTraits(foundMin)
        };
      }
    }
  }

  // 4. SUPREMO TRIBUNAL FEDERAL (STF - ID: 700 / 710)
  if (cargoUpper.includes('STF') || cargoUpper.includes('JUIZ') || cargoUpper.includes('MAGISTRADO')) {
    if (state?.stf && Array.isArray(state.stf.ministros)) {
      const searchStr = (query.nome || query.id || '').toLowerCase();
      const foundJust = state.stf.ministros.find((j, idx) => 
        (query.id && String(j.id) === String(query.id)) ||
        (query.characterId && j.characterId === query.characterId) ||
        (searchStr && j.nome?.toLowerCase().includes(searchStr))
      );
      if (foundJust) {
        const isPres = foundJust.nome.toLowerCase().includes('barroso') || state.stf.ministros[0]?.id === foundJust.id;
        return {
          ...foundJust,
          characterId: foundJust.characterId || resolveNumericCharacterId(foundJust, foundJust.nome),
          titleId: isPres ? TITLE_IDS.TITLE_STF_PRESIDENT : TITLE_IDS.TITLE_STF_JUSTICE,
          cargo: isPres ? 'Presidente do STF' : 'Ministro do STF',
          funcao: isPres ? 'Presidente da Suprema Corte e do CNJ' : 'Ministro do Supremo Tribunal Federal',
          jurisdicao: 'Guarda da Constituição Federal',
          traits: lockAndEnsurePoliticianTraits(foundJust)
        };
      }
    }
  }

  // 5. GOVERNADOR DE ESTADO (ID: 200)
  if (cargoUpper === 'GOVERNADOR') {
    const ufNorm = (query.uf || 'SP').toUpperCase();
    
    // Procura primeiro no estado ativo se já houver uma instância carregada com histórico
    if (state && Array.isArray(state.governadores)) {
      const inState = state.governadores.find(g => 
        (query.id && g.id === query.id) ||
        (query.characterId && g.characterId === query.characterId) ||
        (g.uf && g.uf.toUpperCase() === ufNorm) ||
        (query.nome && g.nome.toLowerCase() === query.nome.toLowerCase())
      );
      if (inState) {
        const canonicalFallback = BRAZIL_GOVERNORS.find(bg => bg.uf.toUpperCase() === ufNorm);
        return {
          ...inState,
          id: inState.id || canonicalFallback?.id || `gov-${ufNorm.toLowerCase()}`,
          characterId: inState.characterId || canonicalFallback?.characterId || 6001,
          titleId: TITLE_IDS.TITLE_GOVERNOR,
          cargo: inState.cargo || `Governador de ${inState.estado || canonicalFallback?.estado || ufNorm}`,
          funcao: `Chefia do Poder Executivo Estadual de ${inState.estado || ufNorm}`,
          jurisdicao: `${inState.estado || ufNorm} (${ufNorm})`,
          foto: inState.foto || EXPLICIT_PORTRAITS[ufNorm] || (canonicalFallback ? EXPLICIT_PORTRAITS[canonicalFallback.id] : undefined) || `/photos/governador_generic.jpg`,
          traits: lockAndEnsurePoliticianTraits(inState)
        };
      }
    }

    // Busca na base canônica de governadores (BRAZIL_GOVERNORS) pelo ID, characterId, UF ou nome
    const canonical = BRAZIL_GOVERNORS.find(g => 
      (query.id && g.id === query.id) ||
      (query.characterId && g.characterId === query.characterId) ||
      (g.uf.toUpperCase() === ufNorm) ||
      (query.nome && g.nome.toLowerCase() === query.nome.toLowerCase())
    ) || BRAZIL_GOVERNORS[0];

    const fotoFinal = canonical.foto || EXPLICIT_PORTRAITS[canonical.uf] || EXPLICIT_PORTRAITS[canonical.id] || `/photos/governador_generic.jpg`;

    return {
      ...JSON.parse(JSON.stringify(canonical)),
      titleId: TITLE_IDS.TITLE_GOVERNOR,
      cargo: `Governador de ${canonical.estado}`,
      funcao: `Chefia do Poder Executivo Estadual de ${canonical.estado}`,
      jurisdicao: `${canonical.estado} (${canonical.uf})`,
      foto: fotoFinal,
      traits: lockAndEnsurePoliticianTraits(canonical)
    };
  }

  // 6. PREFEITO MUNICIPAL (ID: 500)
  if (cargoUpper === 'PREFEITO') {
    const searchId = query.id || query.municipioId;
    const searchNome = query.nome?.toLowerCase();
    const searchMuni = query.municipioNome?.toLowerCase();
    const searchCharId = query.characterId;

    if (state) {
      if (state.jogadorPrefeito) {
        const jp = state.jogadorPrefeito;
        if (
          (searchId && (jp.id === searchId || jp.municipioId === searchId)) ||
          (searchCharId && jp.characterId === searchCharId) ||
          (searchMuni && jp.municipioNome.toLowerCase() === searchMuni) ||
          (searchNome && jp.nome.toLowerCase() === searchNome)
        ) {
          return {
            ...jp,
            titleId: TITLE_IDS.TITLE_MAYOR,
            cargo: jp.cargo || `Prefeito de ${jp.municipioNome}`,
            funcao: `Chefia do Poder Executivo Municipal de ${jp.municipioNome}`,
            jurisdicao: `${jp.municipioNome} - ${jp.uf}`,
            traits: lockAndEnsurePoliticianTraits(jp)
          };
        }
      }

      if (state.prefeitos) {
        const inPrefeitos = Object.values(state.prefeitos).find(p => 
          (searchId && (p.id === searchId || p.municipioId === searchId)) ||
          (searchCharId && p.characterId === searchCharId) ||
          (searchMuni && p.municipioNome.toLowerCase() === searchMuni) ||
          (searchNome && p.nome.toLowerCase() === searchNome)
        );
        if (inPrefeitos) {
          return {
            ...inPrefeitos,
            titleId: TITLE_IDS.TITLE_MAYOR,
            cargo: inPrefeitos.cargo || `Prefeito de ${inPrefeitos.municipioNome}`,
            funcao: `Chefia do Executivo Municipal de ${inPrefeitos.municipioNome}`,
            jurisdicao: `${inPrefeitos.municipioNome} - ${inPrefeitos.uf}`,
            traits: lockAndEnsurePoliticianTraits(inPrefeitos)
          };
        }
      }
    }

    if (searchId) {
      const byId = getPrefeitoById(searchId);
      if (byId) {
        return {
          ...JSON.parse(JSON.stringify(byId)),
          titleId: TITLE_IDS.TITLE_MAYOR,
          cargo: `Prefeito de ${byId.municipioNome}`,
          funcao: `Chefia do Executivo Municipal de ${byId.municipioNome}`,
          jurisdicao: `${byId.municipioNome} - ${byId.uf}`,
          traits: lockAndEnsurePoliticianTraits(byId)
        };
      }
    }

    for (const lista of Object.values(BANCO_PREFEITOS_REGIONAL)) {
      const found = lista.find(p => 
        (searchId && (p.id === searchId || p.municipioId === searchId)) ||
        (searchCharId && p.characterId === searchCharId) ||
        (searchMuni && p.municipioNome.toLowerCase() === searchMuni) ||
        (searchNome && p.nome.toLowerCase() === searchNome)
      );
      if (found) {
        return {
          ...JSON.parse(JSON.stringify(found)),
          titleId: TITLE_IDS.TITLE_MAYOR,
          cargo: `Prefeito de ${found.municipioNome}`,
          funcao: `Chefia do Executivo Municipal de ${found.municipioNome}`,
          jurisdicao: `${found.municipioNome} - ${found.uf}`,
          traits: lockAndEnsurePoliticianTraits(found)
        };
      }
    }

    // Busca ou gera através do catálogo completo de municípios do Brasil
    const cidadeInfo = buscarOuGerarCidadeJogavel(searchId || query.municipioNome || query.nome || 'pref-sp-sao-paulo') || CIDADES_JOGAVEIS_PREFEITO[0];
    const generatedCharId = searchCharId || getDeterministicCharacterId(cidadeInfo.id);
    const nomeCompleto = query.nome || `${cidadeInfo.prefeitoPadrao.nome} ${cidadeInfo.prefeitoPadrao.sobrenome}`.trim();
    const partidoFinal = query.partido || cidadeInfo.prefeitoPadrao.partido || 'MDB';
    const staticDna = query.dna || getMayorStaticDna({
      id: cidadeInfo.id,
      municipioId: cidadeInfo.municipioId,
      municipioNome: cidadeInfo.municipioNome,
      uf: cidadeInfo.uf,
      nome: nomeCompleto,
      partido: partidoFinal,
      dna: (cidadeInfo.prefeitoPadrao as any).dna
    });

    return {
      id: cidadeInfo.id,
      characterId: generatedCharId,
      titleId: TITLE_IDS.TITLE_MAYOR,
      cargo: `Prefeito de ${cidadeInfo.municipioNome}`,
      funcao: `Chefia do Executivo Municipal de ${cidadeInfo.municipioNome}`,
      jurisdicao: `${cidadeInfo.municipioNome} - ${cidadeInfo.uf}`,
      traits: ['municipalista', 'gestor', 'articulador'],
      nome: nomeCompleto,
      partido: partidoFinal,
      foto: cidadeInfo.prefeitoPadrao.foto || '/photos/prefeito_generic.jpg',
      dna: staticDna,
      municipioId: cidadeInfo.municipioId,
      municipioNome: cidadeInfo.municipioNome,
      uf: cidadeInfo.uf,
      macrorregiaoId: cidadeInfo.macrorregiaoId,
      macrorregiaoNome: cidadeInfo.macrorregiaoNome,
      aprovacaoLocal: 62,
      pontosPoder: 75,
      alinhamentoGoverno: 50,
      reputacaoRegional: 65,
      relacaoComJogador: 50,
      statusRegional: 'neutro',
      apoiaJogador: false,
      biografia: cidadeInfo.prefeitoPadrao.biografia,
      caixaPessoal: 75,
      influenciaConsorcio: 22
    };
  }

  // 7. DEPUTADO FEDERAL OU PRESIDENTE DA CÂMARA (ID: 400 / 410)
  if (cargoUpper.includes('DEPUTAD') || cargoUpper.includes('CAMARA') || cargoUpper.includes('CÂMARA')) {
    if (state && Array.isArray(state.deputados)) {
      const searchStr = (query.nome || query.id || '').toLowerCase();
      const foundDep = state.deputados.find(d => 
        (query.id && d.id === query.id) ||
        (query.characterId && d.characterId === query.characterId) ||
        (searchStr && d.nome?.toLowerCase().includes(searchStr))
      );
      if (foundDep) {
        const isPresCamara = foundDep.characterId === 1016 || foundDep.id === 'dep_160541' || foundDep.nome?.includes('Lira') || foundDep.titleId === TITLE_IDS.TITLE_CHAMBER_PRESIDENT;
        return {
          ...foundDep,
          characterId: foundDep.characterId || resolveNumericCharacterId(foundDep, foundDep.nome),
          titleId: isPresCamara ? TITLE_IDS.TITLE_CHAMBER_PRESIDENT : TITLE_IDS.TITLE_DEPUTY,
          cargo: isPresCamara ? 'Presidente da Câmara dos Deputados' : ((foundDep as any).cargo || 'Deputado Federal'),
          funcao: isPresCamara ? 'Presidente da Câmara dos Deputados e 2º na Sucessão Presidencial' : 'Membro da Câmara dos Deputados',
          jurisdicao: foundDep.estado ? `Bancada de ${foundDep.estado}` : 'Câmara dos Deputados',
          traits: lockAndEnsurePoliticianTraits(foundDep)
        };
      }
    }
  }

  // 8. SENADOR DA REPÚBLICA OU PRESIDENTE DO SENADO (ID: 300 / 310)
  if (cargoUpper.includes('SENAD')) {
    if (state && Array.isArray(state.senadores)) {
      const searchStr = (query.nome || query.id || '').toLowerCase();
      const foundSen = state.senadores.find(s => 
        (query.id && s.id === query.id) ||
        (query.characterId && s.characterId === query.characterId) ||
        (searchStr && s.nome?.toLowerCase().includes(searchStr))
      );
      if (foundSen) {
        const isPresSenado = foundSen.characterId === 1015 || foundSen.id === 'sen_5558' || foundSen.nome?.includes('Pacheco') || foundSen.titleId === TITLE_IDS.TITLE_SENATE_PRESIDENT;
        return {
          ...foundSen,
          characterId: foundSen.characterId || resolveNumericCharacterId(foundSen, foundSen.nome),
          titleId: isPresSenado ? TITLE_IDS.TITLE_SENATE_PRESIDENT : TITLE_IDS.TITLE_SENATOR,
          cargo: isPresSenado ? 'Presidente do Senado Federal' : ((foundSen as any).cargo || 'Senador da República'),
          funcao: isPresSenado ? 'Presidente do Senado e do Congresso Nacional' : 'Representante dos Estados na Câmara Alta',
          jurisdicao: foundSen.estado ? `Senador pelo Estado de ${foundSen.estado}` : 'Senado Federal',
          traits: lockAndEnsurePoliticianTraits(foundSen)
        };
      }
    }
  }

  return null;
}

/**
 * Resolução completa e unificada de Dados por Entidade e Título/Cargo/Função.
 * Localiza a Entidade no GameState pelo seu ID ou characterId,
 * extrai seus atributos reais imutáveis (biografia, traços, fotos),
 * calcula dinamicamente a idade e as competências (base 10 + maturidade aleatória por idade),
 * e vincula o ID próprio do Título/Cargo/Função (OfficeTitleDefinition).
 */
export function resolveEntityData(raw: any, state?: GameState): ResolvedEntityData {
  const currentYear = 2026 + (state?.ano ? state.ano - 1 : 0);
  const currentMonth = ((Math.max(1, state?.mes || 1) - 1) % 12) + 1;

  if (!raw) {
    const dummyTitleDef = getTitleDefinition(TITLE_IDS.TITLE_DEPUTY);
    return {
      characterId: 9999,
      id: 'entidade_indefinida',
      nome: 'Autoridade',
      sobrenome: 'Pública',
      nomeCompleto: 'Autoridade Pública',
      foto: '/photos/deputado_generic.jpg',
      idade: 50,
      partido: 'IND',
      partidoId: 'ind',
      biografia: 'Dados cadastrais da autoridade não localizados.',
      traits: ['technocrat', 'pragmatic'],
      titleId: TITLE_IDS.TITLE_DEPUTY,
      titleDef: dummyTitleDef,
      cargo: dummyTitleDef.name,
      funcao: dummyTitleDef.description,
      categoriaCargo: dummyTitleDef.category,
      tierCargo: dummyTitleDef.tier,
      jurisdicao: 'Nacional',
      skills: { articulation: 10, management: 10, charisma: 10, integrity: 10, strategy: 10, pragmatism: 10 },
      activeTraits: [],
      effectiveStats: { articulation: 10, management: 10, charisma: 10, integrity: 10, strategy: 10, pragmatism: 10 },
      raw: null
    };
  }

  // 1. Identificar chaves de busca da Entidade
  const searchCharId = typeof raw === 'number' ? raw : (typeof raw?.characterId === 'number' ? raw.characterId : undefined);
  const searchId = typeof raw === 'string' ? raw : (raw?.id ? String(raw.id) : undefined);
  const searchNome = typeof raw === 'object' && raw?.nome ? String(raw.nome) : undefined;
  const searchPasta = typeof raw === 'object' && (raw?.pasta || raw?.cargo) ? String(raw.pasta || raw.cargo) : undefined;
  const searchUf = typeof raw === 'object' && (raw?.uf || raw?.estado) ? String(raw.uf || raw.estado).toUpperCase() : undefined;

  const norm = (s?: string) => s ? s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim() : '';
  const searchNorm = norm(searchNome);
  const resolvedCharId = searchCharId || (typeof raw === 'object' && raw?.nome ? resolveNumericCharacterId(raw, raw.nome) : undefined);

  const matchesEntity = (candidate: any) => {
    if (!candidate) return false;
    if (resolvedCharId && candidate.characterId === resolvedCharId) return true;
    if (searchId && (candidate.id === searchId || String(candidate.id) === searchId)) return true;
    if (searchNorm && searchNorm.length >= 3) {
      const cNorm = norm(candidate.nome);
      if (cNorm === searchNorm) return true;
      if (cNorm.length >= 4 && (cNorm.includes(searchNorm) || searchNorm.includes(cNorm))) return true;
    }
    return false;
  };

  // 2. Busca estrita da Entidade no GameState
  let liveEntity: any = null;

  if (state) {
    if (state.presidente && (
      (resolvedCharId && state.presidente.characterId === resolvedCharId) ||
      (searchId && (state.presidente.id === searchId || searchId === 'presidente')) ||
      matchesEntity(state.presidente)
    )) {
      liveEntity = state.presidente;
    } else if (state.jogadorGovernador && (
      (resolvedCharId && state.jogadorGovernador.characterId === resolvedCharId) ||
      (searchId && state.jogadorGovernador.id === searchId) ||
      matchesEntity(state.jogadorGovernador) ||
      (searchUf && state.jogadorGovernador.uf?.toUpperCase() === searchUf)
    )) {
      liveEntity = state.jogadorGovernador;
    } else if (state.jogadorPrefeito && (
      (resolvedCharId && state.jogadorPrefeito.characterId === resolvedCharId) ||
      (searchId && (state.jogadorPrefeito.id === searchId || state.jogadorPrefeito.municipioId === searchId)) ||
      matchesEntity(state.jogadorPrefeito)
    )) {
      liveEntity = state.jogadorPrefeito;
    } else if (state.pgr && (
      (resolvedCharId && state.pgr.characterId === resolvedCharId) ||
      (searchId && (state.pgr.id === searchId || searchId === 'pgr')) ||
      matchesEntity(state.pgr)
    )) {
      liveEntity = state.pgr;
    } else if (Array.isArray(state.ministros)) {
      liveEntity = state.ministros.find(m => 
        matchesEntity(m) ||
        (searchPasta && m.pasta && norm(m.pasta).includes(norm(searchPasta)))
      );
    }

    if (!liveEntity && Array.isArray(state.governadores)) {
      liveEntity = state.governadores.find(g => 
        matchesEntity(g) ||
        (searchUf && (g.uf?.toUpperCase() === searchUf || norm(g.estado) === norm(searchUf)))
      );
    }

    if (!liveEntity && state.prefeitos) {
      liveEntity = Object.values(state.prefeitos).find(p => 
        matchesEntity(p) ||
        (searchId && p.municipioId === searchId)
      );
    }

    if (!liveEntity && Array.isArray(state.stf?.ministros)) {
      liveEntity = state.stf.ministros.find(j => matchesEntity(j));
    }

    if (!liveEntity && Array.isArray(state.deputados)) {
      liveEntity = state.deputados.find(d => matchesEntity(d));
    }

    if (!liveEntity && Array.isArray(state.senadores)) {
      liveEntity = state.senadores.find(s => matchesEntity(s));
    }

    if (!liveEntity && Array.isArray(state.bancoSuplentes)) {
      liveEntity = state.bancoSuplentes.find(sup => matchesEntity(sup));
    }
  }

  // 3. Fallbacks canônicos de catálogo se não encontrado no GameState
  if (!liveEntity) {
    if (typeof raw === 'object' && raw) {
      liveEntity = raw;
    } else if (searchId?.startsWith('gov-') || resolvedCharId && resolvedCharId >= 6001 && resolvedCharId <= 6027) {
      liveEntity = BRAZIL_GOVERNORS.find(g => g.id === searchId || g.characterId === resolvedCharId);
    } else if (searchId?.startsWith('pref-')) {
      liveEntity = getPrefeitoById(searchId);
    } else if (searchId?.startsWith('sen_')) {
      liveEntity = SENADORES_DATABASE.find(s => s.id === searchId);
    } else if (searchId?.startsWith('dep_')) {
      liveEntity = gerarBancoDeputados().find(d => d.id === searchId);
    }
  }

  const merged = { ...(typeof raw === 'object' ? raw : {}), ...(liveEntity || {}) };

  // 4. Resolução Estrita do characterId (Identificador da Entidade)
  const finalCharId = resolveNumericCharacterId(merged, merged.nome);
  const finalId = merged.id || (finalCharId ? `char_${finalCharId}` : 'entidade');

  // 5. Resolução Estrita do titleId (Identificador do Título / Cargo / Função)
  let finalTitleId: number = TITLE_IDS.TITLE_DEPUTY;
  if (typeof merged.titleId === 'number' && merged.titleId > 0) {
    finalTitleId = merged.titleId;
  } else {
    finalTitleId = resolveCharacterTitleId(merged);
  }

  // Casos especiais de títulos de cúpula
  if (finalCharId === 1016 || merged.id === 'dep_160541' || merged.nome?.includes('Lira')) {
    finalTitleId = TITLE_IDS.TITLE_CHAMBER_PRESIDENT;
  } else if (finalCharId === 1015 || merged.id === 'sen_5558' || merged.nome?.includes('Pacheco')) {
    finalTitleId = TITLE_IDS.TITLE_SENATE_PRESIDENT;
  } else if (finalCharId === 1001 || merged.nome?.includes('Lula')) {
    finalTitleId = TITLE_IDS.TITLE_PRESIDENT;
  } else if (finalCharId === 1019 || merged.nome?.includes('Gonet')) {
    finalTitleId = TITLE_IDS.TITLE_PGR;
  } else if (finalCharId === 1017 || merged.nome?.includes('Barroso')) {
    finalTitleId = TITLE_IDS.TITLE_STF_PRESIDENT;
  }

  const titleDef = getTitleDefinition(finalTitleId);

  // 6. Cálculo da Idade Dinâmica da Entidade
  const dynamicAge = getPoliticianDynamicAge(merged, currentYear, currentMonth);

  // 7. Sanitização de Traços Biográficos Fixos da Entidade
  const traits = lockAndEnsurePoliticianTraits(merged);

  // 8. Cálculo Neutro de Competências (Base 10 + Bônus por Idade aleatório em competências distintas)
  const skills = getPoliticianSkills(merged, dynamicAge);

  // 9. Traços Ativos e Modificadores Decorrentes do Título / Cargo Institucional
  const evalResult = getCharacterActiveTraits(finalCharId, finalTitleId, traits, state);
  const activeTraits = evalResult.activeTraits;

  // 10. Estatísticas Finais com Modificadores dos Traços
  const effectiveStats: CharacterStats = { ...skills };
  activeTraits.forEach(t => {
    if (t.statModifiers) {
      Object.entries(t.statModifiers).forEach(([k, mod]) => {
        if (typeof mod === 'number' && k in effectiveStats) {
          (effectiveStats as any)[k] = Math.max(0, (effectiveStats as any)[k] + mod);
        }
      });
    }
  });

  // 11. Nome, Cargo e Jurisdição Formatados
  const nomeCompleto = merged.sobrenome ? `${merged.nome} ${merged.sobrenome}`.trim() : merged.nome || 'Autoridade';
  const cargoFinal = merged.cargo || merged.pasta || titleDef.name;
  let funcaoFinal = merged.funcao || titleDef.description;
  if (finalTitleId === TITLE_IDS.TITLE_PRESIDENT) {
    funcaoFinal = 'Chefia de Estado e de Governo da República, comando supremo das Forças Armadas e sanção/veto de matérias legislativas federais.';
  } else if (finalTitleId === TITLE_IDS.TITLE_CHAMBER_PRESIDENT) {
    funcaoFinal = 'Presidente da Câmara dos Deputados, árbitro da pauta legislativa e 2º autoridade na linha de sucessão da República.';
  } else if (finalTitleId === TITLE_IDS.TITLE_SENATE_PRESIDENT) {
    funcaoFinal = 'Presidente do Senado Federal e do Congresso Nacional, responsável pela pauta de sabatinas de ministros do STF/PGR e deliberação federativa.';
  } else if (finalTitleId === TITLE_IDS.TITLE_STF_PRESIDENT) {
    funcaoFinal = 'Presidente do Supremo Tribunal Federal e do Conselho Nacional de Justiça (CNJ), guardião supremo da Carta Magna.';
  } else if (finalTitleId === TITLE_IDS.TITLE_STF_JUSTICE) {
    funcaoFinal = 'Ministro do Supremo Tribunal Federal, incumbido da guarda constitucional e do julgamento de autoridades com prerrogativa de foro.';
  } else if (finalTitleId === TITLE_IDS.TITLE_PGR) {
    funcaoFinal = 'Chefe do Ministério Público da União e titular exclusivo da ação penal pública contra altas autoridades com foro privilegiado no STF.';
  } else if (finalTitleId === TITLE_IDS.TITLE_MINISTER) {
    const pastaName = merged.pasta || merged.cargo || 'Ministério';
    funcaoFinal = `Titular responsável pela formulação, coordenação e execução das diretrizes e políticas públicas setoriais do ${pastaName}.`;
  } else if (finalTitleId === TITLE_IDS.TITLE_GOVERNOR) {
    funcaoFinal = `Comando do Poder Executivo Estadual de ${merged.estado || merged.uf || 'seu Estado'}, gerindo a segurança pública, saúde regional e fazenda estadual.`;
  } else if (finalTitleId === TITLE_IDS.TITLE_MAYOR) {
    funcaoFinal = `Chefia da administração municipal de ${merged.municipioNome || 'sua cidade'}, com foco em serviços públicos essenciais, UBSs e zeladoria urbana.`;
  } else if (finalTitleId === TITLE_IDS.TITLE_DEPUTY) {
    funcaoFinal = `Representante do povo na Câmara dos Deputados pela bancada de ${merged.estado || merged.uf || 'seu Estado'}, com poder de deliberação legislativa e emendas orçamentárias.`;
  } else if (finalTitleId === TITLE_IDS.TITLE_SENATOR) {
    funcaoFinal = `Representante do Estado de ${merged.estado || merged.uf || 'seu Estado'} na Câmara Alta do Congresso Nacional, com prerrogativa de sabatinas constitucionais e equilíbrio federativo.`;
  }

  let jurisdicaoFinal = 'Nacional';
  if (merged.estado && merged.uf) {
    jurisdicaoFinal = `${merged.estado} (${merged.uf})`;
  } else if (merged.uf) {
    jurisdicaoFinal = `Estado de ${merged.uf}`;
  } else if (merged.municipioNome) {
    jurisdicaoFinal = `${merged.municipioNome} - ${merged.uf || 'Brasil'}`;
  }

  const fotoFinal = merged.foto || (
    finalTitleId === TITLE_IDS.TITLE_GOVERNOR && merged.uf ? EXPLICIT_PORTRAITS[merged.uf] : undefined
  ) || '/photos/deputado_generic.jpg';

  return {
    characterId: finalCharId,
    id: finalId,
    nome: merged.nome || 'Autoridade',
    sobrenome: merged.sobrenome || '',
    nomeCompleto,
    foto: fotoFinal,
    dna: merged.dna,
    idade: dynamicAge,
    anoNascimento: merged.anoNascimento,
    partido: merged.partido || merged.partidoSigla || merged.partidoId?.toUpperCase() || 'IND',
    partidoId: merged.partidoId || merged.partido?.toLowerCase() || 'ind',
    ideologia: merged.ideologia,
    biografia: merged.biografia || titleDef.description,
    slogan: merged.slogan,
    traits,
    titleId: finalTitleId,
    titleDef,
    cargo: cargoFinal,
    funcao: funcaoFinal,
    categoriaCargo: titleDef.category,
    tierCargo: titleDef.tier,
    jurisdicao: jurisdicaoFinal,
    skills,
    activeTraits,
    effectiveStats,
    aprovacao: merged.aprovacaoLocal ?? merged.aprovacao,
    lealdade: merged.fidelidadeGoverno ?? merged.lealdade ?? merged.afinidadeGoverno,
    caixaPessoal: merged.caixaPessoal,
    statusPolitico: merged.emCrisePolitica ? '🚨 Em Crise Política' : '✅ Mandato Regular e Estável',
    raw: merged
  };
}

/**
 * Verifica se a entidade já existe no estado global (usando 'id' ou 'characterId') antes de atribuí-la a um cargo,
 * forçando o uso da instância existente em vez de instanciar um novo objeto, garantindo que o retrato, traços e status sejam preservados.
 */
export function syncEntityToOffice(state: GameState, entityCandidate: any): any {
  if (!state || !entityCandidate) return entityCandidate;

  const searchId = entityCandidate.id;
  const searchCharacterId = entityCandidate.characterId;

  const allKnownEntities: any[] = [];
  if (state.presidente) allKnownEntities.push(state.presidente);
  if (state.jogadorGovernador) allKnownEntities.push(state.jogadorGovernador);
  if (state.jogadorPrefeito) allKnownEntities.push(state.jogadorPrefeito);
  if (Array.isArray(state.governadores)) allKnownEntities.push(...state.governadores);
  if (Array.isArray(state.ministros)) allKnownEntities.push(...state.ministros);
  if (Array.isArray(state.deputados)) allKnownEntities.push(...state.deputados);
  if (Array.isArray(state.senadores)) allKnownEntities.push(...state.senadores);
  if (state.stf && Array.isArray(state.stf.ministros)) allKnownEntities.push(...state.stf.ministros);
  if (state.pgr) allKnownEntities.push(state.pgr);
  if (Array.isArray(state.bancoSuplentes)) allKnownEntities.push(...state.bancoSuplentes);
  if (state.prefeitos) allKnownEntities.push(...Object.values(state.prefeitos));

  const existingInstance = allKnownEntities.find(e => 
    (searchId && e.id === searchId) || 
    (searchCharacterId && e.characterId === searchCharacterId) ||
    (entityCandidate.nome && e.nome === entityCandidate.nome)
  );

  if (existingInstance) {
    if (!existingInstance.foto && entityCandidate.foto) {
      existingInstance.foto = entityCandidate.foto;
    }
    if (!existingInstance.dna && entityCandidate.dna) {
      existingInstance.dna = entityCandidate.dna;
    }
    if ((!existingInstance.traits || existingInstance.traits.length === 0) && entityCandidate.traits) {
      existingInstance.traits = [...entityCandidate.traits];
    }
    if (!existingInstance.titleId && entityCandidate.titleId) {
      existingInstance.titleId = entityCandidate.titleId;
    }
    if (!existingInstance.cargo && entityCandidate.cargo) {
      existingInstance.cargo = entityCandidate.cargo;
    }
    return existingInstance;
  }

  return entityCandidate;
}

/**
 * Resolve e vincula estritamente a entidade canônica ao cargo e título correspondente.
 */
export function resolveCanonicalGovernor(uf: string): Governor {
  return resolveEntityForOffice({ cargo: 'GOVERNADOR', uf });
}

export function resolveCanonicalMayor(idOuMunicipio: string): Prefeito {
  return resolveEntityForOffice({ cargo: 'PREFEITO', id: idOuMunicipio });
}

/**
 * Vincula todas as entidades ativas do GameState aos seus respectivos Títulos, Cargos e Funções,
 * garantindo integridade de characterId numérico e titleId numérico do cargo ocupado.
 */
export function bindEntityToOffice(state: GameState): GameState {
  if (!state) return state;
  const next = { ...state };

  // 1. Vincula Presidente da República (ID: 100)
  if (next.presidente) {
    next.presidente.characterId = next.presidente.characterId || 1001;
    next.presidente.titleId = TITLE_IDS.TITLE_PRESIDENT;
    next.presidente.cargo = next.presidente.cargo || 'Presidente da República';
  }

  // 2. Vincula Procurador-Geral da República (PGR - ID: 800)
  if (next.pgr) {
    next.pgr.characterId = next.pgr.characterId || PRESET_CHARACTER_IDS.GONET;
    next.pgr.titleId = TITLE_IDS.TITLE_PGR;
    next.pgr.cargo = next.pgr.cargo || 'Procurador-Geral da República';
  }

  // 3. Vincula Ministros de Estado (ID: 600)
  if (Array.isArray(next.ministros)) {
    next.ministros.forEach((m: any) => {
      m.characterId = m.characterId || resolveNumericCharacterId(m, m.nome);
      m.titleId = TITLE_IDS.TITLE_MINISTER;
      m.cargo = m.cargo || m.pasta || 'Ministro de Estado';
    });
  }

  // 4. Vincula Ministros do STF (ID: 700 / 710)
  if (next.stf && Array.isArray(next.stf.ministros)) {
    next.stf.ministros.forEach((j: any, idx: number) => {
      j.characterId = j.characterId || resolveNumericCharacterId(j, j.nome);
      j.titleId = idx === 0 ? TITLE_IDS.TITLE_STF_PRESIDENT : TITLE_IDS.TITLE_STF_JUSTICE;
      j.cargo = idx === 0 ? 'Presidente do STF' : 'Ministro do STF';
    });
  }

  // 5. Garante o array de 27 governadores canônicos vinculados aos seus respectivos cargos e UFs (ID: 200)
  if (!Array.isArray(next.governadores) || next.governadores.length !== 27) {
    next.governadores = BRAZIL_GOVERNORS.map(bg => resolveEntityForOffice({ cargo: 'GOVERNADOR', uf: bg.uf }));
  } else {
    next.governadores.forEach((g: any) => {
      const canonical = resolveEntityForOffice({ cargo: 'GOVERNADOR', uf: g.uf, id: g.id, characterId: g.characterId }, next);
      if (canonical) {
        g.id = canonical.id;
        g.characterId = canonical.characterId;
        g.titleId = TITLE_IDS.TITLE_GOVERNOR;
        g.cargo = canonical.cargo;
        g.estado = canonical.estado;
        g.regiao = canonical.regiao;
        g.foto = canonical.foto;
        if (!g.traits || g.traits.length === 0) {
          g.traits = [...(canonical.traits || [])];
        }
      }
    });
  }

  // 6. Vincula Deputados Federais (ID: 400) e Presidente da Câmara (ID: 410)
  if (Array.isArray(next.deputados)) {
    next.deputados.forEach((d: any) => {
      d.characterId = d.characterId || resolveNumericCharacterId(d, d.nome);
      if (d.characterId === 1016 || d.id === 'dep_160541' || d.nome?.includes('Lira')) {
        d.titleId = TITLE_IDS.TITLE_CHAMBER_PRESIDENT;
        d.cargo = 'Presidente da Câmara dos Deputados';
      } else {
        d.titleId = TITLE_IDS.TITLE_DEPUTY;
        d.cargo = d.cargo || 'Deputado Federal';
      }
    });
  }

  // 7. Vincula Senadores (ID: 300) e Presidente do Senado (ID: 310)
  if (Array.isArray(next.senadores)) {
    next.senadores.forEach((s: any) => {
      s.characterId = s.characterId || resolveNumericCharacterId(s, s.nome);
      if (s.characterId === 1015 || s.id === 'sen_5558' || s.nome?.includes('Pacheco')) {
        s.titleId = TITLE_IDS.TITLE_SENATE_PRESIDENT;
        s.cargo = 'Presidente do Senado Federal';
      } else {
        s.titleId = TITLE_IDS.TITLE_SENATOR;
        s.cargo = s.cargo || 'Senador da República';
      }
    });
  }

  // 8. Se o jogador for Governador, vincula o jogador à entidade canônica do estado escolhido
  if (next.cargoJogavel === 'GOVERNADOR') {
    const targetUf = next.localidadeId || next.jogadorGovernador?.uf || 'SP';
    const canonicalGov = resolveEntityForOffice({ cargo: 'GOVERNADOR', uf: targetUf });
    const synchronizedGov = syncEntityToOffice(next, canonicalGov);

    if (!next.jogadorGovernador) {
      next.jogadorGovernador = {
        ...synchronizedGov,
        relacaoPresidente: synchronizedGov.afinidadeGoverno || 50,
        caixaEstadualMi: 450,
        reputacaoEstadual: 65,
        emCrisePolitica: false,
        historicoRepassesFederaisMi: 0,
        obrasFederaisAtivas: [],
        foto: synchronizedGov.foto || EXPLICIT_PORTRAITS[targetUf] || `/photos/governador_generic.jpg`
      };
    } else {
      next.jogadorGovernador.id = synchronizedGov.id;
      next.jogadorGovernador.characterId = synchronizedGov.characterId;
      next.jogadorGovernador.titleId = TITLE_IDS.TITLE_GOVERNOR;
      next.jogadorGovernador.cargo = canonicalGov.cargo;
      next.jogadorGovernador.uf = synchronizedGov.uf;
      next.jogadorGovernador.estado = synchronizedGov.estado;
      next.jogadorGovernador.regiao = synchronizedGov.regiao;
      if (next.jogadorGovernador.relacaoPresidente === undefined) {
        next.jogadorGovernador.relacaoPresidente = synchronizedGov.afinidadeGoverno || 50;
      }
      next.jogadorGovernador.foto = synchronizedGov.foto || EXPLICIT_PORTRAITS[targetUf] || `/photos/governador_generic.jpg`;
      if (!next.jogadorGovernador.traits || next.jogadorGovernador.traits.length === 0) {
        next.jogadorGovernador.traits = [...(synchronizedGov.traits || [])];
      }
    }

    const gIndex = next.governadores.findIndex(g => g.uf === next.jogadorGovernador!.uf || g.id === next.jogadorGovernador!.id);
    if (gIndex !== -1) {
      next.governadores[gIndex] = {
        ...next.governadores[gIndex],
        ...next.jogadorGovernador,
        cargo: canonicalGov.cargo,
        foto: next.jogadorGovernador.foto
      };
    }
  }

  // 9. Se o jogador for Prefeito, vincula estritamente à entidade canônica do município escolhido
  if (next.cargoJogavel === 'PREFEITO') {
    const searchTarget = next.municipioId || next.localidadeId || next.jogadorPrefeito?.municipioId || next.jogadorPrefeito?.id || 'pref-sp-sao-paulo';
    const canonicalMayor = resolveEntityForOffice({
      cargo: 'PREFEITO',
      id: next.jogadorPrefeito?.id || searchTarget,
      municipioId: next.municipioId || next.jogadorPrefeito?.municipioId,
      municipioNome: next.municipioNome || next.jogadorPrefeito?.municipioNome,
      uf: next.jogadorPrefeito?.uf,
      characterId: next.jogadorPrefeito?.characterId,
      nome: next.jogadorPrefeito?.nome
    }, next);

    const synchronizedMayor = syncEntityToOffice(next, canonicalMayor);

    if (!next.jogadorPrefeito) {
      next.jogadorPrefeito = {
        id: synchronizedMayor.id,
        characterId: synchronizedMayor.characterId,
        titleId: TITLE_IDS.TITLE_MAYOR,
        cargo: canonicalMayor.cargo,
        traits: [...(synchronizedMayor.traits || [])],
        nome: synchronizedMayor.nome,
        sobrenome: synchronizedMayor.sobrenome || '',
        partido: synchronizedMayor.partido,
        ideologia: synchronizedMayor.ideologia || 'centro',
        foto: synchronizedMayor.foto,
        localidadeId: synchronizedMayor.municipioId || synchronizedMayor.id,
        municipioId: synchronizedMayor.municipioId || synchronizedMayor.id,
        municipioNome: synchronizedMayor.municipioNome,
        uf: synchronizedMayor.uf,
        macrorregiaoId: synchronizedMayor.macrorregiaoId,
        macrorregiaoNome: synchronizedMayor.macrorregiaoNome,
        pontosPoder: next.pontosPoder ?? synchronizedMayor.pontosPoder ?? 75,
        aprovacaoLocal: synchronizedMayor.aprovacaoLocal ?? 60,
        reputacaoRegional: synchronizedMayor.reputacaoRegional ?? 65
      };
    } else {
      next.jogadorPrefeito.id = synchronizedMayor.id;
      next.jogadorPrefeito.characterId = synchronizedMayor.characterId;
      next.jogadorPrefeito.titleId = TITLE_IDS.TITLE_MAYOR;
      next.jogadorPrefeito.cargo = canonicalMayor.cargo;
      next.jogadorPrefeito.municipioId = synchronizedMayor.municipioId || next.jogadorPrefeito.municipioId;
      next.jogadorPrefeito.municipioNome = synchronizedMayor.municipioNome || next.jogadorPrefeito.municipioNome;
      next.jogadorPrefeito.uf = synchronizedMayor.uf || next.jogadorPrefeito.uf;
      next.jogadorPrefeito.macrorregiaoId = synchronizedMayor.macrorregiaoId || next.jogadorPrefeito.macrorregiaoId;
      next.jogadorPrefeito.macrorregiaoNome = synchronizedMayor.macrorregiaoNome || next.jogadorPrefeito.macrorregiaoNome;
      if (!next.jogadorPrefeito.traits || next.jogadorPrefeito.traits.length === 0) {
        next.jogadorPrefeito.traits = [...(synchronizedMayor.traits || [])];
      }
      if (!next.jogadorPrefeito.foto && synchronizedMayor.foto) {
        next.jogadorPrefeito.foto = synchronizedMayor.foto;
      }
    }

    next.municipioId = next.jogadorPrefeito.municipioId;
    next.municipioNome = next.jogadorPrefeito.municipioNome;
    next.macrorregiaoId = next.jogadorPrefeito.macrorregiaoId;
    next.macrorregiaoNome = next.jogadorPrefeito.macrorregiaoNome;

    if (next.prefeitos && next.prefeitos[next.jogadorPrefeito.id]) {
      next.prefeitos[next.jogadorPrefeito.id] = {
        ...next.prefeitos[next.jogadorPrefeito.id],
        ...synchronizedMayor,
        id: next.jogadorPrefeito.id,
        characterId: next.jogadorPrefeito.characterId,
        titleId: TITLE_IDS.TITLE_MAYOR,
        cargo: canonicalMayor.cargo,
        nome: next.jogadorPrefeito.nome,
        partido: next.jogadorPrefeito.partido,
        foto: next.jogadorPrefeito.foto,
        traits: next.jogadorPrefeito.traits
      };
    }
  }

  return next;
}


