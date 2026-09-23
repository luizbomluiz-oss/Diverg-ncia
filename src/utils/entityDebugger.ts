import { GameState } from '../types';

export type EntityDebugCategory = 
  | 'presidente'
  | 'deputado'
  | 'governador'
  | 'prefeito'
  | 'ministro'
  | 'stf'
  | 'pgr'
  | 'suplente'
  | 'jurista'
  | 'desconhecido';

export interface EditableEntityFields {
  id: string | number;
  characterId?: number;
  titleId?: number;
  nome: string;
  sobrenome?: string;
  partido: string;
  partidoId?: string;
  idade?: number;
  foto?: string;
  traits: string[];
  competencia?: number;
  lealdade?: number;
  integridade?: number;
  aprovacaoLocal?: number;
  forcaPolitica?: number;
  cadeirasControle?: number;
  uf?: string;
  estado?: string;
  cargo?: string;
  biografia?: string;
  caixaPessoal?: number;
  raw: any;
}

/**
 * Dispara evento global para abrir o Editor de Entidade no Modo Debug
 */
export function openDebugEntityEditor(entityId: string | number, rawEntity?: any, category?: EntityDebugCategory): void {
  if (typeof window === 'undefined') return;
  const event = new CustomEvent('open-debug-entity-editor', {
    detail: {
      id: entityId,
      rawEntity,
      category
    }
  });
  window.dispatchEvent(event);
}

/**
 * Localiza qualquer entidade no GameState pelo seu ID (string ou numérico characterId)
 */
