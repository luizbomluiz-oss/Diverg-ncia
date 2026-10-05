import { 
  GameState, 
  GameEvent, 
  GameEventOption, 
  MonthlyDecision, 
  PlayerCargo, 
  SocialClass, 
  RegionId 
} from '../types';
import { 
  getAllEffectiveEvents, 
  getEffectiveEventsForCargo,
  DEFAULT_PRESIDENT_EVENTS,
  DEFAULT_GOVERNOR_EVENTS,
  DEFAULT_MAYOR_EVENTS
} from './customEventManager';
import { getMunicipalityCashBi, addMunicipalityCash, formatMoedaBR } from './federativeFiscalLogic';

// Catalogação e normalização dos eventos dos 3 cargos
export const PRESIDENT_EVENTS: GameEvent[] = DEFAULT_PRESIDENT_EVENTS;
export const GOVERNOR_EVENTS: GameEvent[] = DEFAULT_GOVERNOR_EVENTS;
export const MAYOR_EVENTS: GameEvent[] = DEFAULT_MAYOR_EVENTS;
export const ALL_GAME_EVENTS: GameEvent[] = [
  ...PRESIDENT_EVENTS,
  ...GOVERNOR_EVENTS,
  ...MAYOR_EVENTS
];

/**
 * Busca a definição de um evento pelo ID (considerando customizados e edições)
 */
export function getGameEventById(eventId: string): GameEvent | undefined {
  return getAllEffectiveEvents().find(e => e.id === eventId);
}

/**
 * Retorna os eventos disponíveis para um determinado cargo (considerando customizados e edições)
 */
export function getEventsForCargo(cargo: PlayerCargo): GameEvent[] {
  return getEffectiveEventsForCargo(cargo);
}

/**
 * Avalia se os gatilhos e pré-requisitos de um evento foram satisfeitos no estado atual
 */
export function checkEventTriggers(event: GameEvent, state: GameState, cargo: PlayerCargo): boolean {
  if (!event || !state) return false;

  // Não disparar se o evento já foi concluído e não for repetível
  const alreadyCompleted = (state.eventosConcluidos || []).some(c => c.eventoId === event.id);
  if (alreadyCompleted) return false;

  // Não disparar se já está pendente na mesa de despachos
  const isPending = (state.decisoesPendentes || []).some(d => d.id === event.id);
  if (isPending) return false;

  const g = event.gatilhos;
  if (!g) return true;

  const currentMonth = state.mes || 1;
  const currentYear = state.ano || 1;
  const flags = state.eventosAtivosFlags || [];
  const completedIds = (state.eventosConcluidos || []).map(c => c.eventoId);

  // 1. Limites de tempo (Mês e Ano)
  if (g.mesMin !== undefined && currentMonth < g.mesMin) return false;
  if (g.mesMax !== undefined && currentMonth > g.mesMax) return false;
  if (g.anoMin !== undefined && currentYear < g.anoMin) return false;
  if (g.anoMax !== undefined && currentYear > g.anoMax) return false;

  // 2. Popularidade
  const popGeral = state.popularidade?.geral ?? 50;
  if (g.popularidadeMin !== undefined && popGeral < g.popularidadeMin) return false;
  if (g.popularidadeMax !== undefined && popGeral > g.popularidadeMax) return false;

  // 3. Governabilidade / Apoio
  const governabilidade = state.congresso?.governabilidade ?? 50;
  if (g.governabilidadeMin !== undefined && governabilidade < g.governabilidadeMin) return false;
  if (g.governabilidadeMax !== undefined && governabilidade > g.governabilidadeMax) return false;

  // 4. Economia (Inflação e PIB)
  const inflacao = (state.economia as any)?.inflation ?? (state.economia as any)?.inflacao ?? 4.0;
  if (g.inflacaoMin !== undefined && inflacao < g.inflacaoMin) return false;
  if (g.inflacaoMax !== undefined && inflacao > g.inflacaoMax) return false;

  const pib = (state.economia as any)?.pibGrowth ?? (state.economia as any)?.pib ?? 2.0;
  if (g.pibMin !== undefined && pib < g.pibMin) return false;
  if (g.pibMax !== undefined && pib > g.pibMax) return false;

  // 5. Caixa / Orçamento conforme o cargo
  if (cargo === 'PREFEITO' && state.jogadorPrefeito) {
    const caixaMun = getMunicipalityCashBi(state, state.jogadorPrefeito.municipioId, state.jogadorPrefeito.uf);
    if (g.caixaMin !== undefined && caixaMun < g.caixaMin) return false;
    if (g.caixaMax !== undefined && caixaMun > g.caixaMax) return false;
  } else if (cargo === 'GOVERNADOR' && state.jogadorGovernador) {
    const uf = state.jogadorGovernador.uf;
    const caixaGov = state.caixaEstadual?.[uf] ?? ((state.jogadorGovernador.caixaEstadualMi || 250) / 1000);
    if (g.caixaMin !== undefined && caixaGov < g.caixaMin) return false;
    if (g.caixaMax !== undefined && caixaGov > g.caixaMax) return false;
  } else {
    const orcLivre = state.economia?.orcamentoLivre ?? 30;
    if (g.caixaMin !== undefined && orcLivre < g.caixaMin) return false;
    if (g.caixaMax !== undefined && orcLivre > g.caixaMax) return false;
  }

  // 6. Tags exigidas (todas devem estar ativas)
  if (g.tagsExigidas && g.tagsExigidas.length > 0) {
    const hasAll = g.tagsExigidas.every(tag => flags.includes(tag));
    if (!hasAll) return false;
  }

  // 7. Tags bloqueadas (nenhuma pode estar ativa)
  if (g.tagsBloqueadas && g.tagsBloqueadas.length > 0) {
    const hasAnyBlocked = g.tagsBloqueadas.some(tag => flags.includes(tag));
    if (hasAnyBlocked) return false;
  }

  // 8. Eventos prévios necessários
  if (g.eventosPrevios && g.eventosPrevios.length > 0) {
    const hasAllPrev = g.eventosPrevios.every(id => completedIds.includes(id));
    if (!hasAllPrev) return false;
  }

  return true;
}

