import { GameState, AnnualBudgetPlan, PoliticalParty, PoliticaSalarioMinimo } from '../types';
import { consumePresidentialAction } from './actionLogic';
import { calculateSocialClassesForSM } from './economySimulation';

/**
 * Initializes a new Annual Budget Plan (PLOA) proposal for the upcoming year of mandate.
 * Defaults are calibrated to real Brazilian Federal Budget parameters (LOA/CF88).
 */
export function initAnnualBudgetPlan(state: GameState, ano?: number): AnnualBudgetPlan {
  const currentAno = ano || state.ano || 1;
  const mesApresentacao = (currentAno - 1) * 12 + 1; // Months 1, 13, 25, 37

  const aliquotaImposto = state.aliquotaImposto || 33.0;
  const impostoConsumo = state.impostoConsumo !== undefined ? state.impostoConsumo : 15.0;
  const impostoIndustria = state.impostoIndustria !== undefined ? state.impostoIndustria : 10.0;
  const impostoRenda = state.impostoRenda !== undefined ? state.impostoRenda : 8.0;
  const impostoUnicoAtivo = !!state.impostoUnicoAtivo;
  const salarioMinimoProposto = state.economia.salarioMinimo || 1518;
  const politicaSalarioMinimo: PoliticaSalarioMinimo = state.economia.politicaSalarioMinimo || 'inflacao_pib';

  // Inherit previous promulgated budget allocations if available to preserve player progress
  const latestPromulgated = state.historicoOrcamentosAnuais?.find(p => p.status === 'promulgado');
  const basePlan = latestPromulgated || state.planoOrcamentarioAnual;

  const saudeBi = basePlan?.saudeBi !== undefined ? basePlan.saudeBi : 55.0;
  const educacaoBi = basePlan?.educacaoBi !== undefined ? basePlan.educacaoBi : 45.0;
  const segurancaBi = basePlan?.segurancaBi !== undefined ? basePlan.segurancaBi : 35.0;
  const infraestruturaBi = state.investimentoInfra || basePlan?.infraestruturaBi || 30.0;
  const subsidiosIncentivosBi = basePlan?.subsidiosIncentivosBi !== undefined ? basePlan.subsidiosIncentivosBi : 25.0;
  const emendasParlamentaresBi = state.congresso.emendasOrcamentoTotal || basePlan?.emendasParlamentaresBi || 42.0;
  const pctEmendasObrigatorias = basePlan?.pctEmendasObrigatorias !== undefined ? basePlan.pctEmendasObrigatorias : 70;
  const pctEmendasDiscricionarias = basePlan?.pctEmendasDiscricionarias !== undefined ? basePlan.pctEmendasDiscricionarias : 30;

  // Initialize individual ministry allocations in the LOA
  const orcamentoMinisterios: Record<string, number> = {};
  if (state.ministros) {
    state.ministros.forEach(m => {
      const key = m.pasta || m.id;
      if (key) {
        if (basePlan?.orcamentoMinisterios && basePlan.orcamentoMinisterios[key] !== undefined) {
          orcamentoMinisterios[key] = basePlan.orcamentoMinisterios[key];
        } else if (m.orcamentoMinisterioMi) {
          orcamentoMinisterios[key] = m.orcamentoMinisterioMi;
        } else {
          orcamentoMinisterios[key] = 5000;
        }
      }
    });
  }

  return {
    id: `ploa_ano_${currentAno}`,
    ano: currentAno,
    mesApresentacao,
    status: 'proposta_executivo',
    aliquotaImposto,
    impostoConsumo,
    impostoIndustria,
    impostoRenda,
    impostoUnicoAtivo,
    emendasParlamentaresBi,
    pctEmendasObrigatorias,
    pctEmendasDiscricionarias,
    saudeBi,
    educacaoBi,
    segurancaBi,
    infraestruturaBi,
    subsidiosIncentivosBi,
    salarioMinimoProposto,
    politicaSalarioMinimo,
    orcamentoMinisterios
  };
}

/**
 * Computes projected revenue, mandatory expenses and primary fiscal balance for a budget draft.
 */
