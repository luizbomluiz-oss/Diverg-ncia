import { GameState, Country } from '../types';

/**
 * Firmar Acordo Comercial com um país
 */
export function signTradeAgreement(state: GameState, countryId: string): { success: boolean; state: GameState; message: string } {
  if ((state.acoesRestantes || 0) < 1) {
    return { success: false, state, message: 'Você não possui ações restantes neste turno!' };
  }
  if (state.economia.orcamentoLivre < 1.5) {
    return { success: false, state, message: 'Orçamento livre insuficiente! (Requer R$ 1.5 Bi)' };
  }

  const next = { ...state };
  next.countries = { ...next.countries };
  const target = { ...next.countries[countryId] };

  if (!target) {
    return { success: false, state, message: 'País não encontrado.' };
  }

  // Deduct resources
  next.acoesRestantes = (next.acoesRestantes || 1) - 1;
  next.economia.orcamentoLivre = Number((next.economia.orcamentoLivre - 1.5).toFixed(2));

  // Apply target country improvements
  target.relacaoDiplomatica = Math.min(100, target.relacaoDiplomatica + 15);
  target.balancaComercial = Number((target.balancaComercial + 1.2).toFixed(1));
  next.countries[countryId] = target;

  // Apply macro benefits
  next.economia.pibGrowth = Number((next.economia.pibGrowth + 0.15).toFixed(2));
  
  // Backlash from geopolitical rivals (EUA vs China/Russia)
  let backlashMsg = '';
  if (countryId === 'eua') {
    if (next.countries['russia']) {
      next.countries['russia'] = {
        ...next.countries['russia'],
        relacaoDiplomatica: Math.max(-100, next.countries['russia'].relacaoDiplomatica - 15)
      };
      backlashMsg += ' A Rússia reagiu negativamente ao alinhamento com Washington (-15 relação).';
    }
  } else if (countryId === 'china') {
    if (next.countries['eua']) {
      next.countries['eua'] = {
        ...next.countries['eua'],
        relacaoDiplomatica: Math.max(-100, next.countries['eua'].relacaoDiplomatica - 10)
      };
      backlashMsg += ' Os EUA manifestaram desconforto com a aproximação comercial de Pequim (-10 relação).';
    }
  } else if (countryId === 'russia') {
    if (next.countries['eua']) {
      next.countries['eua'] = {
        ...next.countries['eua'],
        relacaoDiplomatica: Math.max(-100, next.countries['eua'].relacaoDiplomatica - 20)
      };
      backlashMsg += ' Descontentamento imediato na Casa Branca pelo acordo com Moscou (-20 relação).';
    }
  }

  const successMsg = `Acordo comercial selado com ${target.nome}! Superávit comercial com o país expandido em +R$ 1.2 Bi e impulso de +0.15% no crescimento do PIB.${backlashMsg}`;
  
  // Add history log
  if (!next.historyLog) next.historyLog = [];
  next.historyLog.push(`[Geopolítica] Acordo comercial assinado com ${target.nome}.`);

  return { success: true, state: next, message: successMsg };
}

/**
 * Aplicar Retaliação Tarifária / Tarifaço
 */
export function applyTariffRetaliation(state: GameState, countryId: string): { success: boolean; state: GameState; message: string } {
  if ((state.acoesRestantes || 0) < 1) {
    return { success: false, state, message: 'Você não possui ações restantes neste turno!' };
  }

  const next = { ...state };
  next.countries = { ...next.countries };
  const target = { ...next.countries[countryId] };

  if (!target) {
    return { success: false, state, message: 'País não encontrado.' };
  }

  // Deduct action point
  next.acoesRestantes = (next.acoesRestantes || 1) - 1;

  // Reduce relations and trigger balance reduction due to retaliations
  target.relacaoDiplomatica = Math.max(-100, target.relacaoDiplomatica - 20);
  target.balancaComercial = Number((target.balancaComercial - 2.0).toFixed(1));
  next.countries[countryId] = target;

  // Local industry protection benefit
  next.economia.unemployment = Math.max(3.0, Number((next.economia.unemployment - 0.1).toFixed(2))); // lower unemployment
  next.economia.confiancaEmpresarial = Math.min(100, next.economia.confiancaEmpresarial + 5);

  const successMsg = `Tarifas de proteção aplicadas contra importações de ${target.nome}. Confiança empresarial subiu (+5) e o desemprego recuou ligeiramente, mas a nação retaliou exportações brasileiras de commodities, reduzindo nossa balança comercial com ela em -R$ 2.0 Bi.`;

  if (!next.historyLog) next.historyLog = [];
  next.historyLog.push(`[Geopolítica] Tarifaço aplicado contra ${target.nome}.`);

  return { success: true, state: next, message: successMsg };
}

/**
 * Mediação de Crises / Voo Diplomático
 */
export function mediateGeopoliticalCrisis(state: GameState): { success: boolean; state: GameState; message: string } {
  if ((state.acoesRestantes || 0) < 1) {
    return { success: false, state, message: 'Você não possui ações restantes neste turno!' };
  }
  if (state.economia.orcamentoLivre < 1.0) {
    return { success: false, state, message: 'Orçamento livre insuficiente! (Requer R$ 1.0 Bi para cobrir despesas de missão e ajuda internacional)' };
  }

  const next = { ...state };
  next.countries = { ...next.countries };

  // Deduct resources
  next.acoesRestantes = (next.acoesRestantes || 1) - 1;
  next.economia.orcamentoLivre = Number((next.economia.orcamentoLivre - 1.0).toFixed(2));

  // Improve relation with all countries
  Object.keys(next.countries).forEach(id => {
    const c = { ...next.countries![id] };
    c.relacaoDiplomatica = Math.min(100, c.relacaoDiplomatica + 8);
    next.countries![id] = c;
  });

  // Reputation bonus
  next.popularidade.geral = Math.min(100, next.popularidade.geral + 3);
  if (next.popularidade.rejeicao > 3) {
    next.popularidade.rejeicao -= 1;
  }

  const successMsg = 'Sucesso na mediação da cúpula de paz! A diplomacia ativa brasileira colheu elogios da comunidade internacional, melhorando em +8 a relação com todos os parceiros e conferindo +3% de popularidade geral ao governo.';

  if (!next.historyLog) next.historyLog = [];
  next.historyLog.push('[Geopolítica] Missão de mediação e voo diplomático internacional executada.');

  return { success: true, state: next, message: successMsg };
}