/**
 * Converte um GameEvent em MonthlyDecision formatado para o despacho do gabinete
 */
export function convertGameEventToDecision(event: GameEvent): MonthlyDecision {
  return {
    id: event.id,
    titulo: event.nome || event.titulo || 'Despacho Oficial',
    subtitulo: event.subtitulo || `Origem: ${event.origem || 'Gabinete Executivo'}`,
    cargoAlvo: event.cargo === 'GERAL' ? undefined : event.cargo,
    categoria: event.categoria || 'politica',
    origem: event.origem || 'Gabinete Executivo',
    urgencia: event.urgencia || 'media',
    descricao: event.descricao,
    opcoes: event.opcoes.map(op => ({
      ...op,
      nome: op.nome || op.texto,
      texto: op.texto || op.nome || 'Assinar Despacho'
    }))
  };
}

/**
 * Avalia eventos na virada do mês, processa agendamentos encadeados e seleciona novos eventos
 */
export function evaluateAndTriggerMonthlyEvents(state: GameState): GameState {
  const next = JSON.parse(JSON.stringify(state)) as GameState;
  
  if (!next.eventosAtivosFlags) next.eventosAtivosFlags = [];
  if (!next.eventosAgendados) next.eventosAgendados = [];
  if (!next.eventosConcluidos) next.eventosConcluidos = [];
  if (!next.decisoesPendentes) next.decisoesPendentes = [];

  const currentCargo: PlayerCargo = next.cargoJogavel || 'PRESIDENTE';
  const currentMonth = next.mes || 1;
  const currentYear = next.ano || 1;

  // 1. Processar eventos agendados que amadureceram neste turno
  const remainingScheduled: typeof next.eventosAgendados = [];
  const dueEventsToTrigger: GameEvent[] = [];

  for (const scheduled of next.eventosAgendados) {
    const isDue = (scheduled.anoAlvo < currentYear) || 
                  (scheduled.anoAlvo === currentYear && scheduled.mesAlvo <= currentMonth);

    if (isDue && (scheduled.cargo === currentCargo || scheduled.cargo === 'PRESIDENTE')) {
      const chanceRoll = Math.random() * 100;
      const threshold = scheduled.chance !== undefined ? scheduled.chance : 100;
      
      if (chanceRoll <= threshold) {
        const foundEvent = getGameEventById(scheduled.eventoId);
        if (foundEvent && checkEventTriggers(foundEvent, next, currentCargo)) {
          dueEventsToTrigger.push(foundEvent);
        }
      }
    } else {
      remainingScheduled.push(scheduled);
    }
  }

  next.eventosAgendados = remainingScheduled;

  // Adicionar eventos agendados disparados à fila de despachos
  for (const ev of dueEventsToTrigger) {
    if (!next.decisoesPendentes.some(d => d.id === ev.id)) {
      next.decisoesPendentes.push(convertGameEventToDecision(ev));
    }
  }

  // Se já temos 2 ou mais decisões pendentes, não sobrecarregar o jogador
  if (next.decisoesPendentes.length >= 2) {
    return next;
  }

  // 2. Avaliar novos eventos candidatos do cargo atual por probabilidade
  const candidates = getEventsForCargo(currentCargo).filter(ev => {
    return checkEventTriggers(ev, next, currentCargo);
  });

  // Embaralhar candidatos para variedade
  const shuffled = [...candidates].sort(() => Math.random() - 0.5);

  for (const ev of shuffled) {
    if (next.decisoesPendentes.length >= 1) break; // 1 novo evento dinâmico por mês

    const prob = ev.gatilhos?.probabilidade ?? 30;
    const roll = Math.random() * 100;

    if (roll <= prob) {
      next.decisoesPendentes.push(convertGameEventToDecision(ev));
      break;
    }
  }

  return next;
}