export function findEntityInGameState(
  state: GameState,
  entityId: string | number
): { category: EntityDebugCategory; entity: EditableEntityFields } | null {
  if (!state || entityId === undefined || entityId === null) return null;

  const strId = String(entityId).trim();
  const numId = typeof entityId === 'number' ? entityId : parseInt(strId, 10);
  const isNumeric = !isNaN(numId);

  // 1. Presidente
  if (
    strId === 'presidente' ||
    strId === state.presidente?.id ||
    (isNumeric && state.presidente?.characterId === numId) ||
    (state.presidente?.nome && strId.toLowerCase() === state.presidente.nome.toLowerCase())
  ) {
    const p = state.presidente;
    return {
      category: 'presidente',
      entity: {
        id: p.id || p.characterId || 'presidente',
        characterId: p.characterId,
        titleId: p.titleId,
        nome: p.nome,
        sobrenome: p.sobrenome,
        partido: p.partido,
        partidoId: p.partido,
        idade: p.idade || 65,
        foto: p.foto,
        traits: Array.isArray(p.traits) ? [...p.traits] : [],
        cargo: 'Presidente da República',
        biografia: p.slogan,
        raw: p
      }
    };
  }

  // 2. PGR
  if (
    state.pgr &&
    (strId === 'pgr' ||
      strId === state.pgr.id ||
      (isNumeric && state.pgr.characterId === numId) ||
      (state.pgr.nome && strId.toLowerCase() === state.pgr.nome.toLowerCase()))
  ) {
    const pgr = state.pgr;
    return {
      category: 'pgr',
      entity: {
        id: pgr.id || pgr.characterId || 'pgr',
        characterId: pgr.characterId,
        nome: pgr.nome,
        partido: 'Independente / MPF',
        partidoId: 'MPF',
        idade: pgr.idade || 58,
        foto: pgr.foto,
        traits: [],
        competencia: pgr.alinhamentoGoverno ?? 50,
        lealdade: pgr.alinhamentoGoverno ?? 50,
        cargo: 'Procurador-Geral da República',
        biografia: pgr.biografia,
        raw: pgr
      }
    };
  }

  // 3. Ministros
  if (Array.isArray(state.ministros)) {
    const min = state.ministros.find(m => 
      m.id === strId || 
      (isNumeric && m.characterId === numId) || 
      m.nome?.toLowerCase() === strId.toLowerCase()
    );
    if (min) {
      return {
        category: 'ministro',
        entity: {
          id: min.id,
          characterId: min.characterId,
          titleId: min.titleId,
          nome: min.nome,
          partido: min.partidoSigla || min.partidoId || 'Sem Partido',
          partidoId: min.partidoId,
          foto: min.foto,
          traits: Array.isArray(min.traits) ? [...min.traits] : [],
          competencia: min.competencia,
          lealdade: min.lealdade,
          integridade: min.integridade,
          forcaPolitica: min.forcaPolitica,
          cargo: min.pasta,
          biografia: min.biografia,
          caixaPessoal: min.caixaPessoal,
          raw: min
        }
      };
    }
  }

  // 4. Governadores & Jogador Governador
  if (state.jogadorGovernador && (
    state.jogadorGovernador.id === strId || 
    (isNumeric && state.jogadorGovernador.characterId === numId)
  )) {
    const gov = state.jogadorGovernador;
    return {
      category: 'governador',
      entity: {
        id: gov.id,
        characterId: gov.characterId,
        titleId: gov.titleId,
        nome: gov.nome,
        sobrenome: gov.sobrenome,
        partido: gov.partido,
        partidoId: gov.partido,
        foto: gov.foto,
        traits: [],
        aprovacaoLocal: gov.aprovacaoLocal,
        lealdade: gov.relacaoPresidente ?? 50,
        uf: gov.uf,
        estado: gov.estado,
        cargo: `Governador (${gov.uf})`,
        raw: gov
      }
    };
  }

  if (Array.isArray(state.governadores)) {
    const gov = state.governadores.find(g => 
      g.id === strId || 
      (isNumeric && g.characterId === numId) ||
      g.uf?.toLowerCase() === strId.toLowerCase() ||
      g.nome?.toLowerCase() === strId.toLowerCase()
    );
    if (gov) {
      return {
        category: 'governador',
        entity: {
          id: gov.id,
          characterId: gov.characterId,
          titleId: gov.titleId,
          nome: gov.nome,
          partido: gov.partido,
          partidoId: gov.partido,
          foto: gov.foto,
          traits: Array.isArray(gov.traits) ? [...gov.traits] : [],
          aprovacaoLocal: gov.aprovacaoLocal,
          lealdade: gov.relacaoPresidente ?? gov.afinidadeGoverno ?? 50,
          uf: gov.uf,
          estado: gov.estado,
          cargo: `Governador (${gov.uf})`,
          biografia: gov.biografia,
          caixaPessoal: gov.caixaPessoal,
          raw: gov
        }
      };
    }
  }

  // 5. Prefeitos (state.prefeitos)
  if (state.prefeitos) {
    const prefeitosList = Object.values(state.prefeitos);
    const pref = prefeitosList.find(p => 
      p.id === strId || 
      (isNumeric && p.characterId === numId) ||
      p.municipioId === strId ||
      p.nome?.toLowerCase() === strId.toLowerCase()
    );
    if (pref) {
      return {
        category: 'prefeito',
        entity: {
          id: pref.id,
          characterId: pref.characterId,
          titleId: pref.titleId,
          nome: pref.nome,
          partido: pref.partido,
          partidoId: pref.partido,
          foto: pref.foto,
          traits: Array.isArray(pref.traits) ? [...pref.traits] : [],
          aprovacaoLocal: pref.aprovacaoLocal,
          lealdade: pref.alinhamentoGoverno,
          uf: pref.uf,
          estado: pref.municipioNome,
          cargo: `Prefeito (${pref.municipioNome} - ${pref.uf})`,
          biografia: pref.biografia,
          caixaPessoal: pref.caixaPessoal,
          raw: pref
        }
      };
    }
  }

  // 6. Deputados & Senadores
  const deputadosPool = [
    ...(state.deputados || []),
    ...(state.senadores || []),
    ...(state.deputadosLicenciados || [])
  ];

  const dep = deputadosPool.find(d => 
    d.id === strId || 
    (isNumeric && d.characterId === numId) ||
    d.nome?.toLowerCase() === strId.toLowerCase()
  );

  if (dep) {
    return {
      category: 'deputado',
      entity: {
        id: dep.id,
        characterId: dep.characterId,
        titleId: dep.titleId,
        nome: dep.nome,
        partido: dep.partido || dep.partidoId || 'Sem Partido',
        partidoId: dep.partidoId || dep.partido,
        idade: dep.idade || 50,
        foto: dep.foto || dep.avatarUrl,
        traits: Array.isArray(dep.traits) ? [...dep.traits] : [],
        competencia: dep.competencia,
        lealdade: dep.lealdade,
        cadeirasControle: dep.cadeirasControle,
        uf: dep.estado,
        estado: dep.estado,
        cargo: `Deputado Federal (${dep.estado})`,
        caixaPessoal: dep.caixaPessoal,
        raw: dep
      }
    };
  }

  // 7. STF (Ministros)
  if (state.stf && Array.isArray(state.stf.ministros)) {
    const just = state.stf.ministros.find(j => 
      j.id === strId || 
      (isNumeric && j.characterId === numId) ||
      j.nome?.toLowerCase() === strId.toLowerCase()
    );
    if (just) {
      return {
        category: 'stf',
        entity: {
          id: just.id,
          characterId: just.characterId,
          nome: just.nome,
          partido: 'STF / Magistratura',
          partidoId: 'STF',
          idade: just.idade || 62,
          foto: just.foto,
          traits: Array.isArray(just.traits) ? [...just.traits] : [],
          competencia: just.alinhamento,
          lealdade: just.alinhamento,
          cargo: `Ministro do STF (${just.perfil})`,
          biografia: just.biografia,
          raw: just
        }
      };
    }
  }

  // 8. Banco de Suplentes
  if (Array.isArray(state.bancoSuplentes)) {
    const sup = state.bancoSuplentes.find(s => 
      s.id === strId || 
      (isNumeric && s.characterId === numId) ||
      s.nome?.toLowerCase() === strId.toLowerCase()
    );
    if (sup) {
      return {
        category: 'suplente',
        entity: {
          id: sup.id,
          characterId: sup.characterId,
          nome: sup.nome,
          partido: sup.partidoId,
          partidoId: sup.partidoId,
          idade: sup.idade || 45,
          foto: sup.foto,
          traits: Array.isArray(sup.traits) ? [...sup.traits] : [],
          competencia: sup.competencia,
          uf: sup.estado,
          estado: sup.estado,
          cargo: `Suplente (${sup.ordem}º - ${sup.estado})`,
          biografia: sup.biografia,
          raw: sup
        }
      };
    }
  }

  // 9. Banco de Juristas
  if (Array.isArray(state.bancoJuristas)) {
    const jur = state.bancoJuristas.find(j => 
      j.id === strId || 
      j.nome?.toLowerCase() === strId.toLowerCase()
    );
    if (jur) {
      return {
        category: 'jurista',
        entity: {
          id: jur.id,
          nome: jur.nome,
          partido: 'Jurista',
          partidoId: 'JUR',
          idade: jur.idade || 55,
          foto: jur.foto,
          traits: Array.isArray(jur.traits) ? [...jur.traits] : [],
          competencia: jur.competencia,
          cargo: 'Candidato a Ministro STF',
          biografia: jur.biografia,
          raw: jur
        }
      };
    }
  }

  return null;
}