export function calculateBudgetFinancials(
  plan: {
    aliquotaImposto: number;
    emendasParlamentaresBi: number;
    saudeBi: number;
    educacaoBi: number;
    segurancaBi: number;
    infraestruturaBi: number;
    subsidiosIncentivosBi: number;
    salarioMinimoProposto: number;
    orcamentoMinisterios?: Record<string, number>;
  },
  state: GameState
) {
  // Estimated Net Tax Revenue (base: Carga Tributária % applied on total annual production/GDP)
  const pibFactor = 1 + (state.economia.pibGrowth || 2.0) / 100;
  const baseProducao = state.economiaSegmentos?.reduce((acc, s) => acc + (s.producaoAnualBi || 0), 0) || 2450.0;
  const receitaTotalEstimadaBi = Number(((plan.aliquotaImposto / 100) * baseProducao * pibFactor).toFixed(1));

  // Mandatory Expenses (Pensions, Debt Service, Civil Service payroll: ~R$ 580 Bi base)
  // Minimum wage impact: each R$ above 1412 adds ~R$ 0.38 Bi/year
  const custoPrevidenciaSM = Math.max(0, plan.salarioMinimoProposto - 1412) * 0.38;
  const despesasObrigatoriasBi = 580.0 + custoPrevidenciaSM;

  // Discretionary Expenses proposed: Sum of Ministry Budgets + Parliamentary Amendments
  let totalMinisteriosBi = 0;
  if (plan.orcamentoMinisterios && Object.keys(plan.orcamentoMinisterios).length > 0) {
    totalMinisteriosBi = Object.values(plan.orcamentoMinisterios).reduce((acc, v) => acc + (v || 0), 0) / 1000;
  } else {
    totalMinisteriosBi =
      plan.saudeBi +
      plan.educacaoBi +
      plan.segurancaBi +
      plan.infraestruturaBi +
      plan.subsidiosIncentivosBi;
  }

  const despesasDiscricionariasBi = plan.emendasParlamentaresBi + totalMinisteriosBi;

  const despesaTotalFixadaBi = Number((despesasObrigatoriasBi + despesasDiscricionariasBi).toFixed(1));
  const resultadoPrimarioProjetadoBi = Number((receitaTotalEstimadaBi - despesaTotalFixadaBi).toFixed(1));

  return {
    receitaTotalEstimadaBi,
    despesasObrigatoriasBi: Number(despesasObrigatoriasBi.toFixed(1)),
    despesasDiscricionariasBi: Number(despesasDiscricionariasBi.toFixed(1)),
    totalMinisteriosBi: Number(totalMinisteriosBi.toFixed(1)),
    despesaTotalFixadaBi,
    resultadoPrimarioProjetadoBi,
    statusFiscal: resultadoPrimarioProjetadoBi >= 0 ? 'Superávit Primário' : 'Déficit Primário'
  };
}

/**
 * Submits the Executive Budget Proposal to Congress (CMO - Comissão Mista de Orçamento).
 * Simulates the Congressional Substitutive report and Plenary Voting.
 */