/**
 * Executa a escolha de uma opção de evento, aplicando efeitos econômicos,
 * modificando flags e disparando gatilhos para outros eventos futuros.
 */
export function applyGameEventDecision(
  state: GameState, 
  decisionId: string, 
  optionId: string
): { state: GameState; optionText: string; title: string } {
  const next = JSON.parse(JSON.stringify(state)) as GameState;

  if (!next.eventosAtivosFlags) next.eventosAtivosFlags = [];
  if (!next.eventosAgendados) next.eventosAgendados = [];
  if (!next.eventosConcluidos) next.eventosConcluidos = [];
  if (!next.decisoesPendentes) next.decisoesPendentes = [];
  if (!next.decisoesTomadas) next.decisoesTomadas = [];

  // Localiza a decisão nos pendentes ou no banco geral
  const decision = next.decisoesPendentes.find(d => d.id === decisionId) || 
                   convertGameEventToDecision(getGameEventById(decisionId) as any);

  if (!decision) {
    return { state, optionText: '', title: '' };
  }

  const option = decision.opcoes.find(o => o.id === optionId);
  if (!option) {
    return { state, optionText: '', title: decision.titulo };
  }

  const e = option.efeitos || {};
  const currentCargo = next.cargoJogavel || 'PRESIDENTE';

  // 1. Orçamento / Finanças
  if (e.orcamento && next.economia) {
    next.economia.orcamentoLivre = Math.max(0, Number((next.economia.orcamentoLivre + e.orcamento).toFixed(1)));
  }

  if (e.caixaEstadual && next.jogadorGovernador) {
    if (!next.caixaEstadual) next.caixaEstadual = {};
    const uf = next.jogadorGovernador.uf;
    const atual = next.caixaEstadual[uf] ?? ((next.jogadorGovernador.caixaEstadualMi || 250) / 1000);
    next.caixaEstadual[uf] = Number((atual + e.caixaEstadual).toFixed(3));
    next.jogadorGovernador.caixaEstadualMi = Math.round(next.caixaEstadual[uf] * 1000);
  }

  if (e.caixaMunicipal && next.jogadorPrefeito) {
    addMunicipalityCash(next, next.jogadorPrefeito.municipioId, e.caixaMunicipal, next.jogadorPrefeito.uf);
  }

  // 2. Popularidade e Rejeição
  if (next.popularidade) {
    if (e.popularidade) {
      next.popularidade.geral = Math.max(0, Math.min(100, Number((next.popularidade.geral + e.popularidade).toFixed(1))));
    }
    if (e.rejeicao) {
      next.popularidade.rejeicao = Math.max(0, Math.min(100, Number((next.popularidade.rejeicao + e.rejeicao).toFixed(1))));
    }

    // Grupos de interesse
    if (next.popularidade.grupos) {
      const g = next.popularidade.grupos;
      if (e.mercado) g.mercado = Math.max(0, Math.min(100, g.mercado + e.mercado));
      if (e.agro) g.agro = Math.max(0, Math.min(100, g.agro + e.agro));
      if (e.evangelicos) g.evangelicos = Math.max(0, Math.min(100, g.evangelicos + e.evangelicos));
      if (e.sindicatos) g.sindicatos = Math.max(0, Math.min(100, g.sindicatos + e.sindicatos));
      if (e.operarios) g.operarios = Math.max(0, Math.min(100, g.operarios + e.operarios));
      if (e.professores) g.professores = Math.max(0, Math.min(100, g.professores + e.professores));
      if (e.advogados) g.advogados = Math.max(0, Math.min(100, g.advogados + e.advogados));
      if (e.servidores) g.servidores = Math.max(0, Math.min(100, g.servidores + e.servidores));
      if (e.militares_seguranca) g.militares_seguranca = Math.max(0, Math.min(100, g.militares_seguranca + e.militares_seguranca));
      if (e.empresarios) g.empresarios = Math.max(0, Math.min(100, g.empresarios + e.empresarios));
    }

    // Classes sociais
    if (e.classes && next.popularidade.classes) {
      Object.entries(e.classes).forEach(([cls, val]) => {
        if (val && next.popularidade.classes[cls as SocialClass] !== undefined) {
          next.popularidade.classes[cls as SocialClass] = Math.max(
            0, 
            Math.min(100, next.popularidade.classes[cls as SocialClass] + val)
          );
        }
      });
    }

    // Regiões
    if (e.regioes && next.popularidade.regioes) {
      Object.entries(e.regioes).forEach(([reg, val]) => {
        if (val && next.popularidade.regioes[reg as RegionId] !== undefined) {
          next.popularidade.regioes[reg as RegionId] = Math.max(
            0, 
            Math.min(100, next.popularidade.regioes[reg as RegionId] + val)
          );
        }
      });
    }
  }

  // 3. Indicadores Macroeconômicos
  if (next.economia) {
    if (e.pib) next.economia.pibGrowth = Number((next.economia.pibGrowth + e.pib).toFixed(2));
    if (e.inflacao) next.economia.inflation = Math.max(0.5, Number((next.economia.inflation + e.inflacao).toFixed(2)));
    if (e.selic) next.economia.selic = Math.max(2.0, Number((next.economia.selic + e.selic).toFixed(2)));
    if (e.unemployment) next.economia.unemployment = Math.max(2.0, Number((next.economia.unemployment + e.unemployment).toFixed(1)));
    if (e.dolar) next.economia.dolar = Math.max(2.0, Number((next.economia.dolar + e.dolar).toFixed(2)));
    if (e.confiancaEmpresarial) next.economia.confiancaEmpresarial = Math.max(0, Math.min(100, next.economia.confiancaEmpresarial + e.confiancaEmpresarial));
  }

  // 4. Governabilidade e Congresso
  if (next.congresso) {
    if (e.baseCongresso) {
      next.congresso.deputadosBase = Math.max(50, Math.min(513, next.congresso.deputadosBase + e.baseCongresso));
      next.congresso.governabilidade = Math.max(5, Math.min(100, Math.round((next.congresso.deputadosBase / 513) * 100)));
    }
    if (e.governabilidade) {
      next.congresso.governabilidade = Math.max(5, Math.min(100, next.congresso.governabilidade + e.governabilidade));
    }
    if (e.relacaoCentrao) {
      next.congresso.relacaoPresidenteCamara = Math.max(0, Math.min(100, next.congresso.relacaoPresidenteCamara + e.relacaoCentrao));
    }
  }

  // 5. STF e Pontos de Poder
  if (e.relacaoSTF && next.stf) {
    next.stf.climaHarmonia = Math.max(0, Math.min(100, next.stf.climaHarmonia + e.relacaoSTF));
  }

  if (e.pontosPoder) {
    next.pontosPoder = Math.max(0, (next.pontosPoder || 0) + e.pontosPoder);
  }

  // 5.1 Efeitos Interpessoais entre Personagens (Afeto / Lealdade)
  if (e.efeitoRelacaoPersonagens) {
    processInterpersonalRelationEffect(next, e.efeitoRelacaoPersonagens);
  }

  // 5.2 Efeitos de Ação Fatal / Crítica (Assassinato / Prisão / Cassação)
  if (e.efeitoAcaoFatalPersonagem) {
    processFatalActionEffect(next, e.efeitoAcaoFatalPersonagem);
  }

  // 5.3 Surgimento / Posse de Personagem em Cargo Específico
  if (e.surgirPersonagemEmCargo) {
    processCharacterSpawnEffect(next, e.surgirPersonagemEmCargo);
  }

  // 5.4 Efeito de Notoriedade Política, Tentativa de Golpe e Concessão de Buffs
  if (e.efeitoNotoriedadeGolpe) {
    processNotorietyCoupEffect(next, e.efeitoNotoriedadeGolpe);
  }

  // 5.5 Mudar Personagem Jogável (Passar a Jogar com o Personagem - Legado)
  if (e.mudarPersonagemJogavel) {
    processSwitchPlayableCharacterEffect(next, e.personagemJogavelAlvoId);
  }

  // 6. Processar Disparo de Gatilhos para Outros Eventos (Event Chains)
  const triggers = option.disparaGatilhos;
  if (triggers) {
    // Adicionar Flags
    if (triggers.adicionarFlags && triggers.adicionarFlags.length > 0) {
      for (const flag of triggers.adicionarFlags) {
        if (!next.eventosAtivosFlags.includes(flag)) {
          next.eventosAtivosFlags.push(flag);
        }
      }
    }

    // Remover Flags
    if (triggers.removerFlags && triggers.removerFlags.length > 0) {
      next.eventosAtivosFlags = next.eventosAtivosFlags.filter(
        flag => !triggers.removerFlags!.includes(flag)
      );
    }

    // Agendar evento futuro encadeado
    if (triggers.eventoId) {
      const delay = triggers.delayMeses || 2;
      const currentTotalMonths = (next.ano ? next.ano - 1 : 0) * 12 + (next.mes || 1);
      const targetTotalMonths = currentTotalMonths + delay;
      
      const anoAlvo = Math.floor((targetTotalMonths - 1) / 12) + 1;
      const mesAlvo = ((targetTotalMonths - 1) % 12) + 1;

      next.eventosAgendados.push({
        eventoId: triggers.eventoId,
        mesAlvo,
        anoAlvo,
        cargo: currentCargo,
        chance: triggers.chance !== undefined ? triggers.chance : 100
      });
    }
  }

  // 7. Registrar evento concluído
  next.eventosConcluidos.push({
    eventoId: decision.id,
    opcaoId: option.id,
    mes: next.mes || 1,
    ano: next.ano || 1,
    titulo: decision.titulo,
    opcaoTexto: option.texto || option.nome || ''
  });

  // 7.1 Sincronizar estado de Delação Premiada se deliberado pela mesa
  if (decisionId.startsWith('decisao_delacao_') || decisionId === 'pres_delacao_premiada') {
    if (optionId === 'falar_com_pgr') {
      next.conversaPGRDelacaoAtiva = true;
      if (next.eventoDelacaoPremiadaAtivo) {
        next.eventoDelacaoPremiadaAtivo.status = 'falou_com_pgr';
      }
    } else {
      if (next.eventoDelacaoPremiadaAtivo) {
        next.eventoDelacaoPremiadaAtivo.status = 'ignorado';
      }
    }
    next.eventoDelacaoPremiadaAtivo = null;
  }

  next.decisoesTomadas.push({
    mes: next.mes || 1,
    ano: next.ano || 1,
    titulo: decision.titulo,
    opcaoEscolhida: option.texto || option.nome || ''
  });

  // Remover da lista de pendentes
  next.decisoesPendentes = next.decisoesPendentes.filter(d => d.id !== decisionId);

  return {
    state: next,
    optionText: option.texto || option.nome || '',
    title: decision.titulo
  };
}

