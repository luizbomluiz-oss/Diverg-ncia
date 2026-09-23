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