export function submitBudgetToCongress(
  prevState: GameState,
  proposal: {
    aliquotaImposto: number;
    impostoConsumo: number;
    impostoIndustria: number;
    impostoRenda: number;
    impostoUnicoAtivo: boolean;
    emendasParlamentaresBi: number;
    pctEmendasObrigatorias?: number;
    pctEmendasDiscricionarias?: number;
    saudeBi: number;
    educacaoBi: number;
    segurancaBi: number;
    infraestruturaBi: number;
    subsidiosIncentivosBi: number;
    salarioMinimoProposto: number;
    politicaSalarioMinimo: PoliticaSalarioMinimo;
    orcamentoMinisterios?: Record<string, number>;
  }
): { state: GameState; plan: AnnualBudgetPlan; message: string } {
  const next = JSON.parse(JSON.stringify(prevState)) as GameState;
  const currentAno = next.ano || 1;

  // Relator selection from the major Centrao / Opposition force
  const centraoParties = next.partidos.filter(p => p.posicaoAtual === 'centrao' || p.posicaoAtual === 'oposicao');
  const biggestCentrao = centraoParties.sort((a, b) => b.deputados - a.deputados)[0] || next.partidos[0];

  const relatorNome = biggestCentrao ? biggestCentrao.liderBancada : 'Arthur Lira (PP-AL)';
  const relatorPartido = biggestCentrao ? biggestCentrao.sigla : 'PP';

  // Degree of congressional amendment appetite based on governability & chamber relations
  const governabilidade = next.congresso.governabilidade || 45;
  const relacaoCamara = next.congresso.relacaoPresidenteCamara || 50;

  // If governability is weak, Congress aggressively increases amendments and trims public investments
  let emendasAdicionaisBi = 0;
  let saudeAjusteBi = 0;
  let educacaoAjusteBi = 0;
  let infraAjusteBi = 0;
  let segurancaAjusteBi = 0;
  let subsidiosAjusteBi = 0;
  let impostoAjustePct = 0;
  let parecerRelator = '';

  if (governabilidade < 45 || relacaoCamara < 40) {
    // Aggressive Congress amendment push
    emendasAdicionaisBi = 18.0;
    infraAjusteBi = -8.0;
    saudeAjusteBi = -3.0;
    subsidiosAjusteBi = 4.0; // Agro / Business pressure
    impostoAjustePct = proposal.aliquotaImposto > 33 ? -1.5 : 0;
    parecerRelator = `O Relator-Geral (${relatorPartido}) acolheu forte pressão dos líderes partidários e ampliou as Emendas de Comissão e Bancada (+R$ 18 Bi), remanejando verbas de Infraestrutura e custeio federal.`;
  } else if (governabilidade < 65) {
    // Moderate Centrao adjustment
    emendasAdicionaisBi = 9.0;
    infraAjusteBi = -4.0;
    subsidiosAjusteBi = 2.0;
    parecerRelator = `Parecer da CMO aprovado com ajuste equilibrado: acréscimo de +R$ 9 Bi em emendas impositivas para garantir apoio de bancadas estaduais.`;
  } else {
    // Strong Presidential Coalition
    emendasAdicionaisBi = 4.0;
    infraAjusteBi = 0;
    parecerRelator = `Base aliada sólida na CMO: o relatório preservou quase integralmente as metas e investimentos propostos pelo Palácio do Planalto (+R$ 4 Bi em emendas negociadas).`;
  }

  // Congressional Floor Voting Simulation (Sessão Conjunta)
  // Budget passes in Congress with modifications
  const baseDeputados = next.congresso.deputadosBase || 210;
  const centraoDeputados = next.congresso.deputadosCentrao || 195;
  const oposicaoDeputados = next.congresso.deputadosOposicao || 108;

  const simDeputados = Math.min(513, Math.max(260, baseDeputados + Math.round(centraoDeputados * 0.85)));
  const naoDeputados = 513 - simDeputados;

  const simSenadores = Math.min(81, Math.max(45, Math.round(next.congresso.senadoresBase + 25)));
  const naoSenadores = 81 - simSenadores;

  const plan: AnnualBudgetPlan = {
    id: `ploa_ano_${currentAno}`,
    ano: currentAno,
    mesApresentacao: (currentAno - 1) * 12 + 1,
    status: 'aguardando_sancao',
    aliquotaImposto: proposal.aliquotaImposto,
    impostoConsumo: proposal.impostoConsumo,
    impostoIndustria: proposal.impostoIndustria,
    impostoRenda: proposal.impostoRenda,
    impostoUnicoAtivo: proposal.impostoUnicoAtivo,
    emendasParlamentaresBi: proposal.emendasParlamentaresBi,
    pctEmendasObrigatorias: proposal.pctEmendasObrigatorias !== undefined ? proposal.pctEmendasObrigatorias : 70,
    pctEmendasDiscricionarias: proposal.pctEmendasDiscricionarias !== undefined ? proposal.pctEmendasDiscricionarias : 30,
    saudeBi: proposal.saudeBi,
    educacaoBi: proposal.educacaoBi,
    segurancaBi: proposal.segurancaBi,
    infraestruturaBi: proposal.infraestruturaBi,
    subsidiosIncentivosBi: proposal.subsidiosIncentivosBi,
    salarioMinimoProposto: proposal.salarioMinimoProposto,
    politicaSalarioMinimo: proposal.politicaSalarioMinimo,
    orcamentoMinisterios: proposal.orcamentoMinisterios,
    modificacoesCongresso: {
      relatorGeralNome: relatorNome,
      relatorGeralPartido: relatorPartido,
      emendasAdicionaisBi,
      saudeAjusteBi,
      educacaoAjusteBi,
      segurancaAjusteBi,
      infraAjusteBi,
      subsidiosAjusteBi,
      impostoAjustePct,
      parecerRelator,
      pressaoCentrao: Math.round(emendasAdicionaisBi * 5)
    },
    votacaoCongresso: {
      simDeputados,
      naoDeputados,
      simSenadores,
      naoSenadores,
      aprovado: true,
      dataVotacao: `Sessão Conjunta do Congresso Nacional - Ano ${currentAno}`
    }
  };

  next.planoOrcamentarioAnual = plan;
  const msg = `🏛️ PLOA aprovado no Congresso Nacional (${simDeputados}x${naoDeputados} na Câmara, ${simSenadores}x${naoSenadores} no Senado). Autógrafo encaminhado para Sanção ou Veto Presidencial!`;

  return { state: next, plan, message: msg };
}