/**
 * Busca uma entidade por ID, nome, cargo ou escolhe aleatoriamente
 */
export function findEntityByIdOrRole(state: GameState, idOrRole?: string | number): any | null {
  if (!state) return null;

  if (idOrRole === 'presidente' && state.presidente) return state.presidente;
  if (idOrRole === 'pgr' && state.pgr) return state.pgr;

  const allList: any[] = [];
  if (state.presidente) allList.push(state.presidente);
  if (state.pgr) allList.push(state.pgr);
  if (Array.isArray(state.ministros)) allList.push(...state.ministros);
  if (Array.isArray(state.deputados)) allList.push(...state.deputados);
  if (Array.isArray(state.senadores)) allList.push(...state.senadores);
  if (Array.isArray(state.governadores)) allList.push(...state.governadores);
  if (state.stf && Array.isArray(state.stf.ministros)) allList.push(...state.stf.ministros);
  if (Array.isArray(state.bancoSuplentes)) allList.push(...state.bancoSuplentes);
  if (Array.isArray(state.bancoJuristas)) allList.push(...state.bancoJuristas);
  if (state.prefeitos && typeof state.prefeitos === 'object') {
    allList.push(...Object.values(state.prefeitos));
  }

  if (!idOrRole || idOrRole === 'aleatorio') {
    if (allList.length === 0) return null;
    const randomIndex = Math.floor(Math.random() * allList.length);
    return allList[randomIndex];
  }

  const strId = String(idOrRole).toLowerCase();
  return allList.find(e => 
    String(e.id || '').toLowerCase() === strId ||
    String(e.characterId || '').toLowerCase() === strId ||
    (e.nome && e.nome.toLowerCase().includes(strId))
  ) || allList[0] || null;
}

