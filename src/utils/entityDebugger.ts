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
      sup.partidoId = (updatedData.partidoId || updatedData.partido || '').toLowerCase();
      (sup as any).partido = updatedData.partido;
      if (updatedData.idade !== undefined) sup.idade = updatedData.idade;
      if (updatedData.foto) sup.foto = updatedData.foto;
      if (updatedData.traits) sup.traits = [...updatedData.traits];
      if (updatedData.competencia !== undefined) sup.competencia = updatedData.competencia;
    }
  }

  // 9. Atualiza também em next.customEntities se existir para manter a persistência permanente
  if (Array.isArray(next.customEntities)) {
    const customEnt = next.customEntities.find(c => 
      String(c.id) === strId || (isNumeric && c.characterId === numId)
    );
    if (customEnt) {
      customEnt.nome = updatedData.nome;
      if (updatedData.sobrenome !== undefined) customEnt.sobrenome = updatedData.sobrenome;
      if (updatedData.partido) customEnt.partido = updatedData.partido;
      if (updatedData.partidoId) customEnt.partidoId = updatedData.partidoId;
      if (updatedData.idade !== undefined) customEnt.idade = updatedData.idade;
      if (updatedData.foto) {
        customEnt.foto = updatedData.foto;
        customEnt.avatarUrl = updatedData.foto;
      }
      if (updatedData.traits) customEnt.traits = [...updatedData.traits];
      if (updatedData.competencia !== undefined) customEnt.competencia = updatedData.competencia;
      if (updatedData.lealdade !== undefined) customEnt.lealdade = updatedData.lealdade;
      if (updatedData.cargo) customEnt.cargo = updatedData.cargo;
      if (updatedData.biografia) customEnt.biografia = updatedData.biografia;

      // Sincroniza diretamente com o endpoint do servidor
      if (typeof fetch !== 'undefined') {
        fetch('/api/save-entity', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(customEnt)
        }).catch(() => {});
      }
    }
  }

  return next;
}

/**
 * Retorna o maior ID numérico de characterId do jogo e gera o próximo ID garantido e único
 */
export function generateUniqueCharacterId(state: GameState): number {
  let maxId = 9000;

  const check = (val?: any) => {
    if (typeof val === 'number' && !isNaN(val) && val > maxId) {
      maxId = val;
    } else if (typeof val === 'string') {
      const parsed = parseInt(val, 10);
      if (!isNaN(parsed) && parsed > maxId) maxId = parsed;
    }
  };

  if (state.presidente) {
    check(state.presidente.characterId);
    check(state.presidente.id);
  }
  if (state.pgr) {
    check(state.pgr.characterId);
    check(state.pgr.id);
  }
  if (Array.isArray(state.deputados)) {
    state.deputados.forEach(d => { check(d.characterId); check(d.id); });
  }
  if (Array.isArray(state.senadores)) {
    state.senadores.forEach(d => { check(d.characterId); check(d.id); });
  }
  if (Array.isArray(state.deputadosLicenciados)) {
    state.deputadosLicenciados.forEach(d => { check(d.characterId); check(d.id); });
  }
  if (Array.isArray(state.ministros)) {
    state.ministros.forEach(m => { check(m.characterId); check(m.id); });
  }
  if (Array.isArray(state.governadores)) {
    state.governadores.forEach(g => { check(g.characterId); check(g.id); });
  }
  if (state.prefeitos) {
    Object.values(state.prefeitos).forEach(p => { check(p.characterId); check(p.id); });
  }
  if (state.stf && Array.isArray(state.stf.ministros)) {
    state.stf.ministros.forEach(j => { check(j.characterId); check(j.id); });
  }
  if (Array.isArray(state.bancoSuplentes)) {
    state.bancoSuplentes.forEach(s => { check(s.characterId); check(s.id); });
  }
  if (Array.isArray(state.bancoJuristas)) {
    state.bancoJuristas.forEach(j => { check(j.id); });
  }
  if (Array.isArray(state.customEntities)) {
    state.customEntities.forEach(c => { check(c.characterId); check(c.id); });
  }

  return maxId + 1;
}

/**
 * Lista todas as entidades cadastradas no GameState para navegação e busca no Editor
 */