/**
 * Executes Presidential Sanction (Sanção Integral) of the Congressional Budget autógrafo.
 */
export function sancionarOrcamentoIntegral(prevState: GameState): { state: GameState; message: string } {
  const next = JSON.parse(JSON.stringify(prevState)) as GameState;
  const plan = next.planoOrcamentarioAnual;
  if (!plan) return { state: prevState, message: 'Nenhum plano orçamentário em tramitação.' };

  const mods = plan.modificacoesCongresso;
  const emendasTotaisBi = plan.emendasParlamentaresBi + (mods?.emendasAdicionaisBi || 0);
  const saudeBi = Math.max(10, plan.saudeBi + (mods?.saudeAjusteBi || 0));
  const educacaoBi = Math.max(10, plan.educacaoBi + (mods?.educacaoAjusteBi || 0));
  const segurancaBi = Math.max(10, plan.segurancaBi + (mods?.segurancaAjusteBi || 0));
  const infraestruturaBi = Math.max(5, plan.infraestruturaBi + (mods?.infraAjusteBi || 0));
  const subsidiosBi = Math.max(5, plan.subsidiosIncentivosBi + (mods?.subsidiosAjusteBi || 0));
  const aliquotaImposto = Math.max(20, Math.min(45, plan.aliquotaImposto + (mods?.impostoAjustePct || 0)));
  const salarioMinimoFinal = plan.salarioMinimoProposto;

  let impostoConsumo = plan.impostoConsumo;
  let impostoIndustria = plan.impostoIndustria;
  let impostoRenda = plan.impostoRenda;
  const impostoUnicoAtivo = plan.impostoUnicoAtivo;

  if (!impostoUnicoAtivo) {
    const sumTaxes = impostoConsumo + impostoIndustria + impostoRenda;
    if (sumTaxes > 0 && Math.abs(sumTaxes - aliquotaImposto) > 0.01) {
      const scale = aliquotaImposto / sumTaxes;
      impostoConsumo = Number((impostoConsumo * scale).toFixed(1));
      impostoIndustria = Number((impostoIndustria * scale).toFixed(1));
      impostoRenda = Number((impostoRenda * scale).toFixed(1));
    }
  }

  const financials = calculateBudgetFinancials(
    {
      aliquotaImposto,
      emendasParlamentaresBi: emendasTotaisBi,
      saudeBi,
      educacaoBi,
      segurancaBi,
      infraestruturaBi,
      subsidiosIncentivosBi: subsidiosBi,
      salarioMinimoProposto: salarioMinimoFinal
    },
    next
  );

  // Bargain Cost Multiplier: If emendas > 45 Bi, Congress is flush with cash, making vote deals more expensive
  const multiplicadorCusto = Number((1.0 + Math.max(0, emendasTotaisBi - 40) * 0.025).toFixed(2));
  next.custoBarganhaMultiplicador = multiplicadorCusto;

  // Promulgate into live state variables
  next.aliquotaImposto = aliquotaImposto;
  next.impostoConsumo = impostoConsumo;
  next.impostoIndustria = impostoIndustria;
  next.impostoRenda = impostoRenda;
  next.impostoUnicoAtivo = impostoUnicoAtivo;
  next.investimentoInfra = infraestruturaBi;
  next.congresso.emendasOrcamentoTotal = emendasTotaisBi;
  next.economia.salarioMinimo = salarioMinimoFinal;
  next.economia.politicaSalarioMinimo = plan.politicaSalarioMinimo;
  next.economia.classesSociais = calculateSocialClassesForSM(salarioMinimoFinal, next.economia.classesSociais);

  // Update Ministries budgets (Dotação Orçamentária por Ministério fixada na LOA)
  if (next.ministros) {
    next.ministros.forEach(m => {
      const key = m.pasta || m.id;
      if (plan.orcamentoMinisterios && plan.orcamentoMinisterios[key] !== undefined) {
        m.orcamentoMinisterioMi = plan.orcamentoMinisterios[key];
      } else {
        const pastaLower = (m.pasta || '').toLowerCase();
        if (pastaLower.includes('saúde')) m.orcamentoMinisterioMi = Math.round((saudeBi * 1000) / 4);
        else if (pastaLower.includes('educação')) m.orcamentoMinisterioMi = Math.round((educacaoBi * 1000) / 4);
        else if (pastaLower.includes('justiça') || pastaLower.includes('segurança') || pastaLower.includes('defesa')) m.orcamentoMinisterioMi = Math.round((segurancaBi * 1000) / 3);
        else if (pastaLower.includes('infraestrutura') || pastaLower.includes('cidades') || pastaLower.includes('transportes')) m.orcamentoMinisterioMi = Math.round((infraestruturaBi * 1000) / 3);
      }
    });
  }

  // Distribute Annual Party Bench Budgets
  distributePartyBudgets(next, emendasTotaisBi);

  // Mark plan as promulgated
  plan.status = 'promulgado';
  plan.orcamentoFinal = {
    aliquotaImposto,
    impostoConsumo,
    impostoIndustria,
    impostoRenda,
    impostoUnicoAtivo,
    emendasTotaisBi,
    saudeBi,
    educacaoBi,
    segurancaBi,
    infraestruturaBi,
    subsidiosBi,
    salarioMinimoFinal,
    receitaTotalBi: financials.receitaTotalEstimadaBi,
    despesaTotalBi: financials.despesaTotalFixadaBi,
    superavitDeficitProjetadoBi: financials.resultadoPrimarioProjetadoBi,
    fundoDistribuidoPartidosBi: Number((emendasTotaisBi * 0.65).toFixed(1)),
    custoGovernoPorVotoMultiplicador: multiplicadorCusto
  };

  if (!next.historicoOrcamentosAnuais) next.historicoOrcamentosAnuais = [];
  next.historicoOrcamentosAnuais.push(JSON.parse(JSON.stringify(plan)));

  // Congress and Centrao pleased by sanction
  next.congresso.relacaoPresidenteCamara = Math.min(100, next.congresso.relacaoPresidenteCamara + 6);
  next.popularidade.grupos.mercado = Math.min(100, Math.max(0, next.popularidade.grupos.mercado + (financials.resultadoPrimarioProjetadoBi >= 0 ? 5 : -4)));

  // Verificação de Ciúme Orçamentário com a LOA promulgada
  const ciumePartidosList: string[] = [];
  (next.partidos || []).forEach(party => {
    const partyMins = (next.ministros || []).filter(m => {
      if (!m.nome || m.nome === 'A Definir') return false;
      if (m.partidoId && m.partidoId === party.id) return true;
      if (m.partidoSigla && m.partidoSigla.toLowerCase() === party.sigla.toLowerCase()) return true;
      const dep = next.deputados?.find(d => d.nome === m.nome);
      return dep && dep.partidoId === party.id;
    });

    if (partyMins.length > 0) {
      const totBudget = partyMins.reduce((s, m) => s + (m.orcamentoMinisterioMi || 0), 0);
      if (totBudget < 3000) {
        party.lealdade = Math.max(5, party.lealdade - 18);
        ciumePartidosList.push(`${party.sigla} (R$ ${totBudget.toLocaleString('pt-BR')} Mi)`);
      }
    }
  });

  if (ciumePartidosList.length > 0) {
    if (!next.noticiasRecentes) next.noticiasRecentes = [];
    next.noticiasRecentes.unshift({
      manchete: `⚡ CIÚME ORÇAMENTÁRIO: Lideranças dos partidos ${ciumePartidosList.join(', ')} protestaram contra os orçamentos irrisórios de suas pastas na LOA promulgada. As bancadas reduziram o apoio ao governo por encarar como 'pastas de fachada'!`,
      jornal: 'Folha de S.Paulo - Política',
      tipo: 'ruim'
    });
  }

  const msg = `📜 LEI ORÇAMENTÁRIA ANUAL (LOA - Ano ${plan.ano}) Sancionada e Promulgada! Os partidos receberam seus fundos partidários e emendas de bancada.${
    ciumePartidosList.length > 0
      ? ` ⚠️ Atenção: Os partidos (${ciumePartidosList.map(s => s.split(' ')[0]).join(', ')}) consideraram suas pastas de fachada por causa do orçamento insignificante (< R$ 3,0 Bi) e reduziram o apoio!`
      : ''
  }`;
  return { state: next, message: msg };
}

