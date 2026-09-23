import { GameState, Governor, Prefeito } from '../types';
import { BRAZIL_GOVERNORS } from '../data/governors';
import { BANCO_PREFEITOS_REGIONAL, getPrefeitoById, buscarOuGerarCidadeJogavel, CIDADES_JOGAVEIS_PREFEITO } from '../data/prefeitosData';
import { TITLE_IDS } from '../types/office';
import { EXPLICIT_PORTRAITS } from './governorApi';
import { getMayorStaticDna } from './portraitGenerator';

export interface OfficeQuery {
  cargo: 'GOVERNADOR' | 'PRESIDENTE' | 'PREFEITO' | 'MINISTRO' | 'PGR' | string;
  uf?: string;
  municipioId?: string;
  municipioNome?: string;
  titulo?: string;
  id?: string;
  characterId?: number;
  nome?: string;
  partido?: string;
  dna?: any;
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
 * Verifica o cargo (ex: GOVERNADOR ou PREFEITO), o título/localidade (ex: SP -> Governador de SP ou Santos -> Prefeito de Santos),
 * localiza a entidade canônica que ocupa aquela tag/cargo,
 * busca pelo ID todas as informações cadastrais (retrato, traços, aprovação, etc.)
 * e vincula a entidade oficial ao título do cargo correspondente.
 */
export function resolveEntityForOffice(query: OfficeQuery, state?: GameState): any {
  if (!query) return null;

  const cargoUpper = (query.cargo || '').toUpperCase();

  if (cargoUpper === 'GOVERNADOR') {
    const ufNorm = (query.uf || 'SP').toUpperCase();
    
    // 1. Procura primeiro no estado ativo se já houver uma instância carregada com histórico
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
          foto: inState.foto || EXPLICIT_PORTRAITS[ufNorm] || (canonicalFallback ? EXPLICIT_PORTRAITS[canonicalFallback.id] : undefined) || `/photos/governador_generic.jpg`,
          traits: (inState.traits && inState.traits.length > 0) ? inState.traits : (canonicalFallback?.traits || [])
        };
      }
    }

    // 2. Busca na base canônica de governadores (BRAZIL_GOVERNORS) pelo ID, characterId, UF ou nome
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
      foto: fotoFinal,
      traits: [...(canonical.traits || [])]
    };
  }

  if (cargoUpper === 'PREFEITO') {
    const searchId = query.id || query.municipioId;
    const searchNome = query.nome?.toLowerCase();
    const searchMuni = query.municipioNome?.toLowerCase();
    const searchCharId = query.characterId;

    // 1. Procura primeiro no estado ativo (jogadorPrefeito ou prefeitos regionais)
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
            traits: (jp.traits && jp.traits.length > 0) ? jp.traits : ['municipalista', 'gestor', 'articulador']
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
            traits: (inPrefeitos.traits && inPrefeitos.traits.length > 0) ? inPrefeitos.traits : ['municipalista', 'gestor']
          };
        }
      }
    }

    // 2. Busca no banco estático regional de prefeitos
    if (searchId) {
      const byId = getPrefeitoById(searchId);
      if (byId) {
        return {
          ...JSON.parse(JSON.stringify(byId)),
          titleId: TITLE_IDS.TITLE_MAYOR,
          cargo: `Prefeito de ${byId.municipioNome}`,
          traits: (byId.traits && byId.traits.length > 0) ? byId.traits : ['municipalista', 'gestor', 'articulador']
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
          traits: (found.traits && found.traits.length > 0) ? found.traits : ['municipalista', 'gestor', 'articulador']
        };
      }
    }

    // 3. Busca ou gera através do catálogo completo de municípios do Brasil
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

  return null;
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

export function bindEntityToOffice(state: GameState): GameState {
  if (!state) return state;
  const next = { ...state };

  // 1. Garante o array de 27 governadores canônicos vinculados aos seus respectivos cargos e UFs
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

  // 2. Se o jogador for Governador, vincula o jogador à entidade canônica do estado escolhido usando syncEntityToOffice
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

  // 3. Se o jogador for Prefeito, vincula estritamente à entidade canônica do município escolhido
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