export function listAllEntitiesInGameState(state: GameState): Array<{
  id: string | number;
  characterId?: number;
  nome: string;
  cargo: string;
  partido: string;
  foto?: string;
  category: EntityDebugCategory;
}> {
  const list: Array<{
    id: string | number;
    characterId?: number;
    nome: string;
    cargo: string;
    partido: string;
    foto?: string;
    category: EntityDebugCategory;
  }> = [];

  if (state.presidente) {
    list.push({
      id: state.presidente.id || state.presidente.characterId || 'presidente',
      characterId: state.presidente.characterId,
      nome: `${state.presidente.nome} ${state.presidente.sobrenome || ''}`.trim(),
      cargo: 'Presidente da República',
      partido: state.presidente.partido,
      foto: state.presidente.foto,
      category: 'presidente'
    });
  }

  if (state.pgr) {
    list.push({
      id: state.pgr.id || state.pgr.characterId || 'pgr',
      characterId: state.pgr.characterId,
      nome: state.pgr.nome,
      cargo: 'Procurador-Geral da República',
      partido: 'MPF',
      foto: state.pgr.foto,
      category: 'pgr'
    });
  }

  if (Array.isArray(state.ministros)) {
    state.ministros.forEach(m => {
      list.push({
        id: m.id,
        characterId: m.characterId,
        nome: m.nome,
        cargo: m.pasta,
        partido: m.partidoSigla || m.partidoId || 'Sem Partido',
        foto: m.foto,
        category: 'ministro'
      });
    });
  }

  if (Array.isArray(state.governadores)) {
    state.governadores.forEach(g => {
      list.push({
        id: g.id,
        characterId: g.characterId,
        nome: g.nome,
        cargo: `Governador (${g.uf})`,
        partido: g.partido,
        foto: g.foto,
        category: 'governador'
      });
    });
  }

  if (state.prefeitos) {
    Object.values(state.prefeitos).forEach(p => {
      list.push({
        id: p.id,
        characterId: p.characterId,
        nome: p.nome,
        cargo: `Prefeito (${p.municipioNome || p.uf})`,
        partido: p.partido,
        foto: p.foto,
        category: 'prefeito'
      });
    });
  }

  if (state.stf && Array.isArray(state.stf.ministros)) {
    state.stf.ministros.forEach(j => {
      list.push({
        id: j.id,
        characterId: j.characterId,
        nome: j.nome,
        cargo: `Ministro STF (${j.perfil})`,
        partido: 'STF',
        foto: j.foto,
        category: 'stf'
      });
    });
  }

  if (Array.isArray(state.deputados)) {
    state.deputados.forEach(d => {
      list.push({
        id: d.id,
        characterId: d.characterId,
        nome: d.nome,
        cargo: `Deputado Federal (${d.estado})`,
        partido: d.partido || d.partidoId || 'Sem Partido',
        foto: d.foto || d.avatarUrl,
        category: 'deputado'
      });
    });
  }

  if (Array.isArray(state.senadores)) {
    state.senadores.forEach(s => {
      list.push({
        id: s.id,
        characterId: s.characterId,
        nome: s.nome,
        cargo: `Senador (${s.estado})`,
        partido: s.partido || s.partidoId || 'Sem Partido',
        foto: s.foto || s.avatarUrl,
        category: 'deputado'
      });
    });
  }

  if (Array.isArray(state.bancoSuplentes)) {
    state.bancoSuplentes.forEach(s => {
      list.push({
        id: s.id,
        characterId: s.characterId,
        nome: s.nome,
        cargo: `Suplente (${s.ordem}º - ${s.estado})`,
        partido: s.partidoId,
        foto: s.foto,
        category: 'suplente'
      });
    });
  }

  if (Array.isArray(state.customEntities)) {
    state.customEntities.forEach(c => {
      list.push({
        id: c.id,
        characterId: c.characterId,
        nome: c.nome,
        cargo: c.cargo || 'Entidade Personalizada',
        partido: c.partido || 'Sem Partido',
        foto: c.foto,
        category: 'desconhecido'
      });
    });
  }

  return list;
}

/**
 * Cria e vincula uma nova entidade ao GameState
 */