/**
 * Processa alterações de relação / afeto / lealdade entre Personagem A e Personagem B
 */
export function processInterpersonalRelationEffect(state: GameState, effect: any): void {
  if (!effect) return;

  const entA = findEntityByIdOrRole(state, effect.personagemAId);
  const entB = findEntityByIdOrRole(state, effect.personagemBId);

  if (entA && effect.alterarLealdadeA !== undefined) {
    const val = Number(effect.alterarLealdadeA);
    if (typeof entA.fidelidadeGoverno === 'number') entA.fidelidadeGoverno = Math.max(0, Math.min(100, entA.fidelidadeGoverno + val));
    if (typeof entA.lealdade === 'number') entA.lealdade = Math.max(0, Math.min(100, entA.lealdade + val));
    if (typeof entA.alinhamentoGoverno === 'number') entA.alinhamentoGoverno = Math.max(0, Math.min(100, entA.alinhamentoGoverno + val));
  }

  if (entB && effect.alterarLealdadeB !== undefined) {
    const val = Number(effect.alterarLealdadeB);
    if (typeof entB.fidelidadeGoverno === 'number') entB.fidelidadeGoverno = Math.max(0, Math.min(100, entB.fidelidadeGoverno + val));
    if (typeof entB.lealdade === 'number') entB.lealdade = Math.max(0, Math.min(100, entB.lealdade + val));
    if (typeof entB.alinhamentoGoverno === 'number') entB.alinhamentoGoverno = Math.max(0, Math.min(100, entB.alinhamentoGoverno + val));
  }

  if (entA && entB && effect.alterarAfeto !== undefined) {
    const val = Number(effect.alterarAfeto);
    if (typeof entA.relacaoPresidente === 'number') entA.relacaoPresidente = Math.max(0, Math.min(100, entA.relacaoPresidente + val));
    if (typeof entB.relacaoPresidente === 'number') entB.relacaoPresidente = Math.max(0, Math.min(100, entB.relacaoPresidente + val));
  }
}