/**
 * Executes Presidential Veto on the Congressional Budget modifications,
 * triggering a Joint Session of Congress for Veto Appreciation.
 */
export function vetarOrcamentoParcialOuTotal(
  prevState: GameState,
  vetos: {
    vetouAumentoEmendas: boolean;
    vetouCortesSociais: boolean;
    vetouSubsidios: boolean;
    vetouTotalmente: boolean;
    motivoVeto?: string;
  }
): { state: GameState; plan: AnnualBudgetPlan; message: string } {
  const next = JSON.parse(JSON.stringify(prevState)) as GameState;
  const plan = next.planoOrcamentarioAnual;
  if (!plan) return { state: prevState, plan: {} as any, message: 'Nenhum plano orçamentário em tramitação.' };

  plan.vetosPresidenciais = vetos;
  const mods = plan.modificacoesCongresso;

  // Session of Congress for Veto Override: Requires Absolute Majority (257 Deputados + 41 Senadores)
  // Strong Base Loyalty helps sustain Presidential Vetos
  const baseDeputados = next.congresso.deputadosBase || 210;
  const oposicaoDeputados = next.congresso.deputadosOposicao || 108;
  const centraoDeputados = next.congresso.deputadosCentrao || 195;

  // Centrao gets angry if their amendments were vetoed
  let incentivoDerrubada = 0;
  if (vetos.vetouAumentoEmendas) incentivoDerrubada += 45;
  if (vetos.vetouSubsidios) incentivoDerrubada += 20;
  if (vetos.vetouTotalmente) incentivoDerrubada += 60;

  const votosDerrubadaDeputados = Math.min(513, Math.round(oposicaoDeputados + (centraoDeputados * (incentivoDerrubada / 100))));
  const votosManutencaoDeputados = 513 - votosDerrubadaDeputados;

  const votosDerrubadaSenadores = Math.min(81, Math.round(next.congresso.senadoresOposicao + 18 * (incentivoDerrubada / 100)));
  const votosManutencaoSenadores = 81 - votosDerrubadaSenadores;

  // Check if Congress achieved Absolute Majority in BOTH houses to override
  const vetoDerrubado = votosDerrubadaDeputados >= 257 && votosDerrubadaSenadores >= 41;

  let relatoSessao = '';
  if (vetoDerrubado) {
    relatoSessao = `O Congresso Nacional formou maioria absoluta (${votosDerrubadaDeputados} Deputados e ${votosDerrubadaSenadores} Senadores) e DERRUBOU os vetos presidenciais, restaurando os repasses de emendas.`;
    next.congresso.relacaoPresidenteCamara = Math.max(0, next.congresso.relacaoPresidenteCamara - 12);
  } else {
    relatoSessao = `O Palácio do Planalto articulou sua base aliada e MANTEVE os vetos presidenciais (${votosManutencaoDeputados} Deputados favoráveis ao governo). As emendas infladas foram canceladas.`;
    next.popularidade.grupos.mercado = Math.min(100, next.popularidade.grupos.mercado + 8);
  }

  plan.apreciacaoVetos = {
    vetosMantidos: !vetoDerrubado,
    votosDerrubadaDeputados,
    votosManutencaoDeputados,
    votosDerrubadaSenadores,
    votosManutencaoSenadores,
    relatoSessao
  };

  // Determine final figures based on veto outcome
  let emendasTotaisBi = plan.emendasParlamentaresBi;
  let saudeBi = plan.saudeBi;
  let educacaoBi = plan.educacaoBi;
  let segurancaBi = plan.segurancaBi;
  let infraestruturaBi = plan.infraestruturaBi;
  let subsidiosBi = plan.subsidiosIncentivosBi;
  let aliquotaImposto = plan.aliquotaImposto;
  const salarioMinimoFinal = plan.salarioMinimoProposto;

  if (vetoDerrubado) {
    // Congressional modifications take effect
    emendasTotaisBi += mods?.emendasAdicionaisBi || 0;
    saudeBi += mods?.saudeAjusteBi || 0;
    educacaoBi += mods?.educacaoAjusteBi || 0;
    segurancaBi += mods?.segurancaAjusteBi || 0;
    infraestruturaBi += mods?.infraAjusteBi || 0;
    subsidiosBi += mods?.subsidiosAjusteBi || 0;
    aliquotaImposto += mods?.impostoAjustePct || 0;
  } else {
    // Presidential vetoes held: retain executive proposal figures for vetoed items
    if (!vetos.vetouAumentoEmendas) emendasTotaisBi += mods?.emendasAdicionaisBi || 0;
    if (!vetos.vetouCortesSociais) {
      saudeBi += mods?.saudeAjusteBi || 0;
      educacaoBi += mods?.educacaoAjusteBi || 0;
    }
  }

  let impostoConsumo = plan.impostoConsumo;
  let impostoIndustria = plan.impostoIndustria;
  let impostoRenda = plan.impostoRenda;
  const impostoUnicoAtivo = plan.impostoUnicoAtivo;

  if (!impostoUnicoAtivo) {
    const sumTaxes = impostoConsumo + impostoIndustria + impostoRenda;
    if (sumTaxes > 0 && Math.abs(sumTaxes - aliquotaImposto) > 0.01) {
      const scale = aliquotaImposto / sumTaxes;
      impostoConsumo = Number((impostoConsumo * scale).toFixed(1));
      impostoIndustria = Number((impostoIndustria * scale).toFixed(1));
      impostoRenda = Number((impostoRenda * scale).toFixed(1));
    }
  }

  const financials = calculateBudgetFinancials(
    {
      aliquotaImposto,
      emendasParlamentaresBi: emendasTotaisBi,
      saudeBi,
      educacaoBi,
      segurancaBi,
      infraestruturaBi,
      subsidiosIncentivosBi: subsidiosBi,
      salarioMinimoProposto: salarioMinimoFinal
    },
    next
  );

  const multiplicadorCusto = Number((1.0 + Math.max(0, emendasTotaisBi - 40) * 0.025).toFixed(2));
  next.custoBarganhaMultiplicador = multiplicadorCusto;

  // Promulgate into live state variables
  next.aliquotaImposto = aliquotaImposto;
  next.impostoConsumo = impostoConsumo;
  next.impostoIndustria = impostoIndustria;
  next.impostoRenda = impostoRenda;
  next.impostoUnicoAtivo = impostoUnicoAtivo;
  next.investimentoInfra = infraestruturaBi;
  next.congresso.emendasOrcamentoTotal = emendasTotaisBi;
  next.economia.salarioMinimo = salarioMinimoFinal;
  next.economia.politicaSalarioMinimo = plan.politicaSalarioMinimo;
  next.economia.classesSociais = calculateSocialClassesForSM(salarioMinimoFinal, next.economia.classesSociais);

  // Distribute Annual Party Bench Budgets
  distributePartyBudgets(next, emendasTotaisBi);

  plan.status = 'promulgado';
  plan.orcamentoFinal = {
    aliquotaImposto,
    impostoConsumo,
    impostoIndustria,
    impostoRenda,
    impostoUnicoAtivo,
    emendasTotaisBi,
    saudeBi,
    educacaoBi,
    segurancaBi,
    infraestruturaBi,
    subsidiosBi,
    salarioMinimoFinal,
    receitaTotalBi: financials.receitaTotalEstimadaBi,
    despesaTotalBi: financials.despesaTotalFixadaBi,
    superavitDeficitProjetadoBi: financials.resultadoPrimarioProjetadoBi,
    fundoDistribuidoPartidosBi: Number((emendasTotaisBi * 0.65).toFixed(1)),
    custoGovernoPorVotoMultiplicador: multiplicadorCusto
  };

  if (!next.historicoOrcamentosAnuais) next.historicoOrcamentosAnuais = [];
  next.historicoOrcamentosAnuais.push(JSON.parse(JSON.stringify(plan)));

  const msg = vetoDerrubado
    ? `⚠️ Veto Presidencial Derrubado pelo Congresso. LOA promulgada com o texto do Legislativo.`
    : `✅ Veto Presidencial Mantido pelo Congresso! LOA promulgada com as proteções orçamentárias do Planalto.`;

  return { state: next, plan, message: msg };
}