export function createEntityInGameState(
  state: GameState,
  newEntity: EditableEntityFields,
  targetRole: {
    type: 
      | 'deputado' 
      | 'senador' 
      | 'ministro' 
      | 'governador' 
      | 'prefeito' 
      | 'stf' 
      | 'pgr' 
      | 'suplente' 
      | 'jurista' 
      | 'banco_deputados'
      | 'banco_senadores'
      | 'banco_governadores'
      | 'banco_prefeitos'
      | 'banco_ministraveis'
      | 'banco_juristas'
      | 'banco_reserva'
      | 'reserva';
    detail?: string;
  }
): GameState {
  const next: GameState = JSON.parse(JSON.stringify(state));
  const characterId = newEntity.characterId || generateUniqueCharacterId(next);
  const idStr = String(newEntity.id || characterId);

  const baseEntityData = {
    ...newEntity,
    id: idStr,
    characterId,
    traits: Array.isArray(newEntity.traits) ? [...newEntity.traits] : []
  };

  switch (targetRole.type) {
    case 'deputado': {
      if (!Array.isArray(next.deputados)) next.deputados = [];
      next.deputados.push({
        id: idStr,
        characterId,
        titleId: 200,
        nome: baseEntityData.nome,
        partido: baseEntityData.partido,
        partidoId: baseEntityData.partidoId || baseEntityData.partido,
        estado: baseEntityData.uf || baseEntityData.estado || 'DF',
        foto: baseEntityData.foto,
        avatarUrl: baseEntityData.foto,
        idade: baseEntityData.idade || 48,
        competencia: baseEntityData.competencia ?? 60,
        lealdade: baseEntityData.lealdade ?? 50,
        cadeirasControle: baseEntityData.cadeirasControle ?? 1,
        traits: baseEntityData.traits,
        caixaPessoal: baseEntityData.caixaPessoal ?? 10
      } as any);
      break;
    }

    case 'senador': {
      if (!Array.isArray(next.senadores)) next.senadores = [];
      next.senadores.push({
        id: idStr,
        characterId,
        titleId: 210,
        nome: baseEntityData.nome,
        partido: baseEntityData.partido,
        partidoId: baseEntityData.partidoId || baseEntityData.partido,
        estado: baseEntityData.uf || baseEntityData.estado || 'DF',
        foto: baseEntityData.foto,
        avatarUrl: baseEntityData.foto,
        idade: baseEntityData.idade || 55,
        competencia: baseEntityData.competencia ?? 65,
        lealdade: baseEntityData.lealdade ?? 50,
        cadeirasControle: baseEntityData.cadeirasControle ?? 1,
        traits: baseEntityData.traits,
        caixaPessoal: baseEntityData.caixaPessoal ?? 15
      } as any);
      break;
    }

    case 'ministro': {
      if (!Array.isArray(next.ministros)) next.ministros = [];
      const pastaName = targetRole.detail || baseEntityData.cargo || 'Ministério Extraordinário';
      next.ministros.push({
        id: idStr,
        characterId,
        titleId: 300,
        nome: baseEntityData.nome,
        pasta: pastaName,
        partidoId: baseEntityData.partidoId || baseEntityData.partido,
        partidoSigla: baseEntityData.partido,
        foto: baseEntityData.foto,
        competencia: baseEntityData.competencia ?? 70,
        lealdade: baseEntityData.lealdade ?? 60,
        integridade: baseEntityData.integridade ?? 60,
        forcaPolitica: baseEntityData.forcaPolitica ?? 50,
        traits: baseEntityData.traits,
        biografia: baseEntityData.biografia || `Ministro nomeado para a pasta de ${pastaName}.`,
        caixaPessoal: baseEntityData.caixaPessoal ?? 20
      } as any);
      break;
    }

    case 'governador': {
      if (!Array.isArray(next.governadores)) next.governadores = [];
      const uf = baseEntityData.uf || targetRole.detail || 'SP';
      const existingIdx = next.governadores.findIndex(g => g.uf === uf);
      const govObj = {
        id: idStr,
        characterId,
        titleId: 400,
        nome: baseEntityData.nome,
        sobrenome: baseEntityData.sobrenome,
        uf,
        estado: baseEntityData.estado || uf,
        partido: baseEntityData.partido,
        foto: baseEntityData.foto,
        traits: baseEntityData.traits,
        aprovacaoLocal: baseEntityData.aprovacaoLocal ?? 60,
        relacaoPresidente: baseEntityData.lealdade ?? 50,
        afinidadeGoverno: baseEntityData.lealdade ?? 50,
        biografia: baseEntityData.biografia || `Governador do Estado de ${uf}.`,
        caixaPessoal: baseEntityData.caixaPessoal ?? 50
      };
      if (existingIdx >= 0) {
        next.governadores[existingIdx] = govObj as any;
      } else {
        next.governadores.push(govObj as any);
      }
      break;
    }

    case 'prefeito': {
      if (!next.prefeitos) next.prefeitos = {};
      const muniId = targetRole.detail || idStr;
      next.prefeitos[muniId] = {
        id: idStr,
        characterId,
        titleId: 500,
        nome: baseEntityData.nome,
        partido: baseEntityData.partido,
        municipioId: muniId,
        municipioNome: baseEntityData.estado || baseEntityData.cargo || 'Município',
        uf: baseEntityData.uf || 'SP',
        foto: baseEntityData.foto,
        traits: baseEntityData.traits,
        aprovacaoLocal: baseEntityData.aprovacaoLocal ?? 65,
        alinhamentoGoverno: baseEntityData.lealdade ?? 50,
        biografia: baseEntityData.biografia || 'Prefeito Municipal.',
        caixaPessoal: baseEntityData.caixaPessoal ?? 15
      } as any;
      break;
    }

    case 'stf': {
      if (!next.stf) next.stf = { ministros: [], climaHarmonia: 70 };
      if (!Array.isArray(next.stf.ministros)) next.stf.ministros = [];
      next.stf.ministros.push({
        id: idStr,
        characterId,
        titleId: 600,
        nome: baseEntityData.nome,
        perfil: (baseEntityData.traits[0] as any) || 'moderado',
        alinhamento: baseEntityData.lealdade ?? 50,
        foto: baseEntityData.foto,
        idade: baseEntityData.idade || 60,
        traits: baseEntityData.traits,
        biografia: baseEntityData.biografia || 'Ministro do Supremo Tribunal Federal.'
      } as any);
      break;
    }

    case 'pgr': {
      next.pgr = {
        id: idStr,
        characterId,
        titleId: 700,
        nome: baseEntityData.nome,
        foto: baseEntityData.foto || '/photos/paulo_gonet.jpg',
        alinhamentoGoverno: baseEntityData.lealdade ?? 50,
        idade: baseEntityData.idade || 60,
        biografia: baseEntityData.biografia || 'Procurador-Geral da República.'
      } as any;
      break;
    }

    case 'suplente':
    case 'banco_deputados': {
      if (!Array.isArray(next.bancoSuplentes)) next.bancoSuplentes = [];
      if (!Array.isArray(next.bancoDeputados)) next.bancoDeputados = [];
      const supObj = {
        id: idStr,
        characterId,
        titleId: 250,
        nome: baseEntityData.nome,
        partido: baseEntityData.partido,
        partidoId: baseEntityData.partidoId || baseEntityData.partido,
        estado: baseEntityData.uf || 'SP',
        ordem: next.bancoSuplentes.length + 1,
        foto: baseEntityData.foto,
        idade: baseEntityData.idade || 45,
        competencia: baseEntityData.competencia ?? 55,
        traits: baseEntityData.traits,
        biografia: baseEntityData.biografia || 'Candidato / Suplente no Banco de Deputados.'
      };
      next.bancoSuplentes.push(supObj as any);
      next.bancoDeputados.push(supObj as any);
      break;
    }

    case 'banco_senadores': {
      if (!Array.isArray(next.bancoSenadores)) next.bancoSenadores = [];
      next.bancoSenadores.push({
        id: idStr,
        characterId,
        titleId: 210,
        nome: baseEntityData.nome,
        partido: baseEntityData.partido,
        partidoId: baseEntityData.partidoId || baseEntityData.partido,
        estado: baseEntityData.uf || 'DF',
        foto: baseEntityData.foto,
        idade: baseEntityData.idade || 55,
        competencia: baseEntityData.competencia ?? 65,
        traits: baseEntityData.traits,
        biografia: baseEntityData.biografia || 'Candidato no Banco de Senadores.'
      } as any);
      break;
    }

    case 'banco_governadores': {
      if (!Array.isArray(next.bancoGovernadores)) next.bancoGovernadores = [];
      next.bancoGovernadores.push({
        id: idStr,
        characterId,
        titleId: 400,
        nome: baseEntityData.nome,
        partido: baseEntityData.partido,
        uf: baseEntityData.uf || 'SP',
        foto: baseEntityData.foto,
        idade: baseEntityData.idade || 50,
        idadeInicial: baseEntityData.idade || 50,
        anoNascimento: 2026 - (baseEntityData.idade || 50),
        competencia: baseEntityData.competencia ?? 65,
        traits: baseEntityData.traits,
        biografia: baseEntityData.biografia || 'Candidato no Banco de Governadores.'
      } as any);
      break;
    }

    case 'banco_prefeitos': {
      if (!Array.isArray(next.bancoPrefeitos)) next.bancoPrefeitos = [];
      next.bancoPrefeitos.push({
        id: idStr,
        characterId,
        titleId: 500,
        nome: baseEntityData.nome,
        partido: baseEntityData.partido,
        uf: baseEntityData.uf || 'SP',
        municipioNome: baseEntityData.estado || 'Município',
        foto: baseEntityData.foto,
        idade: baseEntityData.idade || 48,
        competencia: baseEntityData.competencia ?? 60,
        traits: baseEntityData.traits,
        biografia: baseEntityData.biografia || 'Candidato no Banco de Prefeitos.'
      } as any);
      break;
    }

    case 'banco_ministraveis': {
      if (!Array.isArray(next.bancoMinistraveis)) next.bancoMinistraveis = [];
      next.bancoMinistraveis.push({
        id: idStr,
        characterId,
        titleId: 300,
        nome: baseEntityData.nome,
        partido: baseEntityData.partido,
        partidoSigla: baseEntityData.partido,
        pastaPreferencial: targetRole.detail || 'Ministério Extraordinário',
        foto: baseEntityData.foto,
        idade: baseEntityData.idade || 50,
        competencia: baseEntityData.competencia ?? 70,
        traits: baseEntityData.traits,
        biografia: baseEntityData.biografia || 'Quadro no Banco de Ministráveis.'
      } as any);
      break;
    }

    case 'jurista':
    case 'banco_juristas': {
      if (!Array.isArray(next.bancoJuristas)) next.bancoJuristas = [];
      next.bancoJuristas.push({
        id: idStr,
        nome: baseEntityData.nome,
        foto: baseEntityData.foto,
        idade: baseEntityData.idade || 56,
        competencia: baseEntityData.competencia ?? 75,
        traits: baseEntityData.traits,
        biografia: baseEntityData.biografia || 'Jurista notável no Banco de Indicações ao STF.'
      } as any);
      break;
    }

    case 'banco_reserva':
    case 'reserva':
    default: {
      break;
    }
  }

  // Registra e consolida a entidade em next.customEntities para persistência e exportação
  if (!Array.isArray(next.customEntities)) next.customEntities = [];
  const customEntityItem = {
    id: idStr,
    characterId,
    titleId: baseEntityData.titleId || (targetRole.type === 'suplente' ? 250 : targetRole.type === 'deputado' ? 200 : targetRole.type === 'senador' ? 210 : 400),
    nome: baseEntityData.nome,
    sobrenome: baseEntityData.sobrenome,
    partido: baseEntityData.partido,
    partidoId: (baseEntityData.partidoId || baseEntityData.partido || 'ind').toLowerCase(),
    estado: baseEntityData.estado || baseEntityData.uf || 'DF',
    uf: baseEntityData.uf || baseEntityData.estado || 'DF',
    ordem: (targetRole.type === 'suplente' || targetRole.type === 'banco_deputados') ? (next.bancoSuplentes?.length || 30) : undefined,
    foto: baseEntityData.foto || '/photos/suplente_generic.jpg',
    avatarUrl: baseEntityData.foto || '/photos/suplente_generic.jpg',
    idade: baseEntityData.idade || 48,
    competencia: baseEntityData.competencia ?? 60,
    lealdade: baseEntityData.lealdade ?? 50,
    traits: baseEntityData.traits || [],
    cargo: baseEntityData.cargo || (targetRole.type === 'suplente' ? 'Suplente / Político' : targetRole.type === 'deputado' ? 'Deputado Federal' : targetRole.type === 'senador' ? 'Senador' : 'Liderança Política'),
    category: targetRole.type,
    status: 'disponivel',
    biografia: baseEntityData.biografia || 'Autoridade cadastrada no Modo Debug.'
  };

  const existingCustomIdx = next.customEntities.findIndex(c => String(c.id) === idStr);
  if (existingCustomIdx >= 0) {
    next.customEntities[existingCustomIdx] = customEntityItem;
  } else {
    next.customEntities.push(customEntityItem);
  }

  // Sincroniza diretamente no servidor de desenvolvimento (arquivos físicos do repo)
  if (typeof fetch !== 'undefined') {
    fetch('/api/save-entity', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(customEntityItem)
    }).catch(() => {});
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