/**
 * Processa ações críticas / fatas (assassinato, morte misteriosa, prisão, cassação, demissão)
 */
export function processFatalActionEffect(state: GameState, effect: any): void {
  if (!effect || !effect.tipoAcao || effect.tipoAcao === 'nenhuma') return;

  const targetB = findEntityByIdOrRole(state, effect.personagemAlvoId);
  if (!targetB) return;

  const bNome = targetB.nome || targetB.name || 'Figura Pública';
  const tipo = effect.tipoAcao;

  if (!state.noticiasRecentes) state.noticiasRecentes = [];

  if (tipo === 'assassinato' || tipo === 'morte_misteriosa') {
    targetB.falecido = true;
    targetB.causaMorte = tipo === 'assassinato' ? 'Atentado / Assassinato Político' : 'Morte Misteriosa';

    state.noticiasRecentes.unshift({
      manchete: `🚨 NOTÍCIA BOMBÁSTICA: Atentado fatal contra ${bNome} provoca comoção nacional!`,
      jornal: 'Folha de Brasília',
      tipo: 'ruim'
    });

    // Remove das listas ativas para abrir vaga
    if (Array.isArray(state.ministros)) {
      state.ministros = state.ministros.filter(m => m.id !== targetB.id && m.nome !== bNome);
    }
    if (state.stf && Array.isArray(state.stf.ministros)) {
      const beforeCount = state.stf.ministros.length;
      state.stf.ministros = state.stf.ministros.filter(j => j.id !== targetB.id && j.nome !== bNome);
      if (beforeCount > state.stf.ministros.length) {
        state.stf.vagasAbertas = (state.stf.vagasAbertas || 0) + 1;
      }
    }
  } else if (tipo === 'prisao' || tipo === 'cassacao' || tipo === 'demissao' || tipo === 'renuncia') {
    targetB.cassado = true;
    targetB.preso = tipo === 'prisao';

    state.noticiasRecentes.unshift({
      manchete: `⚡ DECISÃO CRÍTICA: ${bNome} é oficialmente afastado(a) de suas funções públicas!`,
      jornal: 'Diário Oficial da União',
      tipo: 'ruim'
    });

    if (Array.isArray(state.ministros)) {
      state.ministros = state.ministros.filter(m => m.id !== targetB.id && m.nome !== bNome);
    }
    if (state.stf && Array.isArray(state.stf.ministros)) {
      const beforeCount = state.stf.ministros.length;
      state.stf.ministros = state.stf.ministros.filter(j => j.id !== targetB.id && j.nome !== bNome);
      if (beforeCount > state.stf.ministros.length) {
        state.stf.vagasAbertas = (state.stf.vagasAbertas || 0) + 1;
      }
    }
  }
}

/**
 * Processa o surgimento / posse imediata de um personagem em determinado cargo
 */