/**
 * Aplica modificações em uma entidade no GameState de forma imutável
 */
export function updateEntityInGameState(
  state: GameState,
  category: EntityDebugCategory,
  entityId: string | number,
  updatedData: EditableEntityFields
): GameState {
  const next: GameState = JSON.parse(JSON.stringify(state));
  const strId = String(entityId).trim();
  const numId = typeof entityId === 'number' ? entityId : parseInt(strId, 10);
  const isNumeric = !isNaN(numId);

  // 1. Presidente
  if (category === 'presidente') {
    if (next.presidente) {
      next.presidente.nome = updatedData.nome;
      if (updatedData.sobrenome !== undefined) next.presidente.sobrenome = updatedData.sobrenome;
      next.presidente.partido = updatedData.partido;
      if (updatedData.foto) next.presidente.foto = updatedData.foto;
      if (updatedData.idade) next.presidente.idade = updatedData.idade;
      next.presidente.traits = [...updatedData.traits];
    }
    return next;
  }

  // 2. PGR
  if (category === 'pgr' && next.pgr) {
    next.pgr.nome = updatedData.nome;
    if (updatedData.foto) next.pgr.foto = updatedData.foto;
    if (updatedData.lealdade !== undefined) next.pgr.alinhamentoGoverno = updatedData.lealdade;
    return next;
  }

  // 3. Ministros
  if (category === 'ministro' && Array.isArray(next.ministros)) {
    const min = next.ministros.find(m => 
      m.id === strId || (isNumeric && m.characterId === numId)
    );
    if (min) {
      min.nome = updatedData.nome;
      min.partidoSigla = updatedData.partido;
      min.partidoId = updatedData.partidoId || updatedData.partido;
      if (updatedData.foto) min.foto = updatedData.foto;
      if (updatedData.traits) min.traits = [...updatedData.traits];
      if (updatedData.competencia !== undefined) min.competencia = updatedData.competencia;
      if (updatedData.lealdade !== undefined) min.lealdade = updatedData.lealdade;
      if (updatedData.integridade !== undefined) min.integridade = updatedData.integridade;
      if (updatedData.forcaPolitica !== undefined) min.forcaPolitica = updatedData.forcaPolitica;
      if (updatedData.caixaPessoal !== undefined) min.caixaPessoal = updatedData.caixaPessoal;
    }
    return next;
  }

  // 4. Governador
  if (category === 'governador') {
    if (next.jogadorGovernador && (
      next.jogadorGovernador.id === strId || (isNumeric && next.jogadorGovernador.characterId === numId)
    )) {
      next.jogadorGovernador.nome = updatedData.nome;
      if (updatedData.sobrenome !== undefined) next.jogadorGovernador.sobrenome = updatedData.sobrenome;
      next.jogadorGovernador.partido = updatedData.partido;
      if (updatedData.foto) next.jogadorGovernador.foto = updatedData.foto;
      if (updatedData.aprovacaoLocal !== undefined) next.jogadorGovernador.aprovacaoLocal = updatedData.aprovacaoLocal;
      if (updatedData.lealdade !== undefined) next.jogadorGovernador.relacaoPresidente = updatedData.lealdade;
    }

    if (Array.isArray(next.governadores)) {
      const gov = next.governadores.find(g => 
        g.id === strId || (isNumeric && g.characterId === numId) || g.uf === strId
      );
      if (gov) {
        gov.nome = updatedData.nome;
        gov.partido = updatedData.partido;
        if (updatedData.foto) gov.foto = updatedData.foto;
        if (updatedData.traits) gov.traits = [...updatedData.traits];
        if (updatedData.aprovacaoLocal !== undefined) gov.aprovacaoLocal = updatedData.aprovacaoLocal;
        if (updatedData.lealdade !== undefined) {
          gov.relacaoPresidente = updatedData.lealdade;
          gov.afinidadeGoverno = updatedData.lealdade;
        }
        if (updatedData.caixaPessoal !== undefined) gov.caixaPessoal = updatedData.caixaPessoal;
      }
    }
    return next;
  }

  // 5. Prefeito
  if (category === 'prefeito' && next.prefeitos) {
    const pref = Object.values(next.prefeitos).find(p => 
      p.id === strId || (isNumeric && p.characterId === numId) || p.municipioId === strId
    );
    if (pref) {
      pref.nome = updatedData.nome;
      pref.partido = updatedData.partido;
      if (updatedData.foto) pref.foto = updatedData.foto;
      if (updatedData.traits) pref.traits = [...updatedData.traits];
      if (updatedData.aprovacaoLocal !== undefined) pref.aprovacaoLocal = updatedData.aprovacaoLocal;
      if (updatedData.lealdade !== undefined) pref.alinhamentoGoverno = updatedData.lealdade;
      if (updatedData.caixaPessoal !== undefined) pref.caixaPessoal = updatedData.caixaPessoal;
    }
    return next;
  }

  // 6. Deputado / Senador
  if (category === 'deputado') {
    const updateDepInList = (list?: any[]) => {
      if (!Array.isArray(list)) return;
      const d = list.find(item => item.id === strId || (isNumeric && item.characterId === numId));
      if (d) {
        d.nome = updatedData.nome;
        d.partido = updatedData.partido;
        d.partidoId = updatedData.partidoId || updatedData.partido;
        if (updatedData.idade !== undefined) d.idade = updatedData.idade;
        if (updatedData.foto) {
          d.foto = updatedData.foto;
          d.avatarUrl = updatedData.foto;
        }
        if (updatedData.traits) d.traits = [...updatedData.traits];
        if (updatedData.competencia !== undefined) d.competencia = updatedData.competencia;
        if (updatedData.lealdade !== undefined) d.lealdade = updatedData.lealdade;
        if (updatedData.cadeirasControle !== undefined) d.cadeirasControle = updatedData.cadeirasControle;
        if (updatedData.caixaPessoal !== undefined) d.caixaPessoal = updatedData.caixaPessoal;
      }
    };

    updateDepInList(next.deputados);
    updateDepInList(next.senadores);
    updateDepInList(next.deputadosLicenciados);
    return next;
  }

  // 7. STF
  if (category === 'stf' && next.stf && Array.isArray(next.stf.ministros)) {
    const just = next.stf.ministros.find(j => 
      j.id === strId || (isNumeric && j.characterId === numId)
    );
    if (just) {
      just.nome = updatedData.nome;
      if (updatedData.foto) just.foto = updatedData.foto;
      if (updatedData.traits) just.traits = [...updatedData.traits];
      if (updatedData.lealdade !== undefined) just.alinhamento = updatedData.lealdade;
    }
    return next;
  }

  // 8. Suplente
  if (category === 'suplente' && Array.isArray(next.bancoSuplentes)) {
    const sup = next.bancoSuplentes.find(s => 
      s.id === strId || (isNumeric && s.characterId === numId)
    );
    if (sup) {
      sup.nome = updatedData.nome;
      sup.partidoId = updatedData.partido;
      if (updatedData.idade !== undefined) sup.idade = updatedData.idade;
      if (updatedData.foto) sup.foto = updatedData.foto;
      if (updatedData.traits) sup.traits = [...updatedData.traits];
      if (updatedData.competencia !== undefined) sup.competencia = updatedData.competencia;
    }
    return next;
  }

  return next;
}