/**
 * Distributes party funds and bench budgets (Fundo Partidário + Emendas) to political parties
 * based on proportional seat count and political leverage.
 */
export function distributePartyBudgets(state: GameState, totalEmendasBi: number) {
  const parties = state.partidos || [];
  const totalDeputados = parties.reduce((acc, p) => acc + p.deputados, 0) || 513;

  // Base party fund allocation: totalEmendas converted to party pool (e.g., R$ 40 Bi emendas -> R$ 1.800 Mi pool)
  const poolMilhoes = Math.round(totalEmendasBi * 45); // R$ 1.800 Milhões

  parties.forEach(p => {
    const seatShare = p.deputados / totalDeputados;
    // Base parties get full allocation; opposition and centrao get their constitutional share
    const partyShareMilhoes = Math.round(poolMilhoes * seatShare);
    p.orcamentoPartidario = Math.max(30, partyShareMilhoes);
    p.orcamentoPartidarioMax = p.orcamentoPartidario;
  });
}

/**
 * Allows a political party or the Government to spend Party Budget funds to mobilize benches or change votes on a law.
 */
export function spendPartyBudgetOnLaw(
  state: GameState,
  partyId: string,
  lawId: string,
  amountMillions: number
): { state: GameState; success: boolean; message: string } {
  const next = JSON.parse(JSON.stringify(state)) as GameState;
  const party = next.partidos.find(p => p.id === partyId);
  const law = next.leis.find(l => l.id === lawId);

  if (!party || !law) {
    return { state, success: false, message: 'Partido ou Projeto de Lei não encontrado.' };
  }

  if ((party.orcamentoPartidario || 0) < amountMillions) {
    return { state, success: false, message: `Saldo insuficiente no caixa da bancada do ${party.sigla}.` };
  }

  party.orcamentoPartidario = (party.orcamentoPartidario || 0) - amountMillions;
  law.orcamentoInjetadoPartidario = (law.orcamentoInjetadoPartidario || 0) + amountMillions;

  const msg = `💰 ${party.sigla} injetou R$ ${amountMillions} Milhões para mobilização da bancada na votação de "${law.titulo}".`;
  return { state: next, success: true, message: msg };
}