export function processCharacterSpawnEffect(state: GameState, spawn: any): void {
  if (!spawn || !spawn.cargoAlvo) return;

  const cargo = spawn.cargoAlvo;
  let newChar: any = null;

  // 1. Localiza ou cria a entidade
  if (spawn.modoOrigem === 'selecionar_banco' && spawn.personagemId) {
    const searchBanks = [
      ...(state.bancoSuplentes || []),
      ...(state.bancoJuristas || []),
      ...(state.bancoMinistraveis || []),
      ...(state.customEntities || [])
    ];
    newChar = searchBanks.find(b => String(b.id) === String(spawn.personagemId) || b.nome === spawn.personagemId);
  }

  if (!newChar) {
    const pNome = spawn.nomeCustom || 'Político Emergente';
    const pSigla = spawn.partidoSigla || 'MDB';
    newChar = {
      id: `spawn_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      characterId: Math.floor(Math.random() * 90000) + 10000,
      nome: pNome,
      sobrenome: '',
      partido: pSigla,
      partidoSigla: pSigla,
      ideologia: spawn.ideologia || 'centro',
      foto: spawn.fotoCustom || '/photos/prefeito_generic.jpg',
      idade: 48,
      lealdade: 60,
      fidelidadeGoverno: 60,
      alinhamentoGoverno: 60
    };
  }

  if (!state.noticiasRecentes) state.noticiasRecentes = [];

  // 2. Empossa no cargo alvo
  if (cargo === 'MINISTRO') {
    const pastaTarget = spawn.pastaOuLocalidadeId || 'fazenda';
    if (!Array.isArray(state.ministros)) state.ministros = [];
    
    // Procura se a pasta já existe
    const foundIdx = state.ministros.findIndex(m => (m as any).pastaId === pastaTarget || m.id === pastaTarget || m.pasta.toLowerCase().includes(pastaTarget.toLowerCase()));
    const newMinisterObj: any = {
      id: newChar.id || `min_${pastaTarget}`,
      characterId: newChar.characterId || 5001,
      nome: newChar.nome,
      pasta: `Ministério da ${pastaTarget.toUpperCase()}`,
      partido: newChar.partido || newChar.partidoSigla || 'MDB',
      partidoSigla: newChar.partidoSigla || newChar.partido || 'MDB',
      perfil: 'politico_centrao',
      competencia: 70,
      forcaPolitica: 20,
      lealdade: 60,
      lealdadePresidencial: 60,
      lealdadePartidaria: 60,
      integridade: 70,
      foto: newChar.foto || '/photos/arthur_lira.jpg',
      biografia: 'Nomeado por despacho executivo.'
    };

    if (foundIdx !== -1) {
      state.ministros[foundIdx] = newMinisterObj;
    } else {
      state.ministros.push(newMinisterObj);
    }

    state.noticiasRecentes.unshift({
      manchete: `📜 NOMEAÇÃO OFICIAL: ${newChar.nome} assume o ${newMinisterObj.pasta}!`,
      jornal: 'Diário Oficial da União',
      tipo: 'boa'
    });
  } else if (cargo === 'PGR') {
    state.pgr = {
      ...state.pgr,
      id: newChar.id || 'pgr_novo',
      nome: newChar.nome,
      foto: newChar.foto || '/photos/paulo_gonet.jpg',
      alinhamentoGoverno: 60,
      autonomia: 70
    };
    state.noticiasRecentes.unshift({
      manchete: `⚖️ NOVO PGR: ${newChar.nome} assume a Procuradoria-Geral da República!`,
      jornal: 'Diário Oficial da União',
      tipo: 'boa'
    });
  } else if (cargo === 'STF') {
    if (!state.stf) state.stf = { ministros: [], climaHarmonia: 60 };
    if (!Array.isArray(state.stf.ministros)) state.stf.ministros = [];

    const newJustice: any = {
      id: newChar.id || `stf_${Date.now()}`,
      characterId: newChar.characterId || 2001,
      nome: newChar.nome,
      indicadoPor: 'Presidência da República',
      idade: newChar.idade || 55,
      perfil: 'garantista',
      alinhamento: 60,
      foto: newChar.foto || '/photos/luiz_fux.jpg',
      biografia: 'Ministro do Supremo Tribunal Federal.'
    };

    if (state.stf.ministros.length >= 11) {
      state.stf.ministros.pop(); // substitui o último
    }
    state.stf.ministros.push(newJustice);
    state.stf.vagasAbertas = Math.max(0, 11 - state.stf.ministros.length);

    state.noticiasRecentes.unshift({
      manchete: `🏛️ POSSE NO STF: ${newChar.nome} toma posse como Ministro do Supremo Tribunal Federal!`,
      jornal: 'Supremo Tribunal Federal',
      tipo: 'boa'
    });
  } else if (cargo === 'GOVERNADOR') {
    const ufTarget = spawn.pastaOuLocalidadeId || 'SP';
    if (!Array.isArray(state.governadores)) state.governadores = [];
    
    const govIdx = state.governadores.findIndex(g => g.uf === ufTarget);
    const newGovObj = {
      id: newChar.id || `gov_${ufTarget.toLowerCase()}`,
      characterId: newChar.characterId || 6001,
      nome: newChar.nome,
      partido: newChar.partido || 'MDB',
      foto: newChar.foto || '/photos/tarcisio_freitas.jpg',
      uf: ufTarget,
      estado: ufTarget,
      regiao: 'sudeste',
      aprovacaoLocal: 60,
      relacaoPresidente: 60
    };

    if (govIdx !== -1) {
      state.governadores[govIdx] = newGovObj as any;
    } else {
      state.governadores.push(newGovObj as any);
    }

    state.noticiasRecentes.unshift({
      manchete: `🏛️ NOVO GOVERNADOR: ${newChar.nome} assume o Governo do Estado de ${ufTarget}!`,
      jornal: 'Diário Oficial do Estado',
      tipo: 'boa'
    });
  }
}

/**
 * Processa Notoriedade Política, Tentativa de Golpe e Concessão de Buffs/Debuffs
 */
export function processNotorietyCoupEffect(state: GameState, effect: any): void {
  if (!effect) return;

  const target = findEntityByIdOrRole(state, effect.personagemId || 'oposicao');
  if (!target) return;

  const tNome = target.nome || target.name || 'Figura Política';

  if (!state.noticiasRecentes) state.noticiasRecentes = [];

  // 1. Notoriedade e prestígio
  if (effect.notoriedadeDelta) {
    target.notoriedade = Math.max(0, Math.min(100, (target.notoriedade || 50) + effect.notoriedadeDelta));
  }
  if (effect.mudarPrestigio) {
    target.prestigio = Math.max(0, Math.min(100, (target.prestigio || 50) + effect.mudarPrestigio));
  }
  if (effect.mudarPopularidade) {
    target.popularidade = Math.max(0, Math.min(100, (target.popularidade || 50) + effect.mudarPopularidade));
  }

  // 2. Traços/Buffs
  if (!Array.isArray(target.traits)) target.traits = [];
  if (Array.isArray(effect.concederBuffsTracos)) {
    for (const tr of effect.concederBuffsTracos) {
      if (!target.traits.includes(tr)) target.traits.push(tr);
    }
  }
  if (Array.isArray(effect.removerDebuffsTracos)) {
    target.traits = target.traits.filter((t: string) => !effect.removerDebuffsTracos.includes(t));
  }

  // 3. Tentativa de Golpe de Estado
  if (effect.tentativaGolpeState) {
    state.riscoGolpeInsubordinacao = Math.min(100, (state.riscoGolpeInsubordinacao || 20) + 40);
    state.noticiasRecentes.unshift({
      manchete: `🚨 TENTATIVA DE GOLPE: Movimentação insubordinada liderada por ${tNome} abala as estruturas de Brasília!`,
      jornal: 'Agência Nacional de Notícias',
      tipo: 'ruim'
    });
  } else if (effect.notoriedadeDelta && effect.notoriedadeDelta > 20) {
    state.noticiasRecentes.unshift({
      manchete: `🔥 NOTORIEDADE EM ALTA: ${tNome} ganha imensa projeção política e movimenta a oposição!`,
      jornal: 'Folha de Brasília',
      tipo: 'boa'
    });
  }

  // 4. Registro de Legado
  if (effect.descricaoLegado) {
    if (!state.legadosPoliticos) state.legadosPoliticos = [];
    state.legadosPoliticos.unshift({
      id: `legado_${Date.now()}`,
      titulo: `Legado de ${tNome}`,
      personagemNome: tNome,
      descricao: effect.descricaoLegado,
      ano: state.ano || 2026,
      mes: state.mes || 1
    });
  }
}

/**
 * Processa a troca de personagem jogável (Transição de Liderança / Legado)
 */
export function processSwitchPlayableCharacterEffect(state: GameState, targetId?: string | number): void {
  const targetChar = findEntityByIdOrRole(state, targetId || 'oposicao');
  if (!targetChar) return;

  const oldPresidentName = state.presidente?.nome || 'Anterior Presidente';
  const newName = targetChar.nome || targetChar.name || 'Novo Lider';

  // Atualiza os dados da presidência jogável
  if (state.presidente) {
    state.presidente.nome = newName;
    if (targetChar.partido || targetChar.partidoSigla) state.presidente.partido = targetChar.partido || targetChar.partidoSigla;
    if (targetChar.ideologia) state.presidente.ideologia = targetChar.ideologia;
    if (targetChar.foto) state.presidente.foto = targetChar.foto;
    if (targetChar.traits) state.presidente.traits = targetChar.traits;
    if (targetChar.characterId) state.presidente.characterId = targetChar.characterId;
  }

  if (!state.noticiasRecentes) state.noticiasRecentes = [];
  state.noticiasRecentes.unshift({
    manchete: `🎮 NOVA ERA POLÍTICA: ${newName} assume a Liderança Suprema do Governo, sucedendo ${oldPresidentName}!`,
    jornal: 'Diário Oficial da União',
    tipo: 'boa'
  });
}