/**
 * Gera representação JSON limpa e formatada da entidade para colagem direta no código
 */
export function generateEntityJsonExport(entity: EditableEntityFields, category: EntityDebugCategory): string {
  const cleanExport: Record<string, any> = {
    id: entity.id,
    ...(entity.characterId ? { characterId: entity.characterId } : {}),
    ...(entity.titleId ? { titleId: entity.titleId } : {}),
    nome: entity.nome,
    ...(entity.sobrenome ? { sobrenome: entity.sobrenome } : {}),
    partido: entity.partido,
    ...(entity.partidoId ? { partidoId: entity.partidoId } : {}),
    ...(entity.idade !== undefined ? { idade: entity.idade } : {}),
    ...(entity.foto ? { foto: entity.foto } : {}),
    ...(entity.traits && entity.traits.length > 0 ? { traits: entity.traits } : {}),
    ...(entity.competencia !== undefined ? { competencia: entity.competencia } : {}),
    ...(entity.lealdade !== undefined ? { lealdade: entity.lealdade } : {}),
    ...(entity.integridade !== undefined ? { integridade: entity.integridade } : {}),
    ...(entity.aprovacaoLocal !== undefined ? { aprovacaoLocal: entity.aprovacaoLocal } : {}),
    ...(entity.forcaPolitica !== undefined ? { forcaPolitica: entity.forcaPolitica } : {}),
    ...(entity.cadeirasControle !== undefined ? { cadeirasControle: entity.cadeirasControle } : {}),
    ...(entity.uf ? { uf: entity.uf } : {}),
    ...(entity.estado ? { estado: entity.estado } : {})
  };

  return JSON.stringify(cleanExport, null, 2);
}
