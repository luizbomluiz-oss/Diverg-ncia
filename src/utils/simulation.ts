import { GameState, SocialPost, MonthlyDecision, PoliticalParty, LawProject, ConstrucaoEmAndamento } from '../types';
import { POOL_DECISIONS } from '../data/events';
import { evaluateAndTriggerMonthlyEvents } from './eventEngine';
import { INITIAL_PARTIES } from '../data/parties';
import { calculateLawVoteEstimate, calculateVetoOverrideEstimate, advanceLegislativeMonth } from './legislative';
import { processMonthlySTFJudgements, checkSTFRetirements, checkAndTriggerPartyJudicialization } from './stfLogic';
import { consumePresidentialAction, rollActions } from './actionLogic';
import { simulateMonthlyEconomySegments } from './economySimulation';
import { initAnnualBudgetPlan } from './annualBudgetLogic';
import { MINISTER_PROJECTS } from '../data/ministers';
import { getMinisterEffect } from './ministerEffects';
import { getPoliticianEffectiveStats, getAttributeModifier } from './politicianEvaluator';
import { simularDesviosMensais, processarInqueritosMensais, redefinirLiderancasPartidariasAnual } from './desvioCorrupcaoLogic';
import { evaluatePromise } from './promisesLogic';
import { processMonthlyBuildQueue, isMunicipioSlotAvailable, getOccupiedSlotsCountInMicrorregiao, getMicrorregiaoCapacity, queueIndustryConstruction, isSameMuni } from './industrySlotLogic';
import { simulateMonthlyFederativeCashflow, getMunicipalityCashBi } from './federativeFiscalLogic';
import { ensureActiveCongressionalLeadership } from './congress';
import { resolveNumericCharacterId } from './politicianGenerator';
import {
  processMonthlyPoliticalWealthCycle,
  distributeCommissionsByWealthRank,
  syncPartyPresidenciesByWealth,
  syncCongressPresidenciesByWealth
} from './politicalWealthLogic';
import { BRAZIL_MICROREGIONS_BY_UF, BRAZIL_STATES_LOCATIONS } from '../data/brazilLocationsData';
import {
  INDUSTRY_CATALOG,
  INDUSTRY_CATALOG_MAP,
  calculateFactoryCostByLevel,
  MAX_FACTORY_LEVEL,
  calculateFactoryProductionByLevel
} from '../data/industryCatalog';
import { 
  evaluateArticulationCongress, 
  evaluatePragmatismBargain, 
  evaluateLeadershipPartyFidelity,
  calculateAdjustedCPIIncrease,
  calculateAdjustedImpeachmentRisk 
} from './congressEvaluator';
import { 
  evaluateVisionEconomyAndPAC, 
  evaluatePragmatismCrises, 
  evaluateLeadershipCabinet,
  applyScandalPopularityLoss,
  applyMinisterialLeadershipBonus,
  processAnnualPoliticianHealthAging
} from './gameEngine';
import { 
  evaluateIntegrityCampaign, 
  evaluateCharismaCampaign,
  calculateCenterOrganicCeiling 
} from './campaignEvaluator';
import { processarViradaMesPrefeitos } from './macrorregiaoLogic';
import { processarCicloGovernancaEstadual } from './governorLogic';

export const MONTH_NAMES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

export function getMonthYearLabel(mesTotal: number): string {
  const ano = Math.floor((mesTotal - 1) / 12) + 1;
  const mesIndex = (mesTotal - 1) % 12;
  const mandato = mesTotal > 48 ? 2 : 1;
  const mesMandato = ((mesTotal - 1) % 48) + 1;
  return `${MONTH_NAMES[mesIndex]} de Ano ${ano} (Mês ${mesMandato}/48 - ${mandato}º Mandato)`;
}

export function advanceMonthSimulation(prevState: GameState): GameState {
  const next = JSON.parse(JSON.stringify(prevState)) as GameState;
  next.mes += 1;
  const oldAno = next.ano;
  next.ano = Math.floor((next.mes - 1) / 12) + 1;

  // Sanidade estrutural de popularidade
  if (!next.popularidade || typeof next.popularidade !== 'object') {
    next.popularidade = {
      geral: 50,
      rejeicao: 35,
      regioes: { norte: 50, nordeste: 55, centro_oeste: 48, sudeste: 52, sul: 47 },
      classes: { classe_ab: 45, classe_c: 50, classe_de: 55 },
      grupos: { mercado: 50, evangelicos: 48, agro: 45, sindicatos: 55, servidores: 52, militares_seguranca: 48, operarios: 52, advogados: 50, empresarios: 50, professores: 52 },
      historico: []
    };
  }
  if (!next.popularidade.classes || typeof next.popularidade.classes !== 'object') {
    next.popularidade.classes = { classe_ab: 45, classe_c: 50, classe_de: 55 };
  }
  if (next.popularidade.classes.classe_ab === undefined || next.popularidade.classes.classe_ab === null) next.popularidade.classes.classe_ab = 45;
  if (next.popularidade.classes.classe_c === undefined || next.popularidade.classes.classe_c === null) next.popularidade.classes.classe_c = 50;
  if (next.popularidade.classes.classe_de === undefined || next.popularidade.classes.classe_de === null) next.popularidade.classes.classe_de = 55;

  if (!next.popularidade.grupos || typeof next.popularidade.grupos !== 'object') {
    next.popularidade.grupos = { mercado: 50, evangelicos: 48, agro: 45, sindicatos: 55, servidores: 52, militares_seguranca: 48, operarios: 52, advogados: 50, empresarios: 50, professores: 52 };
  }
  if (!next.popularidade.regioes || typeof next.popularidade.regioes !== 'object') {
    next.popularidade.regioes = { norte: 50, nordeste: 55, centro_oeste: 48, sudeste: 52, sul: 47 };
  }
  if (!Array.isArray(next.popularidade.historico)) {
    next.popularidade.historico = [];
  }

  // Assegura que lideranças da Câmara e Senado estão ativas e não cassadas
  ensureActiveCongressionalLeadership(next);

  // Check if a new fiscal/legislative year has started (Months 13, 25, 37)
  if (next.ano > oldAno || !next.planoOrcamentarioAnual) {
    if (next.planoOrcamentarioAnual) {
      if (!next.historicoOrcamentosAnuais) next.historicoOrcamentosAnuais = [];
      next.historicoOrcamentosAnuais.push(next.planoOrcamentarioAnual);
    }
    next.planoOrcamentarioAnual = initAnnualBudgetPlan(next, next.ano);

    // Processamento Anual de Envelhecimento Biológico e Saúde de todas as figuras públicas (sem flutuações mensais)
    processAnnualPoliticianHealthAging(next);

    // Redefinição anual das lideranças partidárias no Congresso baseada em patrimônio/caixa
    const liderancasResult = redefinirLiderancasPartidariasAnual(next);
    Object.assign(next, liderancasResult.updatedState);

    if (!next.noticiasRecentes) next.noticiasRecentes = [];
    next.noticiasRecentes.unshift(...liderancasResult.noticias);
    next.noticiasRecentes.unshift({
      manchete: `🏛️ NOVO ANO FISCAL ${next.ano}: Palácio do Planalto deve enviar a Proposta de Lei Orçamentária Anual (PLOA) à Comissão Mista de Orçamento (CMO).`,
      jornal: 'Agência Senado',
      tipo: 'boa'
    });
  }

  // Processamento Mensal do Poder Financeiro (Caixa Pessoal, Presidências Partidárias, Câmara/Senado e Comissões)
  const wealthCycleResult = processMonthlyPoliticalWealthCycle(next);
  if (wealthCycleResult.news && wealthCycleResult.news.length > 0) {
    if (!next.noticiasRecentes) next.noticiasRecentes = [];
    next.noticiasRecentes.unshift(...wealthCycleResult.news);
  }

  // Check if it is July (Months 7, 19, 31, 43 - Mid-year Congressional & Committee Elections)
  const isMeioDoAno = ((next.mes - 1) % 12) === 6;
  if (isMeioDoAno) {
    const { camara, senado } = syncCongressPresidenciesByWealth(next);
    const comissoes = distributeCommissionsByWealthRank(next);
    const ccjPres = comissoes.find(c => c.sigla === 'CCJC');
    const cftPres = comissoes.find(c => c.sigla === 'CFT');

    if (!next.noticiasRecentes) next.noticiasRecentes = [];
    next.noticiasRecentes.unshift({
      manchete: `🗳️ ELEIÇÕES DE MEIO DE ANO NO CONGRESSO: Com caixa pessoal de R$ ${camara.caixa.toFixed(1)} Mi, ${camara.nome} (${camara.partySigla}) vence a disputa e assume a Presidência da Câmara. No Senado, ${senado.nome} (${senado.partySigla}, R$ ${senado.caixa.toFixed(1)} Mi) assume o comando. Por terem maior caixa, a CCJC ficou sob comando de ${ccjPres?.deputadoPresidenteNome || 'deputado'} (${ccjPres?.partidoPresidente}) e a CFT com ${cftPres?.deputadoPresidenteNome || 'deputado'} (${cftPres?.partidoPresidente}).`,
      jornal: 'Agência Câmara & Senado',
      tipo: 'boa'
    });
  }

  // Roll for monthly Presidential Actions
  const { total: actionsRoll, detalhes: actionsRollDetails } = rollActions(next.statusJogo);
  next.acoesMaximasTurno = actionsRoll;
  next.acoesRestantes = actionsRoll;
  next.d6RoladoEsteTurno = actionsRoll;
  next.detalhesRolagemAcoes = actionsRollDetails;

  // Ongoing active effects of the selected campaign promises during government
  if (next.promessas && next.promessas.length > 0) {
    next.promessas.forEach((p: any) => {
      if (p.id === 'pib') {
        // "Milagre Econômico": +0.06% monthly GDP growth, but -0.5 class A/B support monthly due to high expectations
        next.economia.pibGrowth = Number((next.economia.pibGrowth + 0.06).toFixed(2));
        next.popularidade.classes.classe_ab = Math.max(5, next.popularidade.classes.classe_ab - 0.5);
      }
      else if (p.id === 'desemprego') {
        // "Pleno Emprego": -0.06% monthly unemployment, but +0.03% monthly inflation
        next.economia.unemployment = Math.max(2.0, Number((next.economia.unemployment - 0.06).toFixed(2)));
        next.economia.inflation = Math.min(18.0, Number((next.economia.inflation + 0.03).toFixed(2)));
      }
      else if (p.id === 'inflacao') {
        // "Controle de Preços": -0.06% monthly inflation pressure, but -1.0 congressional loyalty
        next.economia.inflation = Math.max(1.0, Number((next.economia.inflation - 0.06).toFixed(2)));
        (next.partidos || []).forEach((party: any) => {
          party.lealdade = Math.max(5, party.lealdade - 1.0);
        });
      }
      else if (p.id === 'superavit') {
        // "Responsabilidade Fiscal": +1.2 Mercado satisfaction, but -1.0 class D/E support
        next.popularidade.grupos.mercado = Math.min(100, next.popularidade.grupos.mercado + 1.2);
        next.popularidade.classes.classe_de = Math.max(5, next.popularidade.classes.classe_de - 1.0);
      }
      else if (p.id === 'dolar') {
        // "Estabilidade Cambial": gradual cooling of USD, +0.5 business, -0.5 agro
        next.economia.dolar = Math.max(3.8, Number((next.economia.dolar - 0.02).toFixed(2)));
        next.popularidade.grupos.empresarios = Math.min(100, next.popularidade.grupos.empresarios + 0.5);
        next.popularidade.grupos.agro = Math.max(5, next.popularidade.grupos.agro - 0.5);
      }
      else if (p.id === 'popularidade') {
        // "Presidente do Povo": +0.5 class C, +0.8 class D/E, but -1.2 congressional loyalty
        next.popularidade.classes.classe_c = Math.min(100, next.popularidade.classes.classe_c + 0.5);
        next.popularidade.classes.classe_de = Math.min(100, next.popularidade.classes.classe_de + 0.8);
        (next.partidos || []).forEach((party: any) => {
          party.lealdade = Math.max(5, party.lealdade - 1.2);
        });
      }
      else if (p.id === 'orcamento_livre') {
        // "Foco no Social": +1.2 class D/E support, but -0.8 Mercado
        next.popularidade.classes.classe_de = Math.min(100, next.popularidade.classes.classe_de + 1.2);
        next.popularidade.grupos.mercado = Math.max(5, next.popularidade.grupos.mercado - 0.8);
      }
      else if (p.id === 'salario_minimo') {
        // "Aumento Real do Salário Mínimo": +1.0 blue-collar, +0.8 class D/E, +0.03% inflation
        next.popularidade.grupos.operarios = Math.min(100, next.popularidade.grupos.operarios + 1.0);
        next.popularidade.classes.classe_de = Math.min(100, next.popularidade.classes.classe_de + 0.8);
        next.economia.inflation = Math.min(18.0, Number((next.economia.inflation + 0.03).toFixed(2)));
      }
      else if (p.id === 'educacao') {
        // "Pacto pela Educação": +1.5 professors support, +0.4 class C/DE
        next.popularidade.grupos.professores = Math.min(100, next.popularidade.grupos.professores + 1.5);
        next.popularidade.classes.classe_c = Math.min(100, next.popularidade.classes.classe_c + 0.4);
      }
      else if (p.id === 'saude') {
        // "Saúde Universal": +0.8 class C, +0.6 healthcare workers, slight budgetary allocation
        next.popularidade.classes.classe_c = Math.min(100, next.popularidade.classes.classe_c + 0.8);
        next.popularidade.grupos.servidores = Math.min(100, next.popularidade.grupos.servidores + 0.6);
        if (next.economia.orcamentoLivre > 5) {
          next.economia.orcamentoLivre = Number((next.economia.orcamentoLivre - 0.2).toFixed(1));
        }
      }
      else if (p.id === 'governabilidade') {
        // "Paz Institucional": +1.5 relationship with congress, -0.8 class C
        (next.partidos || []).forEach((party: any) => {
          party.lealdade = Math.min(100, party.lealdade + 1.5);
        });
        next.popularidade.classes.classe_c = Math.max(5, next.popularidade.classes.classe_c - 0.8);
      }
      else if (p.id === 'anticorrupcao') {
        // "Tolerância Zero": +0.8 class A/B, +0.8 lawyers, -1.0 Centrão loyalty
        next.popularidade.classes.classe_ab = Math.min(100, next.popularidade.classes.classe_ab + 0.8);
        next.popularidade.grupos.advogados = Math.min(100, next.popularidade.grupos.advogados + 0.8);
        (next.partidos || []).forEach((party: any) => {
          if (party.posicaoAtual === 'centrao') {
            party.lealdade = Math.max(5, party.lealdade - 1.0);
          }
        });
      }
      else if (p.id === 'stf_harmonia') {
        // "Harmonia Jurídica": +1.2 STF climate, -0.5 evangelicals
        if (next.stf) {
          next.stf.climaHarmonia = Math.min(100, next.stf.climaHarmonia + 1.2);
        }
        next.popularidade.grupos.evangelicos = Math.max(5, next.popularidade.grupos.evangelicos - 0.5);
      }
      else if (p.id === 'seguranca') {
        // "Segurança Total": +1.5 military/police, +0.5 class C, -1.0 unions
        next.popularidade.grupos.militares_seguranca = Math.min(100, next.popularidade.grupos.militares_seguranca + 1.5);
        next.popularidade.classes.classe_c = Math.min(100, next.popularidade.classes.classe_c + 0.5);
        next.popularidade.grupos.sindicatos = Math.max(5, next.popularidade.grupos.sindicatos - 1.0);
      }
      else if (p.id === 'agro') {
        // "Potência Agroexportadora": +1.5 agro, +0.1 USD reserves, -0.8 professors
        next.popularidade.grupos.agro = Math.min(100, next.popularidade.grupos.agro + 1.5);
        next.economia.reservaInternacional = Number(((next.economia.reservaInternacional || 350) + 0.1).toFixed(1));
        next.popularidade.grupos.professores = Math.max(5, next.popularidade.grupos.professores - 0.8);
      }
      else if (p.id === 'ecologia') {
        // "Transição Verde": +1.5 professors, +0.1 USD green reserves, -1.0 agro
        next.popularidade.grupos.professores = Math.min(100, next.popularidade.grupos.professores + 1.5);
        next.economia.reservaInternacional = Number(((next.economia.reservaInternacional || 350) + 0.1).toFixed(1));
        next.popularidade.grupos.agro = Math.max(5, next.popularidade.grupos.agro - 1.0);
      }
      else if (p.id === 'infraestrutura') {
        if (!next.indicadoresSociais) next.indicadoresSociais = { idh: 0.765, saudePublica: 58, educacaoIdeb: 60, criminalidade: 64, meioAmbiente: 52, infraestrutura: 48, pobrezaExtrema: 5.6 };
        next.indicadoresSociais.infraestrutura = Math.min(100, Number((next.indicadoresSociais.infraestrutura + 0.4).toFixed(1)));
        next.economia.pibGrowth = Number((next.economia.pibGrowth + 0.03).toFixed(2));
        if (next.economia.orcamentoLivre > 5) {
          next.economia.orcamentoLivre = Number((next.economia.orcamentoLivre - 0.3).toFixed(1));
        }
      }
      else if (p.id === 'reforma_tributaria') {
        next.popularidade.grupos.mercado = Math.min(100, next.popularidade.grupos.mercado + 0.5);
      }
      else if (p.id === 'habitacao_saneamento') {
        if (!next.indicadoresSociais) next.indicadoresSociais = { idh: 0.765, saudePublica: 58, educacaoIdeb: 60, criminalidade: 64, meioAmbiente: 52, infraestrutura: 48, pobrezaExtrema: 5.6 };
        next.indicadoresSociais.pobrezaExtrema = Math.max(1.0, Number((next.indicadoresSociais.pobrezaExtrema - 0.03).toFixed(2)));
        next.popularidade.classes.classe_de = Math.min(100, next.popularidade.classes.classe_de + 0.8);
        next.popularidade.grupos.operarios = Math.min(100, next.popularidade.grupos.operarios + 0.5);
      }
      else if (p.id === 'ciencia_tecnologia') {
        if (!next.indicadoresSociais) next.indicadoresSociais = { idh: 0.765, saudePublica: 58, educacaoIdeb: 60, criminalidade: 64, meioAmbiente: 52, infraestrutura: 48, pobrezaExtrema: 5.6 };
        next.indicadoresSociais.educacaoIdeb = Math.min(100, Number((next.indicadoresSociais.educacaoIdeb + 0.3).toFixed(1)));
        next.popularidade.grupos.professores = Math.min(100, next.popularidade.grupos.professores + 1.2);
      }
      else if (p.id === 'reforma_politica') {
        next.popularidade.geral = Math.min(100, next.popularidade.geral + 0.8);
        (next.partidos || []).forEach((party: any) => {
          if (party.posicaoAtual === 'centrao') {
            party.lealdade = Math.max(5, party.lealdade - 0.5);
          }
        });
      }
      else if (p.id === 'defesa_nacional') {
        next.popularidade.grupos.militares_seguranca = Math.min(100, next.popularidade.grupos.militares_seguranca + 1.8);
        next.popularidade.grupos.professores = Math.max(5, next.popularidade.grupos.professores - 0.6);
      }
      else if (p.id === 'politica_externa_multilateral') {
        next.economia.reservaInternacional = Number(((next.economia.reservaInternacional || 350) + 0.2).toFixed(1));
      }
      else if (p.id === 'povos_indigenas') {
        if (!next.indicadoresSociais) next.indicadoresSociais = { idh: 0.765, saudePublica: 58, educacaoIdeb: 60, criminalidade: 64, meioAmbiente: 52, infraestrutura: 48, pobrezaExtrema: 5.6 };
        next.indicadoresSociais.meioAmbiente = Math.min(100, Number((next.indicadoresSociais.meioAmbiente + 0.4).toFixed(1)));
        next.popularidade.grupos.agro = Math.max(5, next.popularidade.grupos.agro - 1.2);
      }
    });
  }

  if (!next.noticiasRecentes) next.noticiasRecentes = [];
  next.noticiasRecentes.unshift({
    manchete: `⚡ NOVO TURNO: O Presidente dispõe de ${actionsRoll} ações de governo para este mês (Total Gerado: ${actionsRoll}).`,
    jornal: 'Diário Oficial da União',
    tipo: 'neutra'
  });

  // 1. Economic calculations
  // GDP growth reacts to infrastructure investments, confidence, and inflation
  const investBonus = (next.investimentoInfra - 20) * 0.04;
  
  const impConsumo = next.impostoConsumo !== undefined ? next.impostoConsumo : 15.0;
  const impIndustria = next.impostoIndustria !== undefined ? next.impostoIndustria : 10.0;
  const impRenda = next.impostoRenda !== undefined ? next.impostoRenda : 8.0;
  const impUnicoAtivo = !!next.impostoUnicoAtivo;

  const pibBaseMult = next.fatorCrescimentoPibBase ?? next.formulasEconomicasCustom?.crescimentoOrganicoInercialPibBi ?? 1.0;
  const selicSens = next.fatorSensibilidadeSelicPib ?? next.formulasEconomicasCustom?.sensibilidadeInflacaoSelic ?? 0.05;
  const taxSens = next.fatorSensibilidadeImpostosPib ?? next.formulasEconomicasCustom?.fatorImpactoCargaTributaria ?? 0.04;
  const inflaSens = next.fatorSensibilidadeInflacaoPib ?? 0.08;

  let taxDrag = 0;
  if (impUnicoAtivo) {
    // Single tax (IVA) is highly efficient, eliminating red tape and giving a structural efficiency boost!
    taxDrag = (next.aliquotaImposto - 25.0) * (taxSens * 0.8) - 0.20;
  } else {
    // Traditional arcaic tax: High industry tax penalizes business investment, high income tax slows consumption velocity.
    taxDrag = (impRenda - 8.0) * (taxSens * 1.25) + (impIndustria - 10.0) * (taxSens * 2.0) + (impConsumo - 15.0) * (taxSens * 0.75);
  }

  const selicDrag = (next.economia.selic - 10) * (selicSens * 1.6);
  const pibFluctuation = (Math.random() - 0.48) * 0.3;
  
  // High debt drains private credit and raises the sovereign risk premium
  const debtGrowthDrag = Math.max(0, (next.economia.dividaPib - 75) * 0.015); // softened drag

  // Supply-side production health bonus from active segments
  const segmentsList = next.economiaSegmentos || [];
  let totalProd = 0;
  let totalCap = 0;
  segmentsList.forEach(s => {
    totalProd += s.producaoAnualBi || 0;
    totalCap += s.capacidadeMaxBi || 20;
  });
  const capUtilization = totalCap > 0 ? totalProd / totalCap : 0.8;
  const supplyGrowthBonus = (capUtilization - 0.75) * 1.5; // Healthy utilization boosts GDP

  const netPibDelta = (investBonus + supplyGrowthBonus - (taxDrag * 0.5) - (selicDrag * 0.4) - debtGrowthDrag + pibFluctuation) * pibBaseMult;

  next.economia.pibGrowth = Math.max(
    -5.0, // Floor to prevent indefinite collapse
    Math.min(10.0, Number((next.economia.pibGrowth + netPibDelta).toFixed(2)))
  );

  // Inflation reacts to Selic, GDP growth, exchange rate, and consumption tax rate, with strong anchoring
  const selicTaming = (next.economia.selic - 9) * -0.08;
  const pibPressure = Math.max(0, next.economia.pibGrowth - 3.0) * (inflaSens * 1.0);
  const dolarPressure = (next.economia.dolar - 5.0) * (inflaSens * 0.75);
  const consumptionTaxPressure = impUnicoAtivo ? -0.12 : (impConsumo - 15.0) * 0.04;
  const anchorPull = (next.economia.inflation - 4.0) * -0.08; // Stronger anchoring back to 4.0% target
  
  // High debt increases fiscal dominance and drives up inflation expectations
  const debtInflationPressure = Math.max(0, (next.economia.dividaPib - 75) * 0.02);
  const inflaRandom = (Math.random() - 0.5) * 0.1;
  next.economia.inflation = Math.max(
    2.0,
    Math.min(12.0, Number((next.economia.inflation + selicTaming + pibPressure + dolarPressure + consumptionTaxPressure + anchorPull + debtInflationPressure + inflaRandom).toFixed(2)))
  );

  // Update cumulative price index factor (used globally in consumer product price scaling)
  next.economia.indicePrecosAcumulado = Number(((next.economia.indicePrecosAcumulado || 1.0) * (1 + next.economia.inflation / 12 / 100)).toFixed(5));

  // Central Bank Copom adjustments
  if (next.economia.inflation > 5.5 && next.economia.selic < 15.5) {
    next.economia.selic = Number((next.economia.selic + 0.25).toFixed(2));
  } else if (next.economia.inflation < 3.8 && next.economia.selic > 8.0) {
    next.economia.selic = Number((next.economia.selic - 0.25).toFixed(2));
  }

  // COPOM is forced to keep interest rates higher if sovereign debt/risk is high
  const debtSelicFloor = Math.max(8.0, 8.0 + Math.max(0, (next.economia.dividaPib - 75) * 0.12));
  if (next.economia.selic < debtSelicFloor) {
    next.economia.selic = Number((next.economia.selic + 0.25).toFixed(2));
  }

  // Unemployment correlates inversely with GDP
  if (next.economia.pibGrowth > 2.0) {
    next.economia.unemployment = Math.max(4.5, Number((next.economia.unemployment - 0.1).toFixed(1)));
  } else if (next.economia.pibGrowth < 0.5) {
    next.economia.unemployment = Math.min(15.0, Number((next.economia.unemployment + 0.15).toFixed(1)));
  }

  // Dolar reaction
  const debtDolarPressure = Math.max(0, (next.economia.dividaPib - 75) * 0.03);
  const minDolar = Math.max(4.20, 4.60 + debtDolarPressure);
  const maxDolar = Math.min(8.50, 7.20 + debtDolarPressure);
  if (next.popularidade.grupos.mercado > 60) {
    next.economia.dolar = Math.max(minDolar, Number((next.economia.dolar - 0.02).toFixed(2)));
  } else if (next.popularidade.grupos.mercado < 40) {
    next.economia.dolar = Math.min(maxDolar, Number((next.economia.dolar + 0.03).toFixed(2)));
  }

  // Business confidence
  if (next.economia.pibGrowth > 2.0 && next.economia.superavitDeficit > -20) {
    next.economia.confiancaEmpresarial = Math.min(100, Math.round(next.economia.confiancaEmpresarial + 2));
  } else if (next.economia.inflation > 6.0 || next.economia.superavitDeficit < -40 || next.economia.dividaPib > 85) {
    next.economia.confiancaEmpresarial = Math.max(0, Math.round(next.economia.confiancaEmpresarial - 3));
  }

  // 1. Process Industrial Slots Build Queue (Fila de Construções) FIRST to update production & costs
  const buildResult = processMonthlyBuildQueue(next);

  // 2. Simulate 60 Dynamic Economy Segments & Supply Chain
  simulateMonthlyEconomySegments(next);

  // 3. Simulate Federative Fiscal Cashflow & Health
  simulateMonthlyFederativeCashflow(next);

  // 4. Sistema de Autonomia de Investimento Local
  simulateLocalAutonomousInvestments(next);

  // 5. Budget & Fiscal balance aligned dynamically with LOA, corporate production and active factory slots
  const segments = next.economiaSegmentos || [];
  let currentSumProducao = 0;
  segments.forEach(s => { currentSumProducao += s.producaoAnualBi || 0; });
  const baseSumProducao = 2450.0; // Benchmark total production of the 60 sectors
  const productionScale = currentSumProducao > 0 ? (currentSumProducao / baseSumProducao) : 1.0;

  // Direct Tax Yield from Completed Operational Factories in slotsOcupados
  let occupiedSlotsLevelSum = 0;
  if (next.slotsOcupados && typeof next.slotsOcupados === 'object') {
    Object.values(next.slotsOcupados).forEach((slot: any) => {
      if (slot) occupiedSlotsLevelSum += (slot.nivel || 1);
    });
  }
  // Each operational factory level generates direct corporate tax revenue (IPI, IRPJ, CSLL)
  const factoryTaxRevenueMonthly = Number((occupiedSlotsLevelSum * 0.025 * (next.aliquotaImposto / 33.0)).toFixed(2));

  // Find latest promulgated budget for the current year
  const latestBudget = next.historicoOrcamentosAnuais?.find(p => p.status === 'promulgado' && p.ano === next.ano)
    || next.historicoOrcamentosAnuais?.find(p => p.status === 'promulgado');

  const baseAnnualRevenue = latestBudget && latestBudget.orcamentoFinal
    ? (latestBudget.orcamentoFinal.receitaTotalBi * (next.aliquotaImposto / (latestBudget.orcamentoFinal.aliquotaImposto || 33.0)))
    : ((next.aliquotaImposto / 100) * (currentSumProducao || 2450.0));

  const baseAnnualExpenses = latestBudget && latestBudget.orcamentoFinal
    ? latestBudget.orcamentoFinal.despesaTotalBi
    : (580.0 + (next.investimentoInfra || 20) + (next.congresso.emendasOrcamentoTotal || 30));

  // Scale monthly tax revenue by dynamic corporate production + direct factory tax yield
  const baseMonthlyRevenue = (baseAnnualRevenue / 12) * productionScale;
  const taxRevenue = Number((baseMonthlyRevenue + factoryTaxRevenueMonthly).toFixed(2));
  
  // Dynamic monthly expenses including active factory construction costs
  const baseMonthlyExpenses = baseAnnualExpenses / 12;
  const constructionExpenseMonthly = buildResult?.custoTotalMensalBi || 0;
  const monthlyExpenses = Number((baseMonthlyExpenses + constructionExpenseMonthly).toFixed(2));
  
  const dynamicDiscretionaryBonus = next.emendasDisponibilizadasEsteMes;
  
  const primaryBalance = Number((taxRevenue - monthlyExpenses - dynamicDiscretionaryBonus).toFixed(2));
  next.economia.superavitDeficit = primaryBalance;
  
  // Public Debt updates dynamically proportional to the primary surplus or deficit size
  if (primaryBalance < 0) {
    const deficitSeverity = Math.min(1.5, Math.abs(primaryBalance) / 15);
    const deltaDebt = Number((0.05 + 0.20 * deficitSeverity).toFixed(2));
    next.economia.dividaPib = Math.min(120, Number((next.economia.dividaPib + deltaDebt).toFixed(2)));
  } else {
    const surplusStrength = Math.min(1.5, primaryBalance / 15);
    const deltaDebt = Number((0.05 + 0.15 * surplusStrength).toFixed(2));
    next.economia.dividaPib = Math.max(50, Number((next.economia.dividaPib - deltaDebt).toFixed(2)));
  }

  // Reset monthly emendas budget
  next.emendasDisponibilizadasEsteMes = 0;

  // 2. Ministers contribution com modulação de Liderança e Visão Estratégica
  const { pibGrowthMultiplier } = evaluateVisionEconomyAndPAC(next);

  next.ministros.forEach(m => {
    // Competência individual impactando áreas específicas
    const { value: rawEffect } = getMinisterEffect(m.competencia);
    // Sinergia com Liderança Executiva Presidencial
    const synergyEffect = applyMinisterialLeadershipBonus(rawEffect, next);
    // Teto de Desempenho (Capacidade de Execução baseada no orçamento LOA, onde R$ 10.000 Mi é 100%)
    const ceiling = Math.min(1.0, (m.orcamentoMinisterioMi || 5000) / 10000);
    const effect = synergyEffect > 0 ? synergyEffect * ceiling : synergyEffect;

    // Mapeamento de pastas para efeitos (usando IDs ou nomes de pasta)
    const pasta = m.pasta.toLowerCase();

    if (pasta.includes('fazenda')) {
      next.economia.inflation = Number((next.economia.inflation - effect * 0.5).toFixed(2));
      next.economia.pibGrowth = Number((next.economia.pibGrowth + effect * 0.2 * pibGrowthMultiplier).toFixed(2));
    } else if (pasta.includes('casa civil') || pasta.includes('infraestrutura') || pasta.includes('cidades')) {
      next.economia.pibGrowth = Number((next.economia.pibGrowth + effect * 0.4 * pibGrowthMultiplier).toFixed(2));
    } else if (pasta.includes('saúde') || pasta.includes('educação')) {
      next.popularidade.geral = Math.min(100, Math.max(0, Number((next.popularidade.geral + effect * 0.3).toFixed(1))));
    } else if (pasta.includes('justiça')) {
      next.popularidade.geral = Math.min(100, Math.max(0, Number((next.popularidade.geral + effect * 0.2).toFixed(1))));
    } else if (pasta.includes('meio ambiente') || pasta.includes('agricultura')) {
      next.economia.reservaInternacional = Number((next.economia.reservaInternacional + effect * 1.5).toFixed(1));
    }
  });

  // 3. Congress dynamics & Political Parties
  if (!next.partidos || next.partidos.length === 0) {
    next.partidos = JSON.parse(JSON.stringify(INITIAL_PARTIES));
  }

  // Evaluate each party's affinity and update loyalty with dynamic convergence
  const playerPartyStr = (next.presidente?.partido || '').toLowerCase();
  
  next.partidos.forEach(party => {
    const isPlayerParty = party.sigla.toLowerCase().includes(playerPartyStr) || party.id === playerPartyStr;
    if (isPlayerParty) {
      party.lealdade = Math.max(75, Math.min(100, party.lealdade));
      party.posicaoAtual = 'base';
      party.lealdadeNatural = 95;
      return;
    }

    if (party.lealdadeNatural === undefined) {
      if (party.posicaoAtual === 'oposicao') party.lealdadeNatural = party.lealdade || 20;
      else if (party.posicaoAtual === 'centrao') party.lealdadeNatural = party.lealdade || 50;
      else party.lealdadeNatural = party.lealdade || 85;
    }

    // Check if party holds an active ministry
    const partyMinisters = (next.ministros || []).filter(m => {
      if (!m.nome || m.nome === 'A Definir') return false;
      if (m.partidoId && m.partidoId === party.id) return true;
      if (m.partidoSigla && m.partidoSigla.toLowerCase() === party.sigla.toLowerCase()) return true;
      const dep = next.deputados?.find(d => d.nome === m.nome);
      return dep && dep.partidoId === party.id;
    });

    const hasActiveMinister = partyMinisters.length > 0;
    const totalPartyMinistryBudgetMi = partyMinisters.reduce((sum, m) => sum + (m.orcamentoMinisterioMi || 5000), 0);
    const emendasBonus = prevState.emendasDisponibilizadasEsteMes > 0 ? (prevState.emendasDisponibilizadasEsteMes * 1.5) : 0;

    // Alvo dinâmico de lealdade considerando benefício atual (ministérios ou emendas)
    let targetLoyalty = party.lealdadeNatural;

    if (hasActiveMinister) {
      if (totalPartyMinistryBudgetMi < 3000) {
        // CIÚME ORÇAMENTÁRIO: Pasta de Fachada (orçamento insignificante < R$ 3,0 Bi)
        // Reduz o apoio dos deputados da bancada em vez de dar bônus de lealdade
        targetLoyalty = Math.max(10, targetLoyalty - 20);

        if (Math.random() < 0.35) {
          const pastanome = partyMinisters[0]?.pasta || 'pasta ministerial';
          if (!next.noticiasRecentes) next.noticiasRecentes = [];
          next.noticiasRecentes.unshift({
            manchete: `⚡ CIÚME ORÇAMENTÁRIO DO ${party.sigla}: Lideranças do ${party.sigla} acusam o Planalto de entregar uma 'pasta de fachada' (${pastanome}) com orçamento insignificante de R$ ${totalPartyMinistryBudgetMi.toLocaleString('pt-BR')} Mi. Deputados reduzem o apoio!`,
            jornal: 'O Globo - Política',
            tipo: 'ruim'
          });
        }
      } else {
        // Orçamento adequado (>= R$ 3,0 Bi): Bônus completo de participação no governo
        targetLoyalty = Math.min(95, targetLoyalty + 25);
      }
    }

    targetLoyalty += emendasBonus;

    // Dinâmica solicitada:
    // 1. Partidos comprados / de oposição com lealdade alta artificialmente decaem aos poucos se não sustentados
    // 2. Partidos de base com lealdade baixa (por atritos/demissões) vão aumentando até voltar à opinião original (lealdadeNatural)
    if (party.lealdade > targetLoyalty) {
      // Decaimento gradual (ex: oposição comprada sem manutenção contínua)
      party.lealdade = Math.max(targetLoyalty, party.lealdade - 4);
    } else if (party.lealdade < targetLoyalty) {
      // Recuperação gradual (ex: base recuperando a opinião original)
      party.lealdade = Math.min(targetLoyalty, party.lealdade + 4);
    }

    // Update posture
    if (party.lealdade >= 60) {
      party.posicaoAtual = 'base';
    } else if (party.lealdade >= 35) {
      party.posicaoAtual = 'centrao';
    } else {
      party.posicaoAtual = 'oposicao';
    }
  });

  const baseCalculated = next.partidos.filter(p => p.posicaoAtual === 'base').reduce((acc, p) => acc + p.deputados, 0);
  const centraoCalculated = next.partidos.filter(p => p.posicaoAtual === 'centrao').reduce((acc, p) => acc + p.deputados, 0);
  const oposicaoCalculated = next.partidos.filter(p => p.posicaoAtual === 'oposicao').reduce((acc, p) => acc + p.deputados, 0);

  next.congresso.deputadosBase = baseCalculated;
  next.congresso.deputadosCentrao = centraoCalculated;
  next.congresso.deputadosOposicao = oposicaoCalculated;

  next.congresso.senadoresBase = next.partidos.filter(p => p.posicaoAtual === 'base').reduce((acc, p) => acc + p.senadores, 0);
  next.congresso.senadoresOposicao = 81 - next.congresso.senadoresBase;

  // Vice President dynamics
  let vpGovBonus = 0;
  if (next.vicePresident) {
    const vpPartyInfo = next.partidos.find(p => p.sigla === next.vicePresident?.partido);
    const isVpPartyAlly = vpPartyInfo && (vpPartyInfo.posicaoAtual === 'base' || vpPartyInfo.posicaoAtual === 'centrao');
    
    if (isVpPartyAlly) {
      vpGovBonus += next.vicePresident.apoioCongressoBonus || 8;
    }

    // Lealdade decays if popular approval is low
    if (next.popularidade.geral < 35) {
      const declineAmount = vpPartyInfo?.posicaoAtual === 'oposicao' ? 8 : 4;
      next.vicePresident.lealdade = Math.max(0, next.vicePresident.lealdade - declineAmount);
    } else if (next.popularidade.geral > 55) {
      next.vicePresident.lealdade = Math.min(100, next.vicePresident.lealdade + 3);
    }
  }

  const { supportMultiplier, governabilityBonusPoints } = evaluateArticulationCongress(next);
  next.congresso.governabilidade = Math.min(100, Math.max(0, Math.round(((baseCalculated / 513) * 100) * supportMultiplier) + vpGovBonus + governabilityBonusPoints));

  // Impeachment risk check com Resistência de Articulação Presidencial
  let rawRiskIncr = 15;
  if (next.vicePresident && next.vicePresident.lealdade < 50) {
    // Vice is conspiring!
    rawRiskIncr += 10;
  }
  const impeachmentRiskIncr = calculateAdjustedImpeachmentRisk(rawRiskIncr, next);

  if (next.popularidade.geral < 25 && next.congresso.deputadosBase < 172) {
    next.congresso.riscoImpeachment = Math.min(100, next.congresso.riscoImpeachment + impeachmentRiskIncr);
  } else if (next.popularidade.geral > 45) {
    next.congresso.riscoImpeachment = Math.max(0, next.congresso.riscoImpeachment - 10);
  }

  // 4. Social Classes Dynamics (3 Estratos)
  // 4.1 Ricos (Classe A/B)
  let deltaAB = 0;
  if (next.aliquotaImposto > 34) deltaAB -= 2;
  if (next.aliquotaImposto < 32) deltaAB += 2;
  if (next.economia.inflation > 5.5) deltaAB -= 1.5;
  if (next.economia.superavitDeficit > 0) deltaAB += 2;
  if (next.economia.superavitDeficit < -35) deltaAB -= 2;
  if (next.economia.confiancaEmpresarial > 65) deltaAB += 1.5;
  next.popularidade.classes.classe_ab = Math.max(5, Math.min(95, Math.round(next.popularidade.classes.classe_ab + deltaAB)));

  // 4.2 Classe Média (Classe C - Eleitores de Centro com modulação de Integridade)
  let deltaC = 0;
  if (next.economia.unemployment < 7.0) deltaC += 2;
  if (next.economia.unemployment > 8.5) deltaC -= 2.5;
  if (next.economia.selic < 10.5) deltaC += 1.5;
  if (next.economia.selic > 12.5) deltaC -= 2;
  if (next.economia.inflation > 5.5) deltaC -= 2;
  if (next.economia.pibGrowth > 2.0) deltaC += 1;

  const { centerApprovalMultiplier } = evaluateIntegrityCampaign(next);
  if (deltaC > 0) deltaC = Number((deltaC * centerApprovalMultiplier).toFixed(2));
  const centerCeiling = calculateCenterOrganicCeiling(95, next);
  next.popularidade.classes.classe_c = Math.max(5, Math.min(centerCeiling, Math.round(next.popularidade.classes.classe_c + deltaC)));

  // 4.3 Pobres (Classe D/E)
  let deltaDE = 0;
  if (next.economia.inflation > 5.0) deltaDE -= 3; // Inflação de comida machuca muito
  if (next.economia.inflation < 4.0) deltaDE += 2;
  if (next.economia.unemployment < 7.5) deltaDE += 2;
  if (next.economia.unemployment > 9.0) deltaDE -= 3;
  if (next.economia.orcamentoLivre > 35) deltaDE += 1.5;
  if (next.economia.orcamentoLivre < 20) deltaDE -= 2;
  next.popularidade.classes.classe_de = Math.max(5, Math.min(95, Math.round(next.popularidade.classes.classe_de + deltaDE)));

  // 5. Special Groups & Professional Sectors Dynamics
  // Ensure all keys exist
  if (next.popularidade.grupos.operarios === undefined) next.popularidade.grupos.operarios = 50;
  if (next.popularidade.grupos.professores === undefined) next.popularidade.grupos.professores = 50;
  if (next.popularidade.grupos.advogados === undefined) next.popularidade.grupos.advogados = 55;
  if (next.popularidade.grupos.empresarios === undefined) next.popularidade.grupos.empresarios = 55;

  // Operários
  let deltaOperarios = 0;
  if (next.economia.unemployment < 7.0) deltaOperarios += 2;
  if (next.economia.unemployment > 8.5) deltaOperarios -= 2;
  if (next.economia.pibGrowth > 2.0) deltaOperarios += 1;
  if (next.economia.inflation > 6.0) deltaOperarios -= 2;
  next.popularidade.grupos.operarios = Math.max(5, Math.min(95, Math.round(next.popularidade.grupos.operarios + deltaOperarios)));

  // Professores
  let deltaProfessores = 0;
  if (next.investimentoInfra > 24) deltaProfessores += 1;
  if (next.economia.orcamentoLivre < 20) deltaProfessores -= 2;
  next.popularidade.grupos.professores = Math.max(5, Math.min(95, Math.round(next.popularidade.grupos.professores + deltaProfessores)));

  // Advogados
  let deltaAdvogados = 0;
  if (next.stf.climaHarmonia > 75) deltaAdvogados += 2;
  if (next.stf.climaHarmonia < 45) deltaAdvogados -= 3;
  if (next.congresso.climaCPI > 60) deltaAdvogados -= 1;
  next.popularidade.grupos.advogados = Math.max(5, Math.min(95, Math.round(next.popularidade.grupos.advogados + deltaAdvogados)));

  // Empresários
  let deltaEmpresarios = 0;
  if (next.economia.confiancaEmpresarial > 65) deltaEmpresarios += 2;
  if (next.economia.selic > 12.0) deltaEmpresarios -= 2;
  if (next.aliquotaImposto > 34) deltaEmpresarios -= 2;
  if (next.economia.pibGrowth > 2.2) deltaEmpresarios += 1.5;
  if (next.economia.dividaPib > 85) deltaEmpresarios -= 1.5; // High debt penalty for investments
  next.popularidade.grupos.empresarios = Math.max(5, Math.min(95, Math.round(next.popularidade.grupos.empresarios + deltaEmpresarios)));

  // Mercado
  let deltaMercado = 0;
  if (next.economia.superavitDeficit > -10) deltaMercado += 2;
  if (next.economia.superavitDeficit < -35) deltaMercado -= 3;
  if (next.economia.inflation < 4.2) deltaMercado += 1;
  if (next.economia.dividaPib < 70) deltaMercado += 1.5; // Investment Grade bonus
  if (next.economia.dividaPib > 80) deltaMercado -= 2.0; // High Debt rating penalty
  next.popularidade.grupos.mercado = Math.max(5, Math.min(95, Math.round(next.popularidade.grupos.mercado + deltaMercado)));

  // Agro
  let deltaAgro = 0;
  if (next.economia.dolar > 5.30) deltaAgro += 1; // Dólar alto favorece exportações de soja/carne
  if (next.investimentoInfra > 22) deltaAgro += 1; // Estradas e ferrovias
  next.popularidade.grupos.agro = Math.max(5, Math.min(95, Math.round(next.popularidade.grupos.agro + deltaAgro)));

  // Servidores
  let deltaServidores = 0;
  if (next.economia.orcamentoLivre > 35) deltaServidores += 1;
  if (next.economia.orcamentoLivre < 20) deltaServidores -= 2;
  next.popularidade.grupos.servidores = Math.max(5, Math.min(95, Math.round(next.popularidade.grupos.servidores + deltaServidores)));

  // Militares e Segurança
  let deltaMilitares = 0;
  if (next.investimentoInfra > 20) deltaMilitares += 1;
  next.popularidade.grupos.militares_seguranca = Math.max(5, Math.min(95, Math.round(next.popularidade.grupos.militares_seguranca + deltaMilitares)));

  // 5.1 Traços do Mandato Presidencial: Efeitos Contínuos de Profissão e Ideologia
  const presProfissao = next.presidente.profissao || 'politico';
  const presIdeologia = next.presidente.ideologia || 'centro';

  // Efeitos contínuos da profissão presidencial
  if (presProfissao === 'economista') {
    if (next.economia.inflation > 4.5) {
      next.economia.inflation = Math.max(2.5, Number((next.economia.inflation - 0.04).toFixed(2)));
    }
    next.economia.confiancaEmpresarial = Math.min(100, next.economia.confiancaEmpresarial + 0.4);
    next.popularidade.grupos.mercado = Math.min(95, next.popularidade.grupos.mercado + 0.4);
  } else if (presProfissao === 'empresario') {
    next.economia.confiancaEmpresarial = Math.min(100, next.economia.confiancaEmpresarial + 0.5);
    next.popularidade.grupos.empresarios = Math.min(95, next.popularidade.grupos.empresarios + 0.5);
  } else if (presProfissao === 'trabalhador') {
    next.popularidade.grupos.operarios = Math.min(95, next.popularidade.grupos.operarios + 0.6);
    next.popularidade.grupos.sindicatos = Math.min(95, next.popularidade.grupos.sindicatos + 0.6);
  } else if (presProfissao === 'professor') {
    next.popularidade.grupos.professores = Math.min(95, next.popularidade.grupos.professores + 0.7);
    next.popularidade.grupos.servidores = Math.min(95, next.popularidade.grupos.servidores + 0.3);
  } else if (presProfissao === 'advogado') {
    if (next.stf.climaHarmonia < 65) next.stf.climaHarmonia = Math.min(100, next.stf.climaHarmonia + 0.6);
    next.popularidade.grupos.advogados = Math.min(95, next.popularidade.grupos.advogados + 0.5);
  } else if (presProfissao === 'militar') {
    next.popularidade.grupos.militares_seguranca = Math.min(95, next.popularidade.grupos.militares_seguranca + 0.7);
  } else if (presProfissao === 'delegado_policial') {
    next.popularidade.grupos.militares_seguranca = Math.min(95, next.popularidade.grupos.militares_seguranca + 0.7);
    if (next.congresso.climaCPI > 50) next.congresso.climaCPI = Math.max(0, next.congresso.climaCPI - 0.6);
  } else if (presProfissao === 'juiz_magistrado') {
    if (next.stf.climaHarmonia < 75) next.stf.climaHarmonia = Math.min(100, next.stf.climaHarmonia + 0.8);
    if (next.congresso.climaCPI > 40) next.congresso.climaCPI = Math.max(0, next.congresso.climaCPI - 0.8);
    next.popularidade.grupos.advogados = Math.min(95, next.popularidade.grupos.advogados + 0.4);
  } else if (presProfissao === 'produtor_rural') {
    next.popularidade.grupos.agro = Math.min(95, next.popularidade.grupos.agro + 0.8);
    next.economia.reservaInternacional = Number(((next.economia.reservaInternacional || 350) + 0.1).toFixed(1));
  } else if (presProfissao === 'medico') {
    next.popularidade.classes.classe_de = Math.min(95, next.popularidade.classes.classe_de + 0.4);
    next.popularidade.grupos.servidores = Math.min(95, next.popularidade.grupos.servidores + 0.4);
  } else if (presProfissao === 'religioso') {
    next.popularidade.grupos.evangelicos = Math.min(95, next.popularidade.grupos.evangelicos + 0.8);
  } else if (presProfissao === 'comunicador') {
    next.popularidade.classes.classe_c = Math.min(95, next.popularidade.classes.classe_c + 0.4);
  } else if (presProfissao === 'diplomata') {
    if (next.stf.climaHarmonia < 70) next.stf.climaHarmonia = Math.min(100, next.stf.climaHarmonia + 0.4);
    next.economia.confiancaEmpresarial = Math.min(100, next.economia.confiancaEmpresarial + 0.3);
  } else if (presProfissao === 'engenheiro') {
    next.economia.pibGrowth = Number((next.economia.pibGrowth + 0.02).toFixed(2));
    next.popularidade.grupos.empresarios = Math.min(95, next.popularidade.grupos.empresarios + 0.3);
  } else if (presProfissao === 'politico') {
    next.congresso.relacaoPresidenteCamara = Math.min(100, next.congresso.relacaoPresidenteCamara + 0.3);
    next.congresso.relacaoPresidenteSenado = Math.min(100, next.congresso.relacaoPresidenteSenado + 0.3);
  }

  // Efeitos contínuos da orientação política presidencial
  if (presIdeologia === 'extrema_esquerda') {
    next.popularidade.grupos.sindicatos = Math.min(95, next.popularidade.grupos.sindicatos + 0.5);
    next.popularidade.grupos.operarios = Math.min(95, next.popularidade.grupos.operarios + 0.4);
    if (next.economia.superavitDeficit < -20) {
      next.popularidade.grupos.mercado = Math.max(5, next.popularidade.grupos.mercado - 0.5);
    }
  } else if (presIdeologia === 'esquerda') {
    next.popularidade.classes.classe_de = Math.min(95, next.popularidade.classes.classe_de + 0.3);
    next.popularidade.grupos.sindicatos = Math.min(95, next.popularidade.grupos.sindicatos + 0.3);
  } else if (presIdeologia === 'social_democrata') {
    next.popularidade.classes.classe_c = Math.min(95, next.popularidade.classes.classe_c + 0.2);
  } else if (presIdeologia === 'centro') {
    (next.partidos || []).forEach(p => {
      if (p.posicaoAtual === 'centrao') {
        p.lealdade = Math.min(100, p.lealdade + 0.2);
      }
    });
  } else if (presIdeologia === 'liberal') {
    next.popularidade.grupos.mercado = Math.min(95, next.popularidade.grupos.mercado + 0.5);
    next.popularidade.grupos.empresarios = Math.min(95, next.popularidade.grupos.empresarios + 0.4);
  } else if (presIdeologia === 'conservador') {
    next.popularidade.grupos.evangelicos = Math.min(95, next.popularidade.grupos.evangelicos + 0.5);
    next.popularidade.grupos.agro = Math.min(95, next.popularidade.grupos.agro + 0.4);
  } else if (presIdeologia === 'extrema_direita') {
    next.popularidade.grupos.militares_seguranca = Math.min(95, next.popularidade.grupos.militares_seguranca + 0.6);
    next.popularidade.grupos.evangelicos = Math.min(95, next.popularidade.grupos.evangelicos + 0.5);
    if (next.stf.climaHarmonia > 40) {
      next.stf.climaHarmonia = Math.max(20, next.stf.climaHarmonia - 0.3);
    }
  } else if (presIdeologia === 'ecologista') {
    next.popularidade.grupos.professores = Math.min(95, next.popularidade.grupos.professores + 0.5);
    next.economia.reservaInternacional = Number(((next.economia.reservaInternacional || 350) + 0.05).toFixed(1));
  } else if (presIdeologia === 'libertario') {
    next.popularidade.grupos.mercado = Math.min(95, next.popularidade.grupos.mercado + 0.6);
    next.economia.confiancaEmpresarial = Math.min(100, next.economia.confiancaEmpresarial + 0.3);
  }

  // 6. Overall Popularity as Demographic Weighted Average
  // Brazil demographics roughly: 10% A/B (Rico), 40% C (Classe Média), 50% D/E (Pobre)
  let weightedPop = Math.round(
    (next.popularidade.classes.classe_ab * 0.10) +
    (next.popularidade.classes.classe_c * 0.40) +
    (next.popularidade.classes.classe_de * 0.50)
  );

  // Amortecimento ou ampliação de popularidade pelo Carisma Presidencial (+1% por pt > 10; -5% por pt < 10)
  const { pollVoteGainMultiplier, mod: charismaMod } = evaluateCharismaCampaign(next);
  if (weightedPop < prevState.popularidade.geral) {
    const drop = prevState.popularidade.geral - weightedPop;
    // Se carisma for alto, atenua a perda; se for baixo (< 10), intensifica o desgaste
    const charismaDampener = Math.max(0.25, 1 - charismaMod);
    weightedPop = Math.round(prevState.popularidade.geral - (drop * charismaDampener));
  } else if (weightedPop > prevState.popularidade.geral) {
    const gain = weightedPop - prevState.popularidade.geral;
    weightedPop = Math.round(prevState.popularidade.geral + (gain * pollVoteGainMultiplier));
  }

  next.popularidade.geral = Math.max(5, Math.min(95, weightedPop));
  next.popularidade.rejeicao = Math.max(5, Math.min(95, 100 - next.popularidade.geral - 8));

  // Record history
  next.popularidade.historico.push({
    mes: next.mes,
    ano: next.ano,
    aprovacao: next.popularidade.geral,
    rejeicao: next.popularidade.rejeicao,
    pib: next.economia.pibGrowth,
    inflacao: next.economia.inflation
  });

  // 7. Legislative Cycle & Plenary Resolutions
  // 7.1 Clean up expired bargain agreements
  next.acordosBarganha = (next.acordosBarganha || []).filter(a => (a.mesFirmado + a.duracaoMeses) > next.mes);

  // 7.2 Automatic Plenary Vote for laws left on the Ordem do Dia at the end of the turn
  const legislativeNews: Array<{ manchete: string; jornal: string; tipo: 'boa' | 'ruim' | 'neutra' }> = [];
  (next.leis || []).forEach(law => {
    if (law.status === 'pronta_votacao') {
      const estimate = calculateLawVoteEstimate(law, next);
      law.votosRegistradosSim = estimate.totalSim;
      law.votosRegistradosNao = estimate.totalNao;
      law.votosRegistradosAbsten = estimate.totalAbsten;
      law.mesVotada = next.mes - 1;

      if (estimate.totalSim >= estimate.quorumNecessario) {
        if (law.tipo === 'PEC') {
          if (law.ritoVotacao === 'dois_turnos' && (law.turnoAtual === 1 || !law.turnoAtual)) {
            law.turnoAtual = 2;
            law.votosPrimeiroTurno = { sim: estimate.totalSim, nao: estimate.totalNao, absten: estimate.totalAbsten };
            law.status = 'pronta_votacao';
            legislativeNews.push({
              manchete: `🏛️ PEC APROVADA EM 1º TURNO: "${law.titulo}" obtém ${estimate.totalSim} votos e segue para votação em 2º Turno (Art. 60, §2º da CF/88)!`,
              jornal: 'Agência Câmara de Notícias',
              tipo: 'boa'
            });
          } else {
            law.status = 'aprovada';
            applyLawEffects(next, law, 1.0);
            legislativeNews.push({
              manchete: `🏛️ EMENDA CONSTITUCIONAL PROMULGADA: "${law.titulo}" é aprovada definitivamente em 2 turnos e promulgada pelas Mesas Diretoras!`,
              jornal: 'Diário Oficial do Congresso',
              tipo: 'boa'
            });

            // Avalia se oposição ou base aciona o STF contra a Emenda Constitucional
            const judCheck = checkAndTriggerPartyJudicialization(next, law, 'promulgacao_pec');
            if (judCheck.judicialized) {
              const judLaw = judCheck.state.leis.find(l => l.id === law.id);
              if (judLaw) {
                law.status = judLaw.status;
                law.judicializada = judLaw.judicializada;
                law.d20Rolado = judLaw.d20Rolado;
                law.mesesRestantesSTF = judLaw.mesesRestantesSTF;
                law.tipoJudicializacao = judLaw.tipoJudicializacao;
                law.liminarConcedida = judLaw.liminarConcedida;
                law.autorJudicializacao = judLaw.autorJudicializacao;
                law.comissaoAtual = judLaw.comissaoAtual;
              }
            }
          }
        } else {
          law.status = 'aguardando_sancao';
          const tipoNome = law.tipo === 'PLP' ? 'Projeto de Lei Complementar' : (law.tipo === 'MPV' ? 'Medida Provisória' : (law.tipo === 'EMENDA' ? 'Emenda / Destaque' : 'Projeto de Lei'));
          legislativeNews.push({
            manchete: `📜 CÂMARA APROVA: ${tipoNome} "${law.titulo}" aprovado em Plenário e remetido ao Palácio do Planalto para Sanção ou Veto Presidencial!`,
            jornal: 'Agência Brasil',
            tipo: 'boa'
          });
        }
      } else {
        law.status = 'arquivada';
        law.mesArquivamento = next.mes;
        law.anoArquivamento = next.ano;
        law.motivoArquivamento = `Rejeitada em Plenário (${estimate.totalSim}/${estimate.quorumNecessario} votos). Arquivada nos termos do Art. 67 da CF/88.`;
        legislativeNews.push({
          manchete: `❌ PROJETO REJEITADO E ARQUIVADO (Art. 67 CF/88): Plenário rejeita "${law.titulo}" (${estimate.totalSim}/${estimate.quorumNecessario} votos). A proposta está arquivada até o próximo Ano Legislativo.`,
          jornal: 'Poder360',
          tipo: 'ruim'
        });
      }
    }
  });

  // 7.3 Advance thematic committees and introduce new proposals
  const legAdvancement = advanceLegislativeMonth(next);
  next.leis = legAdvancement.updatedLaws;
  legislativeNews.push(...legAdvancement.newsItems);

  // 7.4 Process STF Judicialization countdown (D20 months) and Plenary judgments
  const stfAdvancement = processMonthlySTFJudgements(next);
  next.leis = stfAdvancement.updatedLaws;
  legislativeNews.push(...stfAdvancement.newsItems);

  // Reverte efeitos de leis que foram anuladas/declaradas inconstitucionais pelo STF
  stfAdvancement.annulledLaws?.forEach(annulled => {
    applyLawEffects(next, annulled, -1.0);
    if (annulled.autorJudicializacao?.lado === 'oposicao') {
      next.popularidade.geral = Math.max(5, next.popularidade.geral - 3);
      next.congresso.governabilidade = Math.max(5, (next.congresso.governabilidade || 50) - 3);
    } else if (annulled.autorJudicializacao?.lado === 'base') {
      next.popularidade.geral = Math.min(95, next.popularidade.geral + 3);
      next.congresso.governabilidade = Math.min(100, (next.congresso.governabilidade || 50) + 3);
    }
  });

  stfAdvancement.validatedLaws?.forEach(validated => {
    if (validated.autorJudicializacao?.lado === 'oposicao') {
      next.popularidade.geral = Math.min(95, next.popularidade.geral + 2);
    }
  });

  // 7.5 Process STF Ageing and Compulsory Retirements (Art. 40, § 1º, II CRFB/88)
  const isYearTurn = next.ano > oldAno;
  const stfRetirements = checkSTFRetirements(next, isYearTurn);
  next.stf = stfRetirements.state.stf;
  legislativeNews.push(...stfRetirements.news);

  // 7.6 Process PGR 2-Year Constitutional Mandate (Art. 128, § 1º CRFB/88) & Dynamic Inquiries
  if (next.pgr) {
    next.pgr.mesesMandatoCumpridos = (next.pgr.mesesMandatoCumpridos || 0) + 1;
    if (next.mes === next.pgr.mandatoTerminoMes) {
      legislativeNews.push({
        manchete: `📜 FIM DO MANDATO BIENAL NA PGR (Art. 128, § 1º): Encerra-se o mandato constitucional de 2 anos de ${next.pgr.nome}. O Presidente da República deve decidir sobre a recondução ou a indicação de um novo Procurador-Geral da República.`,
        jornal: 'Diário Oficial da União',
        tipo: 'neutra'
      });
    }

    // Avanço dinâmico de inquéritos sob a PGR
    if (next.pgr.investigacoesAtivas && next.pgr.investigacoesAtivas.length > 0) {
      next.pgr.investigacoesAtivas.forEach(inv => {
        if (inv.status === 'investigando') {
          // Autonomia alta + alinhamento baixo acelera inquéritos
          const speed = next.pgr.autonomia >= 80 && next.pgr.alinhamentoGoverno <= 50 ? 5 : 2;
          inv.progresso = Math.min(100, inv.progresso + speed);

          if (inv.progresso >= 100 && inv.status === 'investigando') {
            const autonomiaPGR = next.pgr?.autonomia || 50;
            const alinhamentoPGR = next.pgr?.alinhamentoGoverno || 50;
            let chanceDenuncia = 45;
            if (autonomiaPGR > 70) chanceDenuncia += 15;
            if (alinhamentoPGR > 60) chanceDenuncia -= 25;
            if (alinhamentoPGR < 40) chanceDenuncia += 10;

            if (Math.random() * 100 < chanceDenuncia) {
              inv.status = 'denunciado';
              legislativeNews.push({
                manchete: `⚖️ DENÚNCIA CRIMINAL DA PGR NO STF: Procuradoria-Geral da República formaliza denúncia contra ${inv.alvoNome} por ${inv.motivo} perante o Supremo Tribunal Federal!`,
                jornal: 'GloboNews',
                tipo: 'ruim'
              });
            } else {
              inv.status = 'arquivado';
              legislativeNews.push({
                manchete: `📁 INQUÉRITO ARQUIVADO PELA PGR: Procuradoria-Geral da República arquivou o procedimento investigatório relativo a ${inv.alvoNome} por ausência de justa causa ou provas conclusivas.`,
                jornal: 'Agência Brasil',
                tipo: 'neutra'
              });
            }
          }
        }
      });
    }

    // Decaimento mensal da penalidade de recusa de audiência (12 meses)
    if (next.pgr.penalidadeOpiniaoRecusa) {
      next.pgr.penalidadeOpiniaoRecusa.mesesRestantes -= 1;
      if (next.pgr.penalidadeOpiniaoRecusa.mesesRestantes <= 0) {
        delete next.pgr.penalidadeOpiniaoRecusa;
      }
    }
  }

  // 7.6.5 Inteligência Autônoma da Oposição Partidária (Fase 6)
  // Se a aprovação presidencial estiver baixa (< 40%) e a economia em crise (inflação >= 5.5% ou desemprego >= 9%),
  // os partidos de oposição iniciam discursos de desgaste, obstruem votações e pedem a abertura de CPI.
  const isPopBaixaOposicao = next.popularidade.geral < 40;
  const isEconCriseOposicao = (next.economia?.inflation || 0) >= 5.5 || (next.economia?.unemployment || 0) >= 9.0;
  if (isPopBaixaOposicao && isEconCriseOposicao) {
    // Aumenta o clima de CPI modulado pela Resistência de Articulação do Presidente
    const cpiAumento = calculateAdjustedCPIIncrease(12, next);
    next.congresso.climaCPI = Math.min(100, (next.congresso.climaCPI || 0) + cpiAumento);
    
    legislativeNews.push({
      manchete: `📢 ESTRATÉGIA DA OPOSIÇÃO: Em razão da baixa aprovação (${next.popularidade.geral.toFixed(0)}%) e crise econômica, a oposição inicia discursos de desgaste no Congresso e protocola pedido de CPI (+${cpiAumento.toFixed(0)}% Clima CPI)!`,
      jornal: 'Congresso em Foco',
      tipo: 'ruim'
    });
  }

  // 7.7 Simulação de Esquemas de Desvio Ministerial e Inquéritos do MPF / STF
  const desviosResult = simularDesviosMensais(next);
  Object.assign(next, desviosResult.updatedState);
  legislativeNews.push(...desviosResult.noticias);

  const inqueritosResult = processarInqueritosMensais(next);
  Object.assign(next, inqueritosResult.updatedState);
  legislativeNews.push(...inqueritosResult.noticias);

  // 7.8 Desgaste de Popularidade Escalonado por Ministros Sob Investigação / Escândalo Ativo
  // A penalidade escala a cada mês que o ministro for mantido no cargo, e é DOBRADA se for do partido do presidente!
  // O Pragmatismo do Presidente amortece a perda de aprovação durante crises e escândalos de governo.
  const ministrosInvestigados = next.ministros.filter(
    m => m.nome !== 'A Definir' && (m.sobInvestigacaoMPF || (next.inqueritosMPF || []).some(inq => inq.ministerioId === m.id && inq.status === 'em_investigacao'))
  );

  if (ministrosInvestigados.length > 0) {
    let desgasteTotalEscandalo = 0;

    ministrosInvestigados.forEach(m => {
      m.mesesSobEscandalo = (m.mesesSobEscandalo || 1) + 1;
      const meses = m.mesesSobEscandalo;

      // Penalidade progressiva base: escala com o tempo em que o ministro é mantido (ex: 1.0, 1.5, 2.0, 2.5, 3.0... até teto de 5.0)
      let penalidadeBase = Math.min(5.0, 1.0 + (meses - 1) * 0.5);

      // Descobrir se o ministro pertence ao mesmo partido do presidente
      const depCorrespondente = next.deputados.find(d => d.nome === m.nome);
      const partidoMinistro = depCorrespondente ? depCorrespondente.partidoId : '';
      const isMesmoPartidoPres = partidoMinistro && (
        partidoMinistro.toLowerCase() === next.presidente.partido.toLowerCase() ||
        (next.partidos.find(p => p.id.toLowerCase() === partidoMinistro.toLowerCase())?.sigla.toLowerCase() === next.presidente.partido.toLowerCase())
      );

      // Se o ministro for do mesmo partido que o do presidente, essa penalidade é DOBRADA!
      if (isMesmoPartidoPres) {
        penalidadeBase *= 2.0;
      }

      desgasteTotalEscandalo += penalidadeBase;

      if (meses % 2 === 0) {
        legislativeNews.push({
          manchete: `📉 PRESSÃO POPULAR (${meses} meses de escândalo): Manutenção de ${m.nome} no ${m.pasta} sangra popularidade do Planalto (-${penalidadeBase.toFixed(1)}% este mês)${isMesmoPartidoPres ? ' [DOBRADO: Partido Presidencial]' : ''}!`,
          jornal: 'O Globo',
          tipo: 'ruim'
        });
      }
    });

    // Amortecimento pragmático de perda de popularidade e atenuação da rejeição por integridade
    const desgasteAjustado = applyScandalPopularityLoss(desgasteTotalEscandalo, next);
    const { nationalRejectionDampener } = evaluateIntegrityCampaign(next);
    const rejeicaoIncr = Number((desgasteAjustado * nationalRejectionDampener).toFixed(1));

    next.popularidade.geral = Math.max(5, Number((next.popularidade.geral - desgasteAjustado).toFixed(1)));
    next.popularidade.rejeicao = Math.min(95, Number((next.popularidade.rejeicao + rejeicaoIncr).toFixed(1)));
  }

  // 7.9 Desgaste de Popularidade por Ministros com Tag "Acusado de Roubo" no Governo
  const ministrosAcusados = next.ministros.filter(m => m.nome !== 'A Definir' && m.tagAcusadoRoubo);
  if (ministrosAcusados.length > 0) {
    const rawDesgaste = ministrosAcusados.length * 1.5;
    const desgaste = applyScandalPopularityLoss(rawDesgaste, next);
    const { nationalRejectionDampener } = evaluateIntegrityCampaign(next);
    const rejeicaoIncr = Number((desgaste * nationalRejectionDampener).toFixed(1));

    next.popularidade.geral = Math.max(5, Number((next.popularidade.geral - desgaste).toFixed(1)));
    next.popularidade.rejeicao = Math.min(95, Number((next.popularidade.rejeicao + rejeicaoIncr).toFixed(1)));
  }

  // 8. Generate dynamic events and crises based on role, triggers, and scheduled chains
  const stateWithEvents = evaluateAndTriggerMonthlyEvents(next);
  next.decisoesPendentes = stateWithEvents.decisoesPendentes || [];
  next.eventosAgendados = stateWithEvents.eventosAgendados || [];
  next.eventosAtivosFlags = stateWithEvents.eventosAtivosFlags || [];
  next.eventosConcluidos = stateWithEvents.eventosConcluidos || [];

  // Se houver evento disparado, abre imediatamente no popup de deliberação
  if (next.decisoesPendentes && next.decisoesPendentes.length > 0) {
    next.eventoAtivoPopup = next.decisoesPendentes[0];
  } else {
    next.eventoAtivoPopup = null;
  }

  // 9. Social Feed & News generation with Authentic Social Sector Voices
  next.feedSocial = generateSocialFeed(next);
  const baseNews = generateNews(next);
  next.noticiasRecentes = curateAndDeduplicateNews([...legislativeNews, ...baseNews]);

  // 10. Check Game Over / Victory Conditions & Impeachment Rules
  let promisesScore = 0;
  let fulfilledCount = 0;
  let promiseDestaques: string[] = [];

  if (next.mes >= 48 && next.promessas) {
    next.promessas.forEach(p => {
      const evaluation = evaluatePromise(p, next);

      if (evaluation.isMet) {
        fulfilledCount++;
        promisesScore += 300;
        p.cumprida = true;
        promiseDestaques.push(`Cumpriu a promessa: ${p.titulo}`);
      } else {
        p.cumprida = false;
        promiseDestaques.push(`Falhou na promessa: ${p.titulo}`);
      }
    });
  }

  // --- IMPEACHMENT MECHANICS ---
  const congressoAprov = next.congresso.governabilidade;
  const popularAprov = next.popularidade.geral;

  if (!next.processoImpeachment) {
    next.processoImpeachment = {
      aberto: false,
      d6Abertura: 0,
      d12Votacao: 0,
      mesesTotais: 0,
      mesesRestantes: 0,
      mesAbertura: 0
    };
  }

  if (next.processoImpeachment.aberto) {
    // Check if recovery target reached (>= 60% in BOTH Congress & Popular approval)
    if (congressoAprov >= 60 && popularAprov >= 60) {
      next.processoImpeachment.aberto = false;
      next.congresso.riscoImpeachment = Math.max(10, next.congresso.riscoImpeachment - 40);
      next.noticiasRecentes.unshift({
        manchete: `✅ PROCESSO DE IMPEACHMENT ARQUIVADO! O governo recuperou a aprovação no Congresso (${congressoAprov.toFixed(0)}%) e na opinião pública (${popularAprov.toFixed(0)}%), atingindo os 60% exigidos!`,
        jornal: 'Agência Brasil',
        tipo: 'boa'
      });
    } else {
      // Countdown decreases by 1 month
      next.processoImpeachment.mesesRestantes -= 1;

      if (next.processoImpeachment.mesesRestantes <= 0) {
        // TIME EXPIRED: IMPEACHMENT VOTE APPROVED!
        if (next.vicePresident) {
          // Dynamic Succession!
          const oldPresName = `${next.presidente.nome} ${next.presidente.sobrenome}`;
          const newPres = next.vicePresident;
          
          next.presidente = {
            nome: newPres.nome,
            sobrenome: newPres.sobrenome,
            partido: newPres.partido,
            ideologia: newPres.ideologia,
            slogan: `Governo de Conciliação - Gestão ${newPres.nome}`,
            foto: `/photos/${newPres.nome.toLowerCase()}_${newPres.sobrenome.toLowerCase()}.jpg`,
            idade: 55,
            profissao: 'Professor de Direito Constitucional',
            corPele: 'branca',
            genero: 'masculino',
            reputacao: newPres.traco,
            traits: [newPres.traco.toLowerCase()]
          };

          // Cabinet alignment changes: Vice's party is now the main ruling party
          next.partidos.forEach(p => {
            if (p.sigla === newPres.partido) {
              p.lealdade = Math.min(100, p.lealdade + 35);
              p.posicaoAtual = 'base';
            }
          });

          // Empty the Vice President slot or nominate a new transition Vice
          next.vicePresident = {
            nome: 'Michel',
            sobrenome: 'Temerino',
            partido: 'MDB',
            ideologia: 'centro',
            traco: 'Articulador',
            apoioCongressoBonus: 12,
            apoioRegiaoId: 'sudeste',
            apoioRegiaoBonus: 10,
            lealdade: 80,
            descricao: 'Liderança histórica do Parlamento, mestre no presidencialismo de coalizão.'
          };

          next.processoImpeachment.aberto = false;
          next.congresso.riscoImpeachment = 20;

          next.noticiasRecentes.unshift({
            manchete: `🚨 IMPEACHMENT CONCLUÍDO: ${oldPresName} perde o mandato presidencial! Vice-Presidente ${newPres.nome} ${newPres.sobrenome} assume o cargo em posse solene no Congresso!`,
            jornal: 'Jornal do Senado',
            tipo: 'ruim'
          });

          next.noticiasRecentes.unshift({
            manchete: `🇧🇷 BRASIL SOB NOVA DIREÇÃO: Presidente ${newPres.nome} assume o Palácio do Planalto e promete unificar a nação.`,
            jornal: 'G1 Política',
            tipo: 'boa'
          });

          if (!next.historyLog) next.historyLog = [];
          next.historyLog.unshift(`🚨 SUCESSÃO CONSTITUCIONAL: Impeachment decretado para o antigo Presidente. Vice ${newPres.nome} ${newPres.sobrenome} foi empossado como Chefe de Estado.`);
        } else {
          next.statusJogo = 'impeachment';
          next.resultadoFinal = {
            pontuacao: Math.max(100, Math.round(next.popularidade.geral * 5 + next.economia.pibGrowth * 20)),
            tituloConquistado: 'Impeachmado pelo Congresso Nacional',
            motivoFim: `O prazo de ${next.processoImpeachment.mesesTotais} mês(es) se esgotou e o Plenário aprovou o Impeachment! O governo não alcançou os 60% de aprovação no Congresso (${congressoAprov.toFixed(0)}%) e na População (${popularAprov.toFixed(0)}%).`,
            destaques: [
              `Mandato cassado no Mês ${next.mes}`,
              `Aprovação no Congresso: ${congressoAprov.toFixed(0)}% (Necessário: 60%)`,
              `Aprovação Popular: ${popularAprov.toFixed(0)}% (Necessário: 60%)`
            ]
          };
          next.noticiasRecentes.unshift({
            manchete: `🚨 URGENTE: CONGRESSO APROVA IMPEACHMENT DO PRESIDENTE DA REPÚBLICA! Mandato encerrado!`,
            jornal: 'Jornal Nacional',
            tipo: 'ruim'
          });
        }
      } else {
        // Still pending countdown
        next.noticiasRecentes.unshift({
          manchete: `⚠️ IMPEACHMENT EM ANDAMENTO: Faltam ${next.processoImpeachment.mesesRestantes} mês(es) para a votação final no Plenário! Suba a aprovação no Congresso (${congressoAprov.toFixed(0)}%) e População (${popularAprov.toFixed(0)}%) para 60%!`,
          jornal: 'Folha de S.Paulo',
          tipo: 'ruim'
        });
      }
    }
  } else {
    // Check for Extreme Crisis Impeachment trigger (Fase 6):
    // Se a aprovação popular cair abaixo de 20% e houver pelo menos uma condenação no STF (julgado_condenado),
    // a oposição abre sumariamente o pedido de impeachment sem sorteio / deterministicamente.
    const hasSTFCondemnation = (next.inqueritosMPF || []).some(inq => inq.status === 'julgado_condenado');
    const isCriseExtrema = popularAprov < 20 && hasSTFCondemnation;

    if (isCriseExtrema) {
      const d12RollVotacao = Math.floor(Math.random() * 8) + 3; // 3 a 10 meses
      next.processoImpeachment = {
        aberto: true,
        d6Abertura: 1, // automatic opening
        d12Votacao: d12RollVotacao,
        mesesTotais: d12RollVotacao,
        mesesRestantes: d12RollVotacao,
        mesAbertura: next.mes
      };
      next.congresso.riscoImpeachment = 100;
      next.noticiasRecentes.unshift({
        manchete: `🔥 CRISE INSTITUCIONAL MÁXIMA: Diante de condenação de ex-membro do governo pelo STF e popularidade presidencial sob colapso (< 20%), a oposição abre processo sumário de Impeachment! Votação marcada para daqui a ${d12RollVotacao} meses.`,
        jornal: 'Metrópoles',
        tipo: 'ruim'
      });
    } else if (congressoAprov < 50 && popularAprov < 50) {
      // Roll 1D6 for chance of opening com Resistência de Articulação Presidencial
      const d6RollImpeachment = Math.floor(Math.random() * 6) + 1;
      const { impeachmentResistanceMultiplier } = evaluateArticulationCongress(next);
      const baseThreshold = (next.vicePresident && next.vicePresident.lealdade < 50) ? 4 : 3;
      const openedThreshold = Math.max(1, Math.round(baseThreshold / impeachmentResistanceMultiplier));
      
      if (d6RollImpeachment < openedThreshold) {
        // OPEN IMPEACHMENT! (Roll 1-2 or 1-3 if Vice conspirator)
        const d12RollVotacao = Math.floor(Math.random() * 12) + 1;
        next.processoImpeachment = {
          aberto: true,
          d6Abertura: d6RollImpeachment,
          d12Votacao: d12RollVotacao,
          mesesTotais: d12RollVotacao,
          mesesRestantes: d12RollVotacao,
          mesAbertura: next.mes
        };
        next.congresso.riscoImpeachment = 90;
        next.noticiasRecentes.unshift({
          manchete: `⚡ URGENTE: PROCESSO DE IMPEACHMENT ABERTO NO CONGRESSO! Aprovação caiu abaixo de 50% (Sorteio: ${d6RollImpeachment} < ${openedThreshold}). Votação do impeachment em ${d12RollVotacao} mês(es) (D12: ${d12RollVotacao}). Suba a aprovação no Congresso e População para 60%!`,
          jornal: 'G1 Política',
          tipo: 'ruim'
        });
      } else {
        // D6 >= 3, not opened this month
        next.noticiasRecentes.unshift({
          manchete: `🎲 RISCO DE IMPEACHMENT: Aprovação no Congresso (${congressoAprov.toFixed(0)}%) e Popular (${popularAprov.toFixed(0)}%) estão abaixo de 50%, mas o pedido foi engavetado este mês (Sorteio rolado: ${d6RollImpeachment} ≥ 3).`,
          jornal: 'O Globo',
          tipo: 'ruim'
        });
      }
    }
  }

  const mandatoAtual = next.mandatoAtual || 1;
  const mesFimMandato = mandatoAtual === 1 ? 48 : 96;

  if (next.statusJogo !== 'impeachment' && next.mes >= mesFimMandato) {
    if (mandatoAtual === 1) {
      next.statusJogo = 'aguardando_reeleicao';
      // Gerar adversário
      const oponentes = [
        { nome: 'Governador', sobrenome: 'da Oposição', partido: 'PSDB', ideologia: 'centro' as any, reputacao: 'Moderado', forcaEleitoral: 45 },
        { nome: 'Senador', sobrenome: 'Radical', partido: 'PSOL', ideologia: 'esquerda' as any, reputacao: 'Idealista', forcaEleitoral: 35 },
        { nome: 'Empresário', sobrenome: 'Nacional', partido: 'NOVO', ideologia: 'direita' as any, reputacao: 'Pragmático', forcaEleitoral: 40 },
        { nome: 'Líder', sobrenome: 'Sindical', partido: 'PT', ideologia: 'esquerda' as any, reputacao: 'Carismático', forcaEleitoral: 42 }
      ];
      next.reeleicaoAdversario = oponentes[Math.floor(Math.random() * oponentes.length)];
    } else {
      // Fim do 2º Mandato
      next.statusJogo = 'mandato_cumprido';
      next.resultadoFinal = {
        pontuacao: Math.round(next.popularidade.geral * 15 + next.economia.pibGrowth * 40) + promisesScore,
        tituloConquistado: 'Estadista Bicampeão (2 Mandatos)',
        motivoFim: 'Você cumpriu seus 8 anos no Palácio do Planalto, esgotando o limite constitucional de reeleições!',
        destaques: [
          '8 anos completos de mandato',
          `PIB final: ${next.economia.pibGrowth}%`,
          `Aprovação popular final: ${next.popularidade.geral}%`,
          ...promiseDestaques
        ]
      };
    }
  }

  // Processa mecânica de Prefeitos e Pontos de Poder da Macrorregião
  const stateWithPrefeitos = processarViradaMesPrefeitos(next);

  // Processa mecânica de Governança Estadual (Governador: Termômetro Prefeitos, Crise e Planalto)
  const stateWithGovernadores = stateWithPrefeitos.cargoJogavel === 'GOVERNADOR' 
    ? processarCicloGovernancaEstadual(stateWithPrefeitos) 
    : stateWithPrefeitos;

  return stateWithGovernadores;
}

export function generateGovernorSocialFeed(state: GameState): SocialPost[] {
  const posts: SocialPost[] = [];
  const gov = state.jogadorGovernador;
  const estado = gov?.estado || 'São Paulo';
  const uf = gov?.uf || state.localidadeId || 'SP';
  const govNome = gov?.nome || 'Governador';
  const caixa = gov?.caixaEstadualMi ?? 450;
  const aprov = gov?.aprovacaoLocal ?? 65;

  // 1. Setor Produtivo & Indústria Regional
  if (caixa >= 350) {
    posts.push({
      id: `post_${Date.now()}_gov_ind_pos`,
      autor: `Federação das Indústrias (${uf})`,
      arroba: `@industria_${uf.toLowerCase()}`,
      avatar: '🏭',
      conteudo: `Equilíbrio fiscal e investimentos estaduais em ${estado} geram previsibilidade e atraem novos parques fabris para o interior e capital!`,
      curtidas: '19.4k',
      retweets: '3.8k',
      horario: 'Há 12 min',
      tipo: 'apoio'
    });
  } else {
    posts.push({
      id: `post_${Date.now()}_gov_ind_neg`,
      autor: `Associação Comercial Estadual (${uf})`,
      arroba: `@comercio_${uf.toLowerCase()}`,
      avatar: '📉',
      conteudo: `Alerta fiscal no Estado de ${estado}. Setor produtivo defende desregulamentação e cortes de taxas para reaquecer o comércio.`,
      curtidas: '22.1k',
      retweets: '5.3k',
      horario: 'Há 20 min',
      tipo: 'critica'
    });
  }

  // 2. Movimento Municipalista / Prefeitos
  if (!gov?.emCrisePolitica) {
    posts.push({
      id: `post_${Date.now()}_gov_pref_pos`,
      autor: `Associação de Municípios de ${estado}`,
      arroba: `@municipios_${uf.toLowerCase()}`,
      avatar: '🤝',
      conteudo: `Repasses de ICMS em dia e convênios liberados pelo Palácio do Governo. Parceria essencial entre o Governador ${govNome} e os municípios!`,
      curtidas: '15.8k',
      retweets: '2.9k',
      horario: 'Há 35 min',
      tipo: 'apoio'
    });
  } else {
    posts.push({
      id: `post_${Date.now()}_gov_pref_neg`,
      autor: `Frente de Prefeitos do Interior`,
      arroba: `@prefeitos_interior`,
      avatar: '⚠️',
      conteudo: `Prefeitos cobram audiência imediata no Palácio dos Bandeirantes/Governo para destravar obras paradas e convênios na saúde regional.`,
      curtidas: '31.2k',
      retweets: '8.4k',
      horario: 'Há 40 min',
      tipo: 'critica'
    });
  }

  // 3. Servidores Públicos & Forças de Segurança
  if (aprov >= 55) {
    posts.push({
      id: `post_${Date.now()}_gov_serv_pos`,
      autor: `Polícia & Servidores Públicos (${uf})`,
      arroba: `@servidores_${uf.toLowerCase()}`,
      avatar: '🛡️',
      conteudo: `Salários rigorosamente em dia, investimento em viaturas e tecnologia. A gestão de ${estado} fortalece a segurança pública!`,
      curtidas: '27.6k',
      retweets: '6.1k',
      horario: 'Há 50 min',
      tipo: 'apoio'
    });
  } else {
    posts.push({
      id: `post_${Date.now()}_gov_serv_neg`,
      autor: `Sindicato dos Servidores do Estado`,
      arroba: `@sindicato_estadual`,
      avatar: '🚩',
      conteudo: `Servidores da educação e saúde estadual de ${estado} exigem valorização dos planos de carreira e modernização das unidades.`,
      curtidas: '34.9k',
      retweets: '9.7k',
      horario: 'Há 1 hora',
      tipo: 'critica'
    });
  }

  // 4. Cidadão Regional
  posts.push({
    id: `post_${Date.now()}_gov_cid`,
    autor: `Cidadão do Interior (${uf})`,
    arroba: `@cidadao_${uf.toLowerCase()}`,
    avatar: '🚗',
    conteudo: `Obras nas rodovias estaduais e atendimento no hospital regional melhorando. Vale a pena acompanhar o ritmo de ${estado}!`,
    curtidas: '12.3k',
    retweets: '1.9k',
    horario: 'Há 1 hora e meia',
    tipo: 'apoio'
  });

  return posts;
}

export function generateMayorSocialFeed(state: GameState): SocialPost[] {
  const posts: SocialPost[] = [];
  const pref = state.jogadorPrefeito;
  const muniNome = pref?.municipioNome || state.municipioNome || 'Seu Município';
  const uf = pref?.uf || 'SP';
  const prefNome = pref?.nome || 'Prefeito';
  const aprov = pref?.aprovacaoLocal ?? 60;
  const pp = state.pontosPoder ?? pref?.pontosPoder ?? 75;

  // 1. Comércio Local & Empresários do Bairro
  posts.push({
    id: `post_${Date.now()}_pref_com`,
    autor: `CDL & Comércio de ${muniNome}`,
    arroba: `@comercio_${muniNome.toLowerCase().replace(/\s+/g, '_')}`,
    avatar: '🛍️',
    conteudo: `Ruas do centro e dos bairros limpas e iluminadas. O comércio de ${muniNome} sente o impacto positivo nas vendas!`,
    curtidas: '14.2k',
    retweets: '2.5k',
    horario: 'Há 10 min',
    tipo: 'apoio'
  });

  // 2. Associação de Moradores de Bairro
  if (aprov >= 55) {
    posts.push({
      id: `post_${Date.now()}_pref_bairro_pos`,
      autor: `Associação de Moradores dos Bairros`,
      arroba: `@moradores_${muniNome.toLowerCase().replace(/\s+/g, '_')}`,
      avatar: '🏡',
      conteudo: `Mutirão de recapeamento e iluminação de LED chegou na nossa comunidade. A gestão do Prefeito ${prefNome} está presente nas ruas!`,
      curtidas: '38.6k',
      retweets: '8.2k',
      horario: 'Há 25 min',
      tipo: 'apoio'
    });
  } else {
    posts.push({
      id: `post_${Date.now()}_pref_bairro_neg`,
      autor: `Voz Comunitária de ${muniNome}`,
      arroba: `@voz_comunidade`,
      avatar: '🚜',
      conteudo: `Moradores cobram a Prefeitura por reformas urgentes nas calçadas e mais remédios no postinho da quebrada. Queremos ação rápida!`,
      curtidas: '41.3k',
      retweets: '11.8k',
      horario: 'Há 30 min',
      tipo: 'critica'
    });
  }

  // 3. Saúde & Educação Municipal
  posts.push({
    id: `post_${Date.now()}_pref_saude`,
    autor: `Coletivo de Professores & Saúde (${muniNome})`,
    arroba: `@servidores_${muniNome.toLowerCase().replace(/\s+/g, '_')}`,
    avatar: '🏥',
    conteudo: `Equipes de saúde da família e creches municipais mobilizadas no atendimento à população de ${muniNome}.`,
    curtidas: '18.7k',
    retweets: '3.6k',
    horario: 'Há 45 min',
    tipo: 'noticia'
  });

  // 4. Articulação Regional & Morador Local
  posts.push({
    id: `post_${Date.now()}_pref_cons`,
    autor: `Diário dos Bairros (${muniNome})`,
    arroba: `@diario_${muniNome.toLowerCase().replace(/\s+/g, '_')}`,
    avatar: '⭐',
    conteudo: `Prefeitura avança na integração macrorregional e soma ${pp} Pontos de Poder na articulação política municipal!`,
    curtidas: '21.5k',
    retweets: '4.7k',
    horario: 'Há 1 hora',
    tipo: 'apoio'
  });

  return posts;
}

function generateSocialFeed(state: GameState): SocialPost[] {
  if (state.cargoJogavel === 'PREFEITO') {
    return generateMayorSocialFeed(state);
  }
  if (state.cargoJogavel === 'GOVERNADOR') {
    return generateGovernorSocialFeed(state);
  }

  const posts: SocialPost[] = [];
  const presName = state.presidente.nome;

  // 1. Tweet do Estrato Rico ou Mercado
  if (state.popularidade.classes.classe_ab > 60) {
    posts.push({
      id: `post_${Date.now()}_ab_pos`,
      autor: 'Faria Lima Journal',
      arroba: '@farialima_invest',
      avatar: '💼',
      conteudo: `Investidores elogiam política fiscal e previsibilidade institucional. Superávit em R$ ${state.economia.superavitDeficit} Bi e confiança empresarial aquecida!`,
      curtidas: '24.2k',
      retweets: '4.8k',
      horario: 'Há 5 min',
      tipo: 'apoio'
    });
  } else if (state.popularidade.classes.classe_ab < 40) {
    posts.push({
      id: `post_${Date.now()}_ab_neg`,
      autor: 'Clube dos Empresários & Mercado',
      arroba: '@capital_brasil',
      avatar: '📉',
      conteudo: `Alíquota tributária em ${state.aliquotaImposto}% e risco fiscal sufocam investimentos privados. Precisamos de corte de despesas urgentes!`,
      curtidas: '31.5k',
      retweets: '7.2k',
      horario: 'Há 10 min',
      tipo: 'critica'
    });
  }

  // 2. Tweet da Classe Média
  if (state.popularidade.classes.classe_c > 55) {
    posts.push({
      id: `post_${Date.now()}_c_pos`,
      autor: 'Cidadão de Classe Média',
      arroba: '@classe_media_br',
      avatar: '🚗',
      conteudo: `Desemprego controlado em ${state.economia.unemployment}% e comércio movimentado no fim de semana. Dá para respirar melhor neste mês!`,
      curtidas: '18.9k',
      retweets: '3.4k',
      horario: 'Há 18 min',
      tipo: 'apoio'
    });
  } else {
    posts.push({
      id: `post_${Date.now()}_c_neg`,
      autor: 'Família Trabalhadora',
      arroba: '@brasileiro_comum',
      avatar: '🛒',
      conteudo: `Taxa Selic a ${state.economia.selic}% e gasolina cara pesam no bolso da classe média. Financiamento de carro e casa própria virou sonho impossível!`,
      curtidas: '45.1k',
      retweets: '12.4k',
      horario: 'Há 25 min',
      tipo: 'critica'
    });
  }

  // 3. Tweet da Classe Pobre / Base Popular
  if (state.popularidade.classes.classe_de > 55) {
    posts.push({
      id: `post_${Date.now()}_de_pos`,
      autor: 'Voz da Periferia',
      arroba: '@vozdaperiferia_oficial',
      avatar: '🏠',
      conteudo: `Programas sociais em dia e comida mais barata na feira comunitária. O governo ${presName} está olhando para quem mais precisa!`,
      curtidas: '52.7k',
      retweets: '14.1k',
      horario: 'Há 30 min',
      tipo: 'apoio'
    });
  } else {
    posts.push({
      id: `post_${Date.now()}_de_neg`,
      autor: 'Dona Maria do Bairro',
      arroba: '@donamaria_comunidade',
      avatar: '🍲',
      conteudo: `O preço do botijão de gás e da cesta básica tá um absurdo com inflação a ${state.economia.inflation}%. O povo da favela não come planilha da Fazenda!`,
      curtidas: '67.3k',
      retweets: '19.8k',
      horario: 'Há 35 min',
      tipo: 'critica'
    });
  }

  // 4. Setor Operários / Sindicatos
  if (state.popularidade.grupos.operarios > 55) {
    posts.push({
      id: `post_${Date.now()}_operarios`,
      autor: 'Sindicato dos Metalúrgicos & Operários',
      arroba: '@operarios_unidos',
      avatar: '🏭',
      conteudo: `Produção industrial em alta e valorização dos direitos dos trabalhadores do chão de fábrica. A classe operária apoia o desenvolvimento nacional!`,
      curtidas: '28.4k',
      retweets: '6.9k',
      horario: 'Há 45 min',
      tipo: 'apoio'
    });
  } else {
    posts.push({
      id: `post_${Date.now()}_operarios_crit`,
      autor: 'Central dos Trabalhadores',
      arroba: '@centrais_sindicais',
      avatar: '🚩',
      conteudo: `Trabalhadores fabris e de aplicativos exigem reajuste real e melhores condições de trabalho. Alerta de greve geral se não houver diálogo!`,
      curtidas: '36.2k',
      retweets: '11.5k',
      horario: 'Há 50 min',
      tipo: 'critica'
    });
  }

  // 5. Setor Professores / Educadores
  if (state.popularidade.grupos.professores > 55) {
    posts.push({
      id: `post_${Date.now()}_prof`,
      autor: 'Associação Nacional dos Professores',
      arroba: '@professores_brasil',
      avatar: '🎓',
      conteudo: `Piso salarial da educação cumprido e verbas de pesquisa garantidas para as universidades federais. Vitória da ciência e da educação pública!`,
      curtidas: '33.1k',
      retweets: '9.2k',
      horario: 'Há 1 hora',
      tipo: 'apoio'
    });
  } else {
    posts.push({
      id: `post_${Date.now()}_prof_crit`,
      autor: 'Frente em Defesa da Educação',
      arroba: '@educacao_em_luta',
      avatar: '📚',
      conteudo: `Cortes orçamentários nas escolas públicas e falta de reajuste do piso do magistério geram indignação nos colégios e universidades!`,
      curtidas: '41.0k',
      retweets: '13.7k',
      horario: 'Há 1 hora',
      tipo: 'critica'
    });
  }

  // 6. Setor Advogados / Juristas
  if (state.popularidade.grupos.advogados > 55) {
    posts.push({
      id: `post_${Date.now()}_adv`,
      autor: 'Boletim do Mundo Jurídico',
      arroba: '@direito_em_foco',
      avatar: '⚖️',
      conteudo: `Advogados e juristas destacam harmonia entre Planalto e Suprema Corte (${state.stf.climaHarmonia}%). Respeito à Constituição e segurança aos negócios.`,
      curtidas: '19.4k',
      retweets: '4.1k',
      horario: 'Há 2 horas',
      tipo: 'apoio'
    });
  } else {
    posts.push({
      id: `post_${Date.now()}_adv_crit`,
      autor: 'Observatório Constitucional',
      arroba: '@juristas_alerta',
      avatar: '⚖️',
      conteudo: `Instabilidade institucional e atritos entre Poderes preocupam a advocacia e magistratura. Necessário resguardar o devido processo legal!`,
      curtidas: '22.8k',
      retweets: '5.6k',
      horario: 'Há 2 horas',
      tipo: 'noticia'
    });
  }

  return posts;
}

export function generateGovernorNews(state: GameState) {
  const headlines: Array<{ manchete: string; jornal: string; tipo: 'boa' | 'ruim' | 'neutra' }> = [];
  const gov = state.jogadorGovernador;
  const estado = gov?.estado || 'São Paulo';
  const uf = gov?.uf || state.localidadeId || 'SP';
  const govNome = gov?.nome || 'Governador';
  const caixa = gov?.caixaEstadualMi ?? 450;
  const aprov = gov?.aprovacaoLocal ?? 65;
  const relacaoPres = gov?.relacaoPresidente ?? 50;
  const emCrise = !!gov?.emCrisePolitica;
  const obrasAtivas = (gov?.obrasFederaisAtivas || []).filter(o => !o.concluida);
  const obrasConcluidas = (gov?.obrasFederaisAtivas || []).filter(o => o.concluida);
  const repassesTotais = gov?.historicoRepassesFederaisMi ?? 0;

  // 1. Caixa Estadual & Finanças do Estado
  if (caixa >= 400) {
    headlines.push({
      manchete: `💰 COFRES ESTADUAIS NO AZUL: Tesouro de ${estado} atinge saldo de R$ ${caixa} Mi, garantindo solvência para investimentos e salários em dia.`,
      jornal: `Diário Oficial do Estado de ${estado}`,
      tipo: 'boa'
    });
  } else if (caixa <= 150) {
    headlines.push({
      manchete: `🚨 ALERTA FISCAL NO ESTADO: Caixa de ${estado} cai para R$ ${caixa} Mi. Secretaria da Fazenda estuda contingenciamento de investimentos.`,
      jornal: `Gazeta Financeira de ${estado}`,
      tipo: 'ruim'
    });
  } else {
    headlines.push({
      manchete: `📊 CONTAS DO ESTADO: Executivo de ${estado} opera com equilíbrio orçamentário e saldo de R$ ${caixa} Mi em caixa.`,
      jornal: `Folha do Estado (${uf})`,
      tipo: 'neutra'
    });
  }

  // 2. Obras & Infraestrutura
  if (obrasAtivas.length > 0) {
    const obraDestaque = obrasAtivas[0];
    headlines.push({
      manchete: `🏗️ GRANDES OBRAS EM ${uf.toUpperCase()}: Governo Estadual fiscaliza avanço da obra "${obraDestaque.nome}" (Orçamento: R$ ${obraDestaque.valorMi} Mi).`,
      jornal: `Correio do Interior (${uf})`,
      tipo: 'boa'
    });
  } else if (obrasConcluidas.length > 0) {
    headlines.push({
      manchete: `✅ INFRAESTRUTURA CONCLUÍDA: Governo de ${estado} entrega ${obrasConcluidas.length} obra(s) estratégica(s) e amplia malha viária e saneamento.`,
      jornal: `A Tribuna Estadual`,
      tipo: 'boa'
    });
  } else {
    headlines.push({
      manchete: `🛣️ LOGÍSTICA & TRANSPORTE: Secretaria de Infraestrutura de ${estado} planeja novo pacote de concessões e obras rodoviárias.`,
      jornal: `A Tribuna Estadual`,
      tipo: 'neutra'
    });
  }

  // 3. Termômetro dos Prefeitos & Relação Municipalista
  if (emCrise) {
    headlines.push({
      manchete: `🚨 TENSÃO COM OS PREFEITOS: Associação de Municípios de ${estado} protesta contra atrasos e cobra audiência urgente no Palácio do Governo!`,
      jornal: `Folha do Estado (${uf})`,
      tipo: 'ruim'
    });
  } else {
    headlines.push({
      manchete: `🤝 PACTO MUNICIPALISTA: Prefeitos da capital e do interior elogiam repasses constitucionais e diálogo com o Governador ${govNome}.`,
      jornal: `Gazeta dos Municípios (${uf})`,
      tipo: 'boa'
    });
  }

  // 4. Relação com o Palácio do Planalto & Brasília
  if (relacaoPres >= 55) {
    headlines.push({
      manchete: `🏛️ ARTICULAÇÃO COM BRASÍLIA: Alinhamento entre o Governador ${govNome} e o Planalto assegura repasses federais recordes para ${estado}.`,
      jornal: 'Agência Brasil / Voz dos Estados',
      tipo: 'boa'
    });
  } else if (relacaoPres <= 40) {
    headlines.push({
      manchete: `⚠️ ATRITO FEDERATIVO: Bancada de ${estado} no Congresso cobra celeridade do Planalto na liberação de recursos de convênios para o Estado.`,
      jornal: 'Poder360 - Federação',
      tipo: 'ruim'
    });
  } else {
    headlines.push({
      manchete: `🏛️ DIÁLOGO INSTITUCIONAL: Governo de ${estado} mantém relação técnica com a União, somando R$ ${repassesTotais} Mi em convênios federais.`,
      jornal: 'Valor Econômico - Estados',
      tipo: 'neutra'
    });
  }

  // 5. Assembleia Legislativa do Estado
  headlines.push({
    manchete: `📜 ASSEMBLEIA LEGISLATIVA (${uf}): Deputados estaduais debatem projetos de incentivo fiscal e votam o orçamento do Estado de ${estado}.`,
    jornal: `Diário da Assembleia Legislativa (${uf})`,
    tipo: 'neutra'
  });

  // 6. Popularidade e Opinião Pública Estadual
  if (aprov >= 55) {
    headlines.push({
      manchete: `🗳️ AVALIAÇÃO DO GOVERNO: Pesquisa aponta ${aprov.toFixed(0)}% de aprovação da gestão do Governador ${govNome} em todo o Estado de ${estado}.`,
      jornal: `Instituto Regional de Opinião (${uf})`,
      tipo: 'boa'
    });
  } else {
    headlines.push({
      manchete: `📉 PRESSÃO POPULAR: Aprovação estadual recua para ${aprov.toFixed(0)}%; eleitores cobram reforço na saúde regional e segurança pública.`,
      jornal: `Folha do Estado (${uf})`,
      tipo: 'ruim'
    });
  }

  // 7. Segurança Pública & Serviços
  headlines.push({
    manchete: `🛡️ SEGURANÇA INTEGRADA: Forças policiais de ${estado} intensificam operações regionais e reforçam o policiamento no interior e litoral.`,
    jornal: `Jornal da Cidade (${uf})`,
    tipo: 'boa'
  });

  return headlines;
}

export function generateMayorNews(state: GameState) {
  const headlines: Array<{ manchete: string; jornal: string; tipo: 'boa' | 'ruim' | 'neutra' }> = [];
  const pref = state.jogadorPrefeito;
  const muniNome = pref?.municipioNome || state.municipioNome || 'Seu Município';
  const uf = pref?.uf || 'SP';
  const macroNome = pref?.macrorregiaoNome || state.macrorregiaoNome || 'Sudeste';
  const prefNome = pref?.nome || 'Prefeito';
  const aprov = pref?.aprovacaoLocal ?? 60;
  const pp = state.pontosPoder ?? pref?.pontosPoder ?? 75;
  const reputacaoRegional = pref?.reputacaoRegional ?? 65;

  // 1. Zeladoria Urbana e Serviços Municipais
  headlines.push({
    manchete: `🚜 ZELADORIA E OBRAS: Prefeitura de ${muniNome} intensifica mutirões de recapeamento asfáltico, iluminação em LED e limpeza nos bairros.`,
    jornal: `Gazeta Municipal de ${muniNome}`,
    tipo: 'boa'
  });

  // 2. Saúde e Educação Municipal
  headlines.push({
    manchete: `🏥 REDE DE ATENDIMENTO: Unidades Básicas de Saúde (UBS) e creches de ${muniNome} recebem novos investimentos e reformas estruturais.`,
    jornal: `Diário da Cidade (${uf})`,
    tipo: 'boa'
  });

  // 3. Pontos de Poder e Articulação Política
  if (pp >= 70) {
    headlines.push({
      manchete: `⭐ FORÇA POLÍTICA NO PAÇO: Prefeito ${prefNome} consolida ${pp} Pontos de Poder (PP) e garante governabilidade sólida com a base de vereadores.`,
      jornal: `A Voz do Município`,
      tipo: 'boa'
    });
  } else if (pp <= 30) {
    headlines.push({
      manchete: `⚠️ ARTICULAÇÃO EM BAIXA: Gabinete do Prefeito enfrenta escassez de capital político (${pp} PP) para aprovar matérias controversas.`,
      jornal: `Tribuna de ${muniNome}`,
      tipo: 'ruim'
    });
  } else {
    headlines.push({
      manchete: `🏛️ ARTICULAÇÃO MUNICIPAL: Prefeito mantém diálogo permanente com lideranças comunitárias e acumula ${pp} Pontos de Poder.`,
      jornal: `A Voz do Município`,
      tipo: 'neutra'
    });
  }

  // 4. Macrorregião e Consórcios Intermunicipais
  if (reputacaoRegional >= 65) {
    headlines.push({
      manchete: `🏆 LIDERANÇA REGIONAL: Prefeito de ${muniNome} desponta como líder no Consórcio de Municípios da Macrorregião ${macroNome}.`,
      jornal: `Tribuna Regional de ${macroNome}`,
      tipo: 'boa'
    });
  } else {
    headlines.push({
      manchete: `🤝 CONSÓRCIO INTERMUNICIPAL: Prefeitos da Macrorregião ${macroNome} debatem projetos conjuntos de transporte e atração de empresas.`,
      jornal: `Boletim Regional dos Municípios`,
      tipo: 'neutra'
    });
  }

  // 5. Câmara Municipal de Vereadores
  headlines.push({
    manchete: `🏛️ CÂMARA MUNICIPAL: Vereadores de ${muniNome} realizam audiência pública sobre o Plano Diretor e incentivos ao comércio local.`,
    jornal: `Jornal da Câmara de ${muniNome}`,
    tipo: 'neutra'
  });

  // 6. Relação com Estado e Verbas
  headlines.push({
    manchete: `🛣️ PARCERIAS ESTADUAIS: Município de ${muniNome} firma novos convênios com o Governo do Estado (${uf}) para obras de drenagem e pavimentação.`,
    jornal: `Folha do Interior (${uf})`,
    tipo: 'boa'
  });

  // 7. Opinião Pública nos Bairros e Comunidades
  if (aprov >= 55) {
    headlines.push({
      manchete: `🗳️ AVALIAÇÃO POPULAR: Pesquisa aponta ${aprov.toFixed(0)}% de aprovação da gestão do Prefeito ${prefNome} entre os moradores de ${muniNome}.`,
      jornal: `Rádio Comunitária de ${muniNome}`,
      tipo: 'boa'
    });
  } else {
    headlines.push({
      manchete: `📉 COBRANÇAS DA POPULAÇÃO: Moradores de bairros periféricos pedem maior agilidade em serviços de zeladoria (Aprovação em ${aprov.toFixed(0)}%).`,
      jornal: `Jornal do Bairro (${muniNome})`,
      tipo: 'ruim'
    });
  }

  return headlines;
}

function generateNews(state: GameState) {
  if (state.cargoJogavel === 'PREFEITO') {
    return generateMayorNews(state);
  }
  if (state.cargoJogavel === 'GOVERNADOR') {
    return generateGovernorNews(state);
  }

  const headlines = [];
  const inf = state.economia.inflation;
  const pib = state.economia.pibGrowth;
  const desemprego = state.economia.unemployment;
  const gov = state.congresso.governabilidade;
  const pop = state.popularidade.geral;
  const selic = state.economia.selic;
  const divida = state.economia.dividaPib;

  // 1. Inflação & Alerta Econômico
  if (inf > 6.0) {
    headlines.push({
      manchete: `🚨 ALERTA INFLACIONÁRIO: IPCA dispara para ${inf.toFixed(1)}%. Analistas alertam que o governo precisa agir com urgência para conter a alta de preços ou a economia entrará em crise!`,
      jornal: 'Valor Econômico',
      tipo: 'ruim' as const
    });
  } else if (inf < 3.5) {
    headlines.push({
      manchete: `📉 INFLAÇÃO CONTROLADA: IPCA cede para ${inf.toFixed(1)}%, trazendo alívio para o orçamento das famílias e cumprindo a meta fiscal.`,
      jornal: 'Estadão',
      tipo: 'boa' as const
    });
  } else {
    headlines.push({
      manchete: `📊 ESTABILIDADE DE PREÇOS: Inflação opera em patamar moderado de ${inf.toFixed(1)}% ao ano, sob monitoramento do Banco Central.`,
      jornal: 'Valor Econômico',
      tipo: 'neutra' as const
    });
  }

  // 2. Juros & Selic
  headlines.push({
    manchete: `💰 TAXA SELIC: Autoridade monetária define taxa básica em ${selic}% ao ano, impactando o custo do crédito e o ritmo dos investimentos produtivos.`,
    jornal: 'Poder360',
    tipo: 'neutra' as const
  });

  // 3. PIB & Emprego
  if (pib >= 3.0) {
    headlines.push({
      manchete: `📈 CRESCIMENTO ACELERADO: PIB avança ${pib.toFixed(1)}% no período, impulsionado por programas de infraestrutura e consumo das famílias.`,
      jornal: 'Agência Brasil',
      tipo: 'boa' as const
    });
  } else {
    headlines.push({
      manchete: `⚠️ ATIVIDADE MODESTA: PIB registra alta de apenas ${pib.toFixed(1)}%, gerando cobranças do setor produtivo por novas reformas estruturais.`,
      jornal: 'O Globo',
      tipo: 'ruim' as const
    });
  }

  headlines.push({
    manchete: `👥 MERCADO DE TRABALHO: Taxa de desemprego se estabiliza em ${desemprego.toFixed(1)}%, refletindo o dinamismo econômico dos setores produtivos.`,
    jornal: 'Correio Braziliense',
    tipo: desemprego <= 7.0 ? ('boa' as const) : ('ruim' as const)
  });

  // 4. Congresso & Leis aguardando sanção
  const leisPendentesSancao = (state.leis || []).filter(l => l.status === 'aguardando_sancao');
  if (leisPendentesSancao.length > 0) {
    headlines.push({
      manchete: `📜 MESA DIRETORA E PLANALTO: O Congresso aprovou ${leisPendentesSancao.length} nova(s) lei(s) que agora dependem da sanção ou veto do Presidente da República!`,
      jornal: 'Diário Oficial do Congresso',
      tipo: 'neutra' as const
    });
  }

  if (gov >= 55) {
    headlines.push({
      manchete: `🏛️ ARTICULAÇÃO POLÍTICA: Governo consolida maioria confortável no Congresso (${gov}% de governabilidade) e aprova pautas prioritárias.`,
      jornal: 'GloboNews',
      tipo: 'boa' as const
    });
  } else {
    headlines.push({
      manchete: `⚠️ CRISE DE ARTICULAÇÃO: Lideranças do Centrão cobram liberação de emendas e impõem resistência ao Planalto (${gov}% de governabilidade).`,
      jornal: 'Poder360',
      tipo: 'ruim' as const
    });
  }

  // 5. Popularidade
  if (pop >= 50) {
    headlines.push({
      manchete: `🗳️ OPINIÃO PÚBLICA: Aprovação do governo atinge ${pop.toFixed(0)}% nas pesquisas, fortalecendo a base social do mandato.`,
      jornal: 'Folha de S.Paulo',
      tipo: 'boa' as const
    });
  } else {
    headlines.push({
      manchete: `📉 QUEDA NA APROVAÇÃO: Rejeição ao governo sobe e atinge ${state.popularidade.rejeicao}%, acendendo sinal amarelo no Planalto.`,
      jornal: 'Folha de S.Paulo',
      tipo: 'ruim' as const
    });
  }

  // 6. Contas Fiscais
  headlines.push({
    manchete: `📊 CONTAS PÚBLICAS: Dívida consolidada atinge ${divida.toFixed(1)}% do PIB com resultado fiscal primário em R$ ${state.economia.superavitDeficit || 0} Bi.`,
    jornal: 'Valor Econômico',
    tipo: divida <= 75 ? ('boa' as const) : ('ruim' as const)
  });

  return headlines;
}

export function curateAndDeduplicateNews(
  newsList: Array<{ manchete: string; jornal: string; tipo: 'boa' | 'ruim' | 'neutra' }>
): Array<{ manchete: string; jornal: string; tipo: 'boa' | 'ruim' | 'neutra' }> {
  if (!newsList || newsList.length === 0) return [];

  const categorized: {
    regional_municipal: Array<{ manchete: string; jornal: string; tipo: 'boa' | 'ruim' | 'neutra' }>;
    regional_estadual: Array<{ manchete: string; jornal: string; tipo: 'boa' | 'ruim' | 'neutra' }>;
    plenario: Array<{ manchete: string; jornal: string; tipo: 'boa' | 'ruim' | 'neutra' }>;
    comissao: Array<{ manchete: string; jornal: string; tipo: 'boa' | 'ruim' | 'neutra' }>;
    escandalo: Array<{ manchete: string; jornal: string; tipo: 'boa' | 'ruim' | 'neutra' }>;
    stf_pgr: Array<{ manchete: string; jornal: string; tipo: 'boa' | 'ruim' | 'neutra' }>;
    inflacao: Array<{ manchete: string; jornal: string; tipo: 'boa' | 'ruim' | 'neutra' }>;
    pib_emprego: Array<{ manchete: string; jornal: string; tipo: 'boa' | 'ruim' | 'neutra' }>;
    politica: Array<{ manchete: string; jornal: string; tipo: 'boa' | 'ruim' | 'neutra' }>;
    outros: Array<{ manchete: string; jornal: string; tipo: 'boa' | 'ruim' | 'neutra' }>;
  } = {
    regional_municipal: [],
    regional_estadual: [],
    plenario: [],
    comissao: [],
    escandalo: [],
    stf_pgr: [],
    inflacao: [],
    pib_emprego: [],
    politica: [],
    outros: []
  };

  const seenHeadlines = new Set<string>();

  for (const item of newsList) {
    if (!item || !item.manchete) continue;

    const norm = item.manchete
      .toLowerCase()
      .replace(/[^\w\s]/gi, '')
      .replace(/\s+/g, ' ')
      .trim();

    if (seenHeadlines.has(norm)) continue;
    seenHeadlines.add(norm);

    const m = item.manchete;

    if (
      m.includes('ZELADORIA') || 
      m.includes('PAÇO') || 
      m.includes('CÂMARA MUNICIPAL') || 
      m.includes('CONSÓRCIO') || 
      m.includes('PREFEITURA') || 
      m.includes('PREFEITO') || 
      m.includes('MACRORREGIÃO') || 
      m.includes('UBS') || 
      m.includes('BAIRROS') || 
      m.includes('MUNICÍPIO') ||
      m.includes('PARCERIAS ESTADUAIS') ||
      m.includes('FORÇA POLÍTICA NO PAÇO')
    ) {
      categorized.regional_municipal.push(item);
    } else if (
      m.includes('COFRES ESTADUAIS') || 
      m.includes('ASSEMBLEIA LEGISLATIVA') || 
      m.includes('PACTO MUNICIPALISTA') || 
      m.includes('GOVERNADOR') || 
      m.includes('PALÁCIO DO GOVERNO') || 
      m.includes('CAIXA ESTADUAL') || 
      m.includes('TENSÃO COM OS PREFEITOS') || 
      m.includes('OBRAS EM') || 
      m.includes('SECRETARIA DA FAZENDA') || 
      m.includes('SEGURANÇA INTEGRADA') ||
      m.includes('CONTAS DO ESTADO') ||
      m.includes('AVALIAÇÃO DO GOVERNO')
    ) {
      categorized.regional_estadual.push(item);
    } else if (
      m.includes('PLENÁRIO') || 
      m.includes('ORDEM DO DIA') || 
      m.includes('APROVADA') || 
      m.includes('PROMULGADA') || 
      m.includes('REJEITADO') || 
      m.includes('SANÇÃO') || 
      m.includes('VETO') ||
      m.includes('EMENDA CONSTITUCIONAL')
    ) {
      categorized.plenario.push(item);
    } else if (
      m.includes('Parecer aprovado') || 
      m.includes('OBSTRUÇÃO na') || 
      m.includes('Comissão') || 
      m.includes('Comissões') || 
      m.includes('fila da') ||
      m.includes('desarquivado')
    ) {
      categorized.comissao.push(item);
    } else if (
      m.includes('DENÚNCIA') || 
      m.includes('DESVIO') || 
      m.includes('ESCÂNDALO') || 
      m.includes('INQUÉRITO') || 
      m.includes('investigação') || 
      m.includes('sangra popularidade')
    ) {
      categorized.escandalo.push(item);
    } else if (
      m.includes('STF') || 
      m.includes('PGR') || 
      m.includes('Supremo') || 
      m.includes('Procuradoria') || 
      m.includes('RECESSO PARLAMENTAR')
    ) {
      categorized.stf_pgr.push(item);
    } else if (
      m.includes('INFLAÇÃO') || 
      m.includes('IPCA') || 
      m.includes('ESTABILIDADE DE PREÇOS')
    ) {
      categorized.inflacao.push(item);
    } else if (
      m.includes('PIB') || 
      m.includes('DESEMPREGO') || 
      m.includes('TRABALHO') || 
      m.includes('CRESCIMENTO')
    ) {
      categorized.pib_emprego.push(item);
    } else if (
      m.includes('ARTICULAÇÃO') || 
      m.includes('OPINIÃO PÚBLICA') || 
      m.includes('APROVAÇÃO') || 
      m.includes('REJEIÇÃO') || 
      m.includes('CRISE DE ARTICULAÇÃO')
    ) {
      categorized.politica.push(item);
    } else {
      categorized.outros.push(item);
    }
  }

  const finalNews: Array<{ manchete: string; jornal: string; tipo: 'boa' | 'ruim' | 'neutra' }> = [];

  // Regional High-priority slots
  if (categorized.regional_municipal.length > 0) {
    finalNews.push(...categorized.regional_municipal.slice(0, 5));
  }
  if (categorized.regional_estadual.length > 0) {
    finalNews.push(...categorized.regional_estadual.slice(0, 5));
  }

  // Priority 1: High-impact Plenary / National decisions (up to 2 items)
  if (categorized.plenario.length > 0) {
    finalNews.push(...categorized.plenario.slice(0, 2));
  }

  // Priority 2: Inflation / Macroeconomy (1 item)
  if (categorized.inflacao.length > 0) {
    finalNews.push(categorized.inflacao[0]);
  }

  // Priority 3: PIB / Employment (1 item)
  if (categorized.pib_emprego.length > 0) {
    finalNews.push(categorized.pib_emprego[0]);
  }

  // Priority 4: Political Approval / Coalition (1 item)
  if (categorized.politica.length > 0) {
    finalNews.push(categorized.politica[0]);
  }

  // Priority 5: Scandals / MPF Inquiries (up to 1 item)
  if (categorized.escandalo.length > 0) {
    finalNews.push(categorized.escandalo[0]);
  }

  // Priority 6: STF / PGR decisions (up to 1 item)
  if (categorized.stf_pgr.length > 0) {
    finalNews.push(categorized.stf_pgr[0]);
  }

  // Priority 7: Committee Updates (STRICTLY MAXIMUM 1 ITEM!)
  if (categorized.comissao.length > 0) {
    finalNews.push(categorized.comissao[0]);
  }

  // Fill remaining slots up to 8 if needed from non-committee leftovers
  const leftovers = [
    ...categorized.regional_municipal.slice(5),
    ...categorized.regional_estadual.slice(5),
    ...categorized.plenario.slice(2),
    ...categorized.inflacao.slice(1),
    ...categorized.pib_emprego.slice(1),
    ...categorized.politica.slice(1),
    ...categorized.escandalo.slice(1),
    ...categorized.stf_pgr.slice(1),
    ...categorized.outros
  ];

  for (const item of leftovers) {
    if (finalNews.length >= 8) break;
    if (!finalNews.some(fn => fn.manchete === item.manchete)) {
      finalNews.push(item);
    }
  }

  // If we STILL have fewer than 8 items, allow a 2nd committee item at most
  if (finalNews.length < 8 && categorized.comissao.length > 1) {
    for (const comItem of categorized.comissao.slice(1)) {
      if (finalNews.length >= 8) break;
      if (!finalNews.some(fn => fn.manchete === comItem.manchete)) {
        finalNews.push(comItem);
      }
    }
  }

  return finalNews.slice(0, 8);
}

/**
 * Applies social, fiscal, and economic effects of a passed/sanctioned law to the GameState across all spheres
 */
export function applyLawEffects(state: GameState, law: LawProject, multiplier: number = 1.0) {
  // Enact special tax reform triggers if the PEC is signed
  if (law.id === 'reforma_tributaria') {
    state.impostoUnicoAtivo = true;
    state.aliquotaImposto = 25.0; // Stable dual VAT rate
    state.impostoConsumo = 15.0;   // VAT split
    state.impostoIndustria = 0.0; // Industry double taxation eliminated completely!
    state.impostoRenda = 10.0;     // Remaining progressive taxes
  }

  // Ensure social indicators structure exists
  if (!state.indicadoresSociais) {
    state.indicadoresSociais = {
      idh: 0.765,
      saudePublica: 58,
      educacaoIdeb: 60,
      criminalidade: 64,
      meioAmbiente: 52,
      infraestrutura: 48,
      pobrezaExtrema: 5.6
    };
  }

  // 1. Fiscal & Orçamento da União
  if (law.impactoFiscal) {
    state.economia.superavitDeficit = Number((state.economia.superavitDeficit + (law.impactoFiscal * multiplier)).toFixed(1));
    state.economia.orcamentoLivre = Math.max(0, Number((state.economia.orcamentoLivre + (law.impactoFiscal * multiplier * 0.4)).toFixed(1)));
  }
  // 2. PIB
  if (law.impactoPIB) {
    state.economia.pibGrowth = Math.max(-5.0, Math.min(8.5, Number((state.economia.pibGrowth + (law.impactoPIB * multiplier)).toFixed(2))));
  }
  // 3. Popularidade Geral
  if (law.impactoPopularidade) {
    state.popularidade.geral = Math.max(5, Math.min(95, Math.round(state.popularidade.geral + (law.impactoPopularidade * multiplier))));
    state.popularidade.rejeicao = Math.max(5, Math.min(95, 100 - state.popularidade.geral - 8));
  }
  // 4. IDH (Índice de Desenvolvimento Humano)
  if (law.impactoIDH) {
    state.indicadoresSociais.idh = Math.max(0.400, Math.min(0.990, Number((state.indicadoresSociais.idh + (law.impactoIDH * multiplier)).toFixed(3))));
  }
  // 5. Saúde Pública do Cidadão
  if (law.impactoSaude) {
    state.indicadoresSociais.saudePublica = Math.max(5, Math.min(99, Math.round(state.indicadoresSociais.saudePublica + (law.impactoSaude * multiplier))));
  }
  // 6. Educação Básica / IDEB
  if (law.impactoEducacao) {
    state.indicadoresSociais.educacaoIdeb = Math.max(5, Math.min(99, Math.round(state.indicadoresSociais.educacaoIdeb + (law.impactoEducacao * multiplier))));
  }
  // 7. Criminalidade (Reduz criminalidade se negativo)
  if (law.impactoCriminalidade) {
    state.indicadoresSociais.criminalidade = Math.max(5, Math.min(99, Math.round(state.indicadoresSociais.criminalidade + (law.impactoCriminalidade * multiplier))));
  }
  // 8. Meio Ambiente & Sustentabilidade
  if (law.impactoMeioAmbiente) {
    state.indicadoresSociais.meioAmbiente = Math.max(5, Math.min(99, Math.round(state.indicadoresSociais.meioAmbiente + (law.impactoMeioAmbiente * multiplier))));
  }
  // 9. Infraestrutura
  if (law.impactoInfraestrutura) {
    state.indicadoresSociais.infraestrutura = Math.max(5, Math.min(99, Math.round(state.indicadoresSociais.infraestrutura + (law.impactoInfraestrutura * multiplier))));
  }
  // 10. Classes Sociais
  if (law.impactoClasses) {
    if (law.impactoClasses.classe_ab) {
      state.popularidade.classes.classe_ab = Math.max(5, Math.min(95, Math.round(state.popularidade.classes.classe_ab + (law.impactoClasses.classe_ab * multiplier))));
    }
    if (law.impactoClasses.classe_c) {
      state.popularidade.classes.classe_c = Math.max(5, Math.min(95, Math.round(state.popularidade.classes.classe_c + (law.impactoClasses.classe_c * multiplier))));
    }
    if (law.impactoClasses.classe_de) {
      state.popularidade.classes.classe_de = Math.max(5, Math.min(95, Math.round(state.popularidade.classes.classe_de + (law.impactoClasses.classe_de * multiplier))));
    }
  }
  // 11. Grupos & Setores
  if (law.impactoGrupos) {
    Object.entries(law.impactoGrupos).forEach(([grpKey, val]) => {
      const g = grpKey as keyof typeof state.popularidade.grupos;
      if (state.popularidade.grupos[g] !== undefined && typeof val === 'number') {
        state.popularidade.grupos[g] = Math.max(5, Math.min(95, Math.round(state.popularidade.grupos[g] + (val * multiplier))));
      }
    });
  }
}

/**
 * President Sanciona (Signs into Law) an approved bill on the presidential desk
 */
export function sancionarLei(prevState: GameState, lawId: string): GameState {
  const next = JSON.parse(JSON.stringify(prevState)) as GameState;
  const law = (next.leis || []).find(l => l.id === lawId);
  if (!law || law.status !== 'aguardando_sancao') return next;

  law.status = 'aprovada';
  law.tipoVeto = undefined;
  applyLawEffects(next, law, 1.0);

  next.noticiasRecentes.unshift({
    manchete: `✒️ LEI SANCIONADA: Presidente assina no Planalto e publica no Diário Oficial: "${law.titulo}"!`,
    jornal: 'Diário Oficial da União',
    tipo: 'boa'
  });

  // Verifica se partidos da oposição (ou racha na base) judicializam a lei contra seus princípios
  const judCheck = checkAndTriggerPartyJudicialization(next, law, 'sancao');
  if (judCheck.judicialized) {
    return judCheck.state;
  }

  return next;
}

/**
 * President Veta Totalmente (Full Veto) an approved bill, creating political wear and returning it to Congress for Veto Deliberation
 */
export function vetarTotalmenteLei(prevState: GameState, lawId: string, motivo?: string): GameState {
  const next = JSON.parse(JSON.stringify(prevState)) as GameState;
  const law = (next.leis || []).find(l => l.id === lawId);
  if (!law || (law.status !== 'aguardando_sancao' && law.status !== 'pronta_votacao')) return next;

  law.status = 'apreciacao_veto';
  law.tipoVeto = 'total';
  law.motivoVeto = motivo || 'Contrariedade ao interesse público e grave risco ao equilíbrio fiscal da União.';

  // 1. Desgaste Institucional com a Mesa Diretora e Presidências da Câmara e Senado
  const desgasteCamara = (law.origem === 'centrao' || law.origem === 'oposicao') ? 12 : 6;
  const desgasteSenado = (law.origem === 'centrao' || law.origem === 'oposicao') ? 10 : 5;

  next.congresso.relacaoPresidenteCamara = Math.max(5, next.congresso.relacaoPresidenteCamara - desgasteCamara);
  next.congresso.relacaoPresidenteSenado = Math.max(5, (next.congresso.relacaoPresidenteSenado || 50) - desgasteSenado);

  // 2. Desgaste com os Partidos Autores ou que Patrocinaram a Proposta
  (next.partidos || []).forEach(p => {
    const isAuthor = (law.autor && law.autor.toLowerCase().includes(p.sigla.toLowerCase())) ||
      (law.origem === 'centrao' && p.posicaoAtual === 'centrao') ||
      (law.origem === 'oposicao' && p.posicaoAtual === 'oposicao');
    
    if (isAuthor) {
      p.lealdade = Math.max(5, p.lealdade - 8);
    }
  });

  // 3. Repercussão Setorial
  if ((law.impactoAgro || 0) > 10) {
    next.popularidade.grupos.agro = Math.max(5, next.popularidade.grupos.agro - 8);
  }
  if ((law.impactoCriminalidade || 0) < -10) {
    next.popularidade.grupos.militares_seguranca = Math.max(5, next.popularidade.grupos.militares_seguranca - 8);
  }
  if ((law.impactoEvangelicos || 0) > 10) {
    next.popularidade.grupos.evangelicos = Math.max(5, next.popularidade.grupos.evangelicos - 8);
  }

  // 4. Repercussão com o Mercado (se evitou pauta-bomba fiscal)
  if (law.impactoFiscal < -10) {
    next.popularidade.grupos.mercado = Math.min(95, next.popularidade.grupos.mercado + 8);
  }

  next.noticiasRecentes.unshift({
    manchete: `🚫 VETO TOTAL COMUNICADO AO CONGRESSO: Presidente da República veta integralmente "${law.titulo}". Congresso abre prazo regimental para apreciação em Sessão Conjunta!`,
    jornal: 'Agência Brasil',
    tipo: 'neutra'
  });

  return next;
}

/**
 * Deliberates Presidential Veto in a Joint Congress Session (Art. 66, §4º da CF/88)
 * - 257+ votes = Veto is OVERRIDDEN (Promulgated anyway)
 * - < 257 votes = Veto is SUSTAINED (Law is permanently archived)
 */
export function deliberarVetoPresidencialNoCongresso(
  prevState: GameState,
  lawId: string
): {
  state: GameState;
  vetoDerrubado: boolean;
  votosDerrubada: number;
  votosManutencao: number;
  votosAbsten: number;
  quorumNecessario: number;
  mensagem: string;
} {
  const next = JSON.parse(JSON.stringify(prevState)) as GameState;
  const law = (next.leis || []).find(l => l.id === lawId);
  if (!law) {
    return {
      state: next,
      vetoDerrubado: false,
      votosDerrubada: 0,
      votosManutencao: 0,
      votosAbsten: 0,
      quorumNecessario: 257,
      mensagem: 'Projeto não encontrado.'
    };
  }

  const estimate = calculateVetoOverrideEstimate(law, next);
  const quorumNecessario = estimate.quorumDerrubada; // 257
  const vetoDerrubado = estimate.votosDerrubada >= quorumNecessario;

  law.votosApreciacaoVeto = {
    votosDerrubada: estimate.votosDerrubada,
    votosManutencao: estimate.votosManutencao,
    votosAbsten: estimate.votosAbsten,
    quorumNecessario,
    resultado: vetoDerrubado ? 'derrubado' : 'mantido',
    mesVotado: next.mes
  };

  let mensagem = '';

  if (vetoDerrubado) {
    // Veto foi rejeitado pelo Congresso e a lei é promulgada à força!
    law.status = 'aprovada';
    law.vetoDerrubado = true;
    applyLawEffects(next, law, 1.0);

    // Desgaste político da derrota
    next.popularidade.geral = Math.max(5, next.popularidade.geral - 3);
    next.congresso.governabilidade = Math.max(5, (next.congresso.governabilidade || 50) - 4);

    mensagem = `⚡ VETO DERRUBADO PELO CONGRESSO! Com ${estimate.votosDerrubada} votos (mínimo de 257), o Congresso Nacional rejeitou o veto presidencial ao projeto "${law.titulo}". A lei foi promulgada pelo Presidente do Congresso e entra em vigor integralmente!`;

    next.noticiasRecentes.unshift({
      manchete: `⚡ DERRUBADA DE VETO PRESIDENCIAL: Congresso Nacional impõe derrota ao Planalto com ${estimate.votosDerrubada} votos e promulga "${law.titulo}"!`,
      jornal: 'Congresso em Foco',
      tipo: 'ruim'
    });

    // Partidos da Base Aliada leais ao Presidente acionam o STF contra a derrubada de veto
    const judCheck = checkAndTriggerPartyJudicialization(next, law, 'derrubada_veto');
    if (judCheck.judicialized) {
      mensagem += ` Em reação, a bancada aliada (${judCheck.partySigla}) protocolou uma ADI no Supremo Tribunal Federal para tentar reverter a promulgação forçada!`;
      return {
        state: judCheck.state,
        vetoDerrubado: true,
        votosDerrubada: estimate.votosDerrubada,
        votosManutencao: estimate.votosManutencao,
        votosAbsten: estimate.votosAbsten,
        quorumNecessario,
        mensagem
      };
    }
  } else {
    // Veto foi mantido! O veto prevalece e a lei é arquivada definitivamente
    law.status = 'arquivada';
    law.mesArquivamento = next.mes;
    law.anoArquivamento = next.ano;
    law.motivoArquivamento = `Veto Presidencial mantido pelo Congresso Nacional (${estimate.votosDerrubada}/${quorumNecessario} votos para derrubada).`;

    // Vitória política do Governo
    next.popularidade.geral = Math.min(95, next.popularidade.geral + 2);
    next.congresso.governabilidade = Math.min(100, (next.congresso.governabilidade || 50) + 3);

    if (law.impactoFiscal < 0) {
      next.popularidade.grupos.mercado = Math.min(95, next.popularidade.grupos.mercado + 5);
    }

    mensagem = `🏛️ VETO PRESIDENCIAL MANTIDO! A oposição e autores obtiveram apenas ${estimate.votosDerrubada} votos (insuficientes para os 257 exigidos). O veto total do Presidente prevaleceu e a proposição foi definitivamente arquivada!`;

    next.noticiasRecentes.unshift({
      manchete: `🏛️ VITÓRIA DO PLANALTO: Congresso Nacional mantém veto total do Presidente ao projeto "${law.titulo}" (${estimate.votosDerrubada}/257 votos)`,
      jornal: 'Folha de S.Paulo',
      tipo: 'boa'
    });
  }

  return {
    state: next,
    vetoDerrubado,
    votosDerrubada: estimate.votosDerrubada,
    votosManutencao: estimate.votosManutencao,
    votosAbsten: estimate.votosAbsten,
    quorumNecessario,
    mensagem
  };
}

/**
 * President Veta Parcialmente (Partial Veto), cutting harmful clauses while promulgating the rest
 */
export function vetarParcialmenteLei(prevState: GameState, lawId: string, motivo?: string): GameState {
  const next = JSON.parse(JSON.stringify(prevState)) as GameState;
  const law = (next.leis || []).find(l => l.id === lawId);
  if (!law || law.status !== 'aguardando_sancao') return next;

  law.status = 'aprovada';
  law.tipoVeto = 'parcial';
  law.motivoVeto = motivo || 'Veto aos artigos com vício de iniciativa orçamentária e dispositivos anticoncorrenciais.';

  // Apply mitigated effects
  applyLawEffects(next, law, 0.70);

  next.noticiasRecentes.unshift({
    manchete: `✂️ VETO PARCIAL: Presidente promulga "${law.titulo}" com vetos a artigos de impacto fiscal desproporcional`,
    jornal: 'Folha de S.Paulo',
    tipo: 'boa'
  });

  const judCheck = checkAndTriggerPartyJudicialization(next, law, 'sancao');
  if (judCheck.judicialized) {
    return judCheck.state;
  }

  return next;
}

/**
 * Roll-call plenary vote triggered directly in UI or end of turn
 */
export function votarLeiPlenario(prevState: GameState, lawId: string): {
  state: GameState;
  aprovada: boolean;
  totalSim: number;
  totalNao: number;
  totalAbsten: number;
  quorumNecessario: number;
  isPEC: boolean;
  mensagem: string;
} {
  const next = JSON.parse(JSON.stringify(prevState)) as GameState;
  const law = (next.leis || []).find(l => l.id === lawId);
  if (!law) {
    return {
      state: next,
      aprovada: false,
      totalSim: 0,
      totalNao: 0,
      totalAbsten: 0,
      quorumNecessario: 257,
      isPEC: false,
      mensagem: 'Matéria não encontrada.'
    };
  }

  const estimate = calculateLawVoteEstimate(law, next);
  const quorumNecessario = estimate.quorumNecessario;
  const aprovada = estimate.totalSim >= quorumNecessario;
  const isPEC = law.tipo === 'PEC';

  law.votosRegistradosSim = estimate.totalSim;
  law.votosRegistradosNao = estimate.totalNao;
  law.votosRegistradosAbsten = estimate.totalAbsten;
  law.mesVotada = next.mes;

  let mensagem = '';

  if (aprovada) {
    if (isPEC) {
      if (law.ritoVotacao === 'dois_turnos' && (law.turnoAtual === 1 || !law.turnoAtual)) {
        law.turnoAtual = 2;
        law.votosPrimeiroTurno = { sim: estimate.totalSim, nao: estimate.totalNao, absten: estimate.totalAbsten };
        law.status = 'pronta_votacao'; // Continua pautada para o 2º Turno
        mensagem = `🏛️ PEC APROVADA EM 1º TURNO com ${estimate.totalSim} votos (mínimo de 308 necessários)! Conforme o Art. 60, §2º da CRFB/88, a proposta foi encaminhada para votação em 2º TURNO no Plenário.`;
        next.noticiasRecentes.unshift({
          manchete: `🏛️ 1º TURNO VENCIDO: "${law.titulo}" obtém ${estimate.totalSim} votos e avança para a votação definitiva em 2º Turno`,
          jornal: 'Agência Câmara de Notícias',
          tipo: 'boa'
        });
      } else {
        law.status = 'aprovada';
        applyLawEffects(next, law, 1.0);
        mensagem = `🏛️ PEC APROVADA EM 2º TURNO DEFINITIVO com ${estimate.totalSim} votos! Promulgada diretamente pelas Mesas Diretoras da Câmara e do Senado (Art. 60, §3º da CF/88), passando a integrar a Constituição.`;
        next.noticiasRecentes.unshift({
          manchete: `📜 EMENDA CONSTITUCIONAL PROMULGADA: "${law.titulo}" é aprovada em 2 turnos e entra em vigor imediatamente!`,
          jornal: 'Agência Senado',
          tipo: 'boa'
        });

        const judCheck = checkAndTriggerPartyJudicialization(next, law, 'promulgacao_pec');
        if (judCheck.judicialized) {
          mensagem += ` A oposição inconformada (${judCheck.partySigla}) ajuizou uma ADI perante o STF para tentar anular a Emenda Constitucional!`;
          return {
            state: judCheck.state,
            aprovada,
            totalSim: estimate.totalSim,
            totalNao: estimate.totalNao,
            totalAbsten: estimate.totalAbsten,
            quorumNecessario,
            isPEC,
            mensagem
          };
        }
      }
    } else {
      law.status = 'aguardando_sancao';
      const tipoNome = law.tipo === 'PLP' ? 'Projeto de Lei Complementar' : (law.tipo === 'MPV' ? 'Medida Provisória' : (law.tipo === 'EMENDA' ? 'Emenda / Destaque de Plenário' : 'Projeto de Lei Ordinária'));
      mensagem = `✅ ${tipoNome} aprovado pelo Plenário com ${estimate.totalSim} votos! Enviado como Autógrafo de Lei ao Gabinete do Presidente da República para Sanção ou Veto.`;
      next.noticiasRecentes.unshift({
        manchete: `📜 CÂMARA APROVA: "${law.titulo}" avança com ${estimate.totalSim} votos e aguarda sanção do Presidente da República`,
        jornal: 'Congresso em Foco',
        tipo: 'boa'
      });
    }
  } else {
    law.status = 'arquivada';
    law.mesArquivamento = next.mes;
    law.anoArquivamento = next.ano;
    law.motivoArquivamento = `Rejeitada em Plenário (${estimate.totalSim}/${quorumNecessario} votos). Arquivada nos termos do Art. 67 da CF/88.`;
    const turnoTxt = (isPEC && law.turnoAtual === 2) ? ' em 2º Turno' : '';
    mensagem = `❌ Projeto rejeitado pelo Plenário${turnoTxt} (${estimate.totalSim}/${quorumNecessario} votos necessários). O texto foi ARQUIVADO conforme o Art. 67 da CF/88 e só poderá ser reapresentado no Ano ${next.ano + 1}.`;
    next.noticiasRecentes.unshift({
      manchete: `❌ PLENÁRIO REJEITA E ARQUIVA (Art. 67 CF): "${law.titulo}" não alcança o quórum de ${quorumNecessario} votos e é suspensa para este ano`,
      jornal: 'Poder360',
      tipo: 'ruim'
    });
  }

  return {
    state: next,
    aprovada,
    totalSim: estimate.totalSim,
    totalNao: estimate.totalNao,
    totalAbsten: estimate.totalAbsten,
    quorumNecessario,
    isPEC,
    mensagem
  };
}

export function injectPartyBudgetForLaw(
  lawId: string,
  partyId: string,
  valorBi: number,
  state: GameState
): { success: boolean; message: string; state: GameState } {
  const next = JSON.parse(JSON.stringify(state)) as GameState;
  
  if (next.economia.orcamentoLivre < valorBi) {
    return {
      success: false,
      message: `Orçamento livre insuficiente (necessários R$ ${valorBi} Bi).`,
      state
    };
  }

  const law = (next.leis || []).find(l => l.id === lawId);
  const party = (next.partidos || []).find(p => p.id === partyId);

  if (!law || !party) {
    return { success: false, message: 'Projeto de Lei ou Partido não encontrado.', state };
  }

  next.economia.orcamentoLivre = Number((next.economia.orcamentoLivre - valorBi).toFixed(1));
  const valorMi = Math.round(valorBi * 1000);
  party.orcamentoPartidario = (party.orcamentoPartidario || 0) + valorMi;
  law.orcamentoInjetadoPartidario = (law.orcamentoInjetadoPartidario || 0) + valorMi;

  next.noticiasRecentes.unshift({
    manchete: `🏛️ ARTICULAÇÃO FINANCEIRA PARLAMENTAR: Governo aporta R$ ${valorBi} Bi no Fundo do partido ${party.sigla} para mobilizar bancada na pauta "${law.titulo}"!`,
    jornal: 'Agência Brasil',
    tipo: 'boa'
  });

  return {
    success: true,
    message: `Aporte de R$ ${valorBi} Bi realizado com sucesso ao ${party.sigla}! A bancada foi mobilizada e a adesão foi reforçada para a votação.`,
    state: next
  };
}

export interface MesaNegotiationCost {
  custoEmendasBi: number;
  relacaoComPresidente: number;
  fatorPressaoBancadas: number;
  pressaoDescricao: string;
  detalhesCusto: {
    baseCost: number;
    fatorOrigem: number;
    fatorClimaPolitico: number;
    descontoRelacao: number;
  };
}

export function calculateMesaNegotiationCost(
  law: LawProject,
  state: GameState,
  action: 'engavetar' | 'pautar'
): MesaNegotiationCost {
  const relacao = state.congresso.relacaoPresidenteCamara ?? 60;

  // Base cost in R$ Bi
  const baseCost = law.tipo === 'PEC' ? 2.0 : law.tipo === 'PLP' ? 1.5 : 1.0;

  // Fator Origem: Opposition or Centrão proposals cause high friction with party leaders if shelved or prioritized
  let fatorOrigem = 1.0;
  if (action === 'engavetar') {
    if (law.origem === 'oposicao') fatorOrigem = 1.8;
    else if (law.origem === 'centrao') fatorOrigem = 1.4;
    else fatorOrigem = 0.8;
  } else {
    if (law.origem === 'executivo') fatorOrigem = 0.9;
    else if (law.origem === 'oposicao') fatorOrigem = 1.6;
    else fatorOrigem = 1.2;
  }

  // Fator Clima Político / Tension in Chamber & Senate
  const tension = (100 - state.congresso.governabilidade) + (state.congresso.climaCPI > 50 ? 25 : 0);
  const fatorClimaPolitico = 1.0 + (tension / 100) * 0.75;

  const fatorPressaoBancadas = Number((fatorOrigem * fatorClimaPolitico).toFixed(2));

  // Discount based on Presidential Relationship with House Speaker
  const descontoRelacao = Number(((relacao / 100) * 0.45).toFixed(2));

  // Final Cost calculation com modulação de Pragmatismo Presidencial
  const { emendaCostMultiplier } = evaluatePragmatismBargain(state);
  const rawCost = baseCost * fatorPressaoBancadas * (1 - descontoRelacao) * emendaCostMultiplier;
  const custoEmendasBi = Number(Math.max(0.2, Math.min(5.0, rawCost)).toFixed(1));

  let pressaoDescricao = 'Mesa Diretora com ambiente favorável e diálogo fluido.';
  if (fatorPressaoBancadas >= 1.8) {
    pressaoDescricao = 'Pressão INTENSA dos líderes partidários e oposição sobre a Presidência da Casa! O custo em emendas é muito elevado.';
  } else if (fatorPressaoBancadas >= 1.3) {
    pressaoDescricao = 'Pressão moderada do Centrão e Bancadas sobre o Presidente da Câmara.';
  }

  return {
    custoEmendasBi,
    relacaoComPresidente: relacao,
    fatorPressaoBancadas,
    pressaoDescricao,
    detalhesCusto: {
      baseCost,
      fatorOrigem,
      fatorClimaPolitico: Number(fatorClimaPolitico.toFixed(2)),
      descontoRelacao
    }
  };
}

export function negotiateMesaDiretoraAction(
  lawId: string,
  action: 'engavetar' | 'pautar' | 'liberar_engavetamento',
  state: GameState
): { success: boolean; message: string; state: GameState } {
  const consumed = consumePresidentialAction(state, 'Mesa Diretora');
  if (!consumed.success) {
    return { success: false, message: consumed.message, state };
  }
  const next = consumed.state;
  const law = (next.leis || []).find(l => l.id === lawId);

  if (!law) {
    return { success: false, message: 'Projeto de lei não encontrado.', state };
  }

  if (action === 'liberar_engavetamento') {
    law.status = 'aguardando_pauta';
    law.comissaoAtual = 'Aguardando Pauta na Mesa Diretora';
    next.noticiasRecentes.unshift({
      manchete: `🏛️ MESA DIRETORA: Projeto "${law.titulo}" é retirado do engavetamento e retorna à fila de análise da Presidência da Câmara.`,
      jornal: 'Agência Câmara',
      tipo: 'neutra'
    });
    return {
      success: true,
      message: `A pauta "${law.titulo}" foi desengavetada e retornou à fila de análise da Mesa Diretora.`,
      state: next
    };
  }

  const costInfo = calculateMesaNegotiationCost(law, next, action);

  if (next.economia.orcamentoLivre < costInfo.custoEmendasBi) {
    return {
      success: false,
      message: `Orçamento de Emendas insuficiente! São necessários R$ ${costInfo.custoEmendasBi} Bi em emendas parlamentares para articular com a Presidência da Mesa, mas você possui R$ ${next.economia.orcamentoLivre} Bi livres.`,
      state
    };
  }

  // Deduct cost
  next.economia.orcamentoLivre = Number((next.economia.orcamentoLivre - costInfo.custoEmendasBi).toFixed(1));

  if (action === 'engavetar') {
    law.status = 'engavetada';
    law.comissaoAtual = '🔒 Engavetada pela Presidência da Mesa';
    
    // Improve relationship slightly
    next.congresso.relacaoPresidenteCamara = Math.min(100, (next.congresso.relacaoPresidenteCamara || 60) + 2);

    next.noticiasRecentes.unshift({
      manchete: `🔒 ARTICULAÇÃO COM A MESA: Palácio do Planalto acerta R$ ${costInfo.custoEmendasBi} Bi em emendas e o Presidente da Câmara engaveta a pauta "${law.titulo}"!`,
      jornal: 'O Globo - Blog do Cordeiro',
      tipo: 'boa'
    });

    return {
      success: true,
      message: `Pauta "${law.titulo}" ENGAVETADA com sucesso! A Presidência congelou o projeto. Custo de emendas acertado: R$ ${costInfo.custoEmendasBi} Bi.`,
      state: next
    };
  } else {
    // Action: 'pautar'
    // Demote any existing pronta_votacao to aguardando_pauta
    (next.leis || []).forEach(l => {
      if (l.status === 'pronta_votacao') {
        l.status = 'aguardando_pauta';
        l.comissaoAtual = 'Aguardando Pauta na Mesa Diretora';
      }
    });

    law.status = 'pronta_votacao';
    law.comissaoAtual = 'Plenário da Câmara (Ordem do Dia - Pauta Prioritária)';

    next.congresso.relacaoPresidenteCamara = Math.min(100, (next.congresso.relacaoPresidenteCamara || 60) + 3);

    next.noticiasRecentes.unshift({
      manchete: `🏛️ PAUTA PRIORITÁRIA DEFINIDA: Após articulação de R$ ${costInfo.custoEmendasBi} Bi com a Presidência da Mesa, a pauta "${law.titulo}" entra como prioridade do Plenário!`,
      jornal: 'Poder360',
      tipo: 'boa'
    });

    return {
      success: true,
      message: `A pauta "${law.titulo}" foi inserida como PRIORIDADE EM PLENÁRIO pelo Presidente da Câmara! Custo em emendas: R$ ${costInfo.custoEmendasBi} Bi.`,
      state: next
    };
  }
}

export function checkImpeachmentAutoRecovery(prevState: GameState): { state: GameState; recovered: boolean; message?: string } {
  if (!prevState.processoImpeachment || !prevState.processoImpeachment.aberto) {
    return { state: prevState, recovered: false };
  }

  const congressoAprov = prevState.congresso.governabilidade;
  const popularAprov = prevState.popularidade.geral;

  if (congressoAprov >= 60 && popularAprov >= 60) {
    const next = JSON.parse(JSON.stringify(prevState)) as GameState;
    if (next.processoImpeachment) {
      next.processoImpeachment.aberto = false;
    }
    next.congresso.riscoImpeachment = Math.max(10, next.congresso.riscoImpeachment - 40);

    const msg = `🎉 PROCESSO DE IMPEACHMENT ARQUIVADO! Você alcançou a marca de 60% de aprovação no Congresso (${congressoAprov.toFixed(0)}%) e na População (${popularAprov.toFixed(0)}%)! O pedido foi oficialmente anulado e engavetado.`;

    if (!next.noticiasRecentes) next.noticiasRecentes = [];
    next.noticiasRecentes.unshift({
      manchete: `✅ PROCESSO DE IMPEACHMENT ARQUIVADO! O governo superou a crise e alcançou 60% de aprovação no Congresso e no Povo!`,
      jornal: 'Agência Brasil',
      tipo: 'boa'
    });

    return { state: next, recovered: true, message: msg };
  }

  return { state: prevState, recovered: false };
}

export function executeMinisterProject(prevState: GameState, pastaId: string): { success: boolean; state: GameState; message: string } {
  const project = MINISTER_PROJECTS.find(p => p.id === pastaId);
  const ministerIdx = prevState.ministros.findIndex(m => m.id === pastaId);
  
  if (!project || ministerIdx === -1) {
    return { success: false, state: prevState, message: 'Projeto ou ministério não encontrado.' };
  }
  
  const minister = prevState.ministros[ministerIdx];
  
  if (minister.ultimoProjetoMes !== undefined && prevState.mes - minister.ultimoProjetoMes < 6) {
    return { success: false, state: prevState, message: `O ministério precisa de um intervalo de 6 meses entre grandes projetos estruturais. (Último executado no mês ${minister.ultimoProjetoMes})` };
  }
  
  if (prevState.economia.orcamentoLivre < project.custoOrcamento) {
    return { success: false, state: prevState, message: `Orçamento livre insuficiente. Necessário R$ ${project.custoOrcamento.toFixed(1)} Bi.` };
  }

  const consumed = consumePresidentialAction(prevState, `Projeto Ministerial: ${project.nome}`);
  if (!consumed.success) return consumed;

  const next = consumed.state;
  const minNext = next.ministros[ministerIdx];
  minNext.ultimoProjetoMes = next.mes;
  
  next.economia.orcamentoLivre -= project.custoOrcamento;

  let successMsg = `Projeto "${project.nome}" executado com sucesso!`;

  // Capacidade de Execução baseada na dotação do orçamento anual LOA do ministério (R$ 10.000 Mi = 100%)
  const ceiling = Math.min(1.0, (minNext.orcamentoMinisterioMi || 5000) / 10000);
  const eff = (minNext.competencia / 100) * ceiling;

  if (ceiling < 1.0) {
    successMsg += ` (Eficiência limitada a ${(ceiling * 100).toFixed(0)}% devido ao teto do orçamento anual)`;
  }

  switch (pastaId) {
    case 'fazenda': {
      const economy = 6.0 + (eff * 4.0);
      next.economia.superavitDeficit += economy;
      successMsg += ` ${economy.toFixed(1)} Bi em gastos cortados.`;
      break;
    }
    case 'casa_civil':
      next.economia.unemployment = Math.max(3.0, Number((next.economia.unemployment - 0.3 * eff).toFixed(1)));
      next.economia.pibGrowth = Math.min(10.0, Number((next.economia.pibGrowth + 0.25 * eff).toFixed(2)));
      break;
    case 'saude':
      next.popularidade.classes.classe_de = Math.min(100, Number((next.popularidade.classes.classe_de + 4.0 * eff).toFixed(1)));
      next.popularidade.classes.classe_c = Math.min(100, Number((next.popularidade.classes.classe_c + 2.0 * eff).toFixed(1)));
      break;
    case 'justica':
      next.popularidade.geral = Math.min(100, Number((next.popularidade.geral + 3.0 * eff).toFixed(1)));
      next.popularidade.grupos.empresarios = Math.min(100, Number((next.popularidade.grupos.empresarios + 2.0 * eff).toFixed(1)));
      break;
    case 'agro':
      next.popularidade.grupos.mercado = Math.min(100, Number((next.popularidade.grupos.mercado + 8.0 * eff).toFixed(1)));
      next.economia.dolar = Math.max(3.5, Number((next.economia.dolar - 0.05 * eff).toFixed(2)));
      break;
    case 'meio_ambiente':
      next.economia.reservaInternacional += 2.5 * eff;
      next.popularidade.grupos.mercado = Math.min(100, Number((next.popularidade.grupos.mercado + 2.0 * eff).toFixed(1)));
      break;
    case 'educacao':
      next.economia.qualificacaoTecnicaPct = Math.min(100, Number((next.economia.qualificacaoTecnicaPct + 3.0 * eff).toFixed(1)));
      next.popularidade.classes.classe_de = Math.min(100, Number((next.popularidade.classes.classe_de + 3.0 * eff).toFixed(1)));
      next.popularidade.classes.classe_c = Math.min(100, Number((next.popularidade.classes.classe_c + 3.0 * eff).toFixed(1)));
      break;
    case 'minas_energia':
      next.economia.inflation = Math.max(1.0, Number((next.economia.inflation - 0.25 * eff).toFixed(2)));
      next.popularidade.classes.classe_de = Math.min(100, Number((next.popularidade.classes.classe_de + 3.0 * eff).toFixed(1)));
      break;
    case 'cidades_transportes':
      next.popularidade.classes.classe_de = Math.min(100, Number((next.popularidade.classes.classe_de + 5.0 * eff).toFixed(1)));
      next.economia.unemployment = Math.max(3.0, Number((next.economia.unemployment - 0.1 * eff).toFixed(1)));
      break;
    case 'itamaraty':
      next.economia.dolar = Math.max(3.5, Number((next.economia.dolar - 0.08 * eff).toFixed(2)));
      break;
  }

  return { success: true, state: next, message: successMsg };
}

/**
 * Algoritmo de Escolha por Maior Retorno Econômico (Maior Valor/ROI)
 * Avalia profundamente a viabilidade e a conversa com o Mercado de Mercadorias (Commodities, Insumos e Segmentos):
 * 1. Incremento no PIB Local e Arrecadação Fiscal.
 * 2. Balança Comercial & Demanda Interna do Mercado de Mercadorias (Substituição de Importação).
 * 3. Desbloqueio de Cadeias a Jusante (Insumo crítico para outros segmentos com déficit de suprimento).
 * 4. Disponibilidade de Insumos a Montante (Custo operacional e autossuficiência de insumos).
 * 5. Índice de Preços e Rentabilidade de Mercado.
 * 6. Vocações Regionais e Agropecuárias da Unidade Federativa.
 */
export function avaliarMaiorRetorno(
  state: GameState,
  building: any, // IndustryBuilding
  uf: string,
  muniId: string
): number {
  // 1. Incremento no PIB Local (baseado em multiplicadores de pib do catálogo)
  const pibMult = building.multiplicadores?.pib || 1.3;
  const incrementoPibLocal = (pibMult - 1.0) * 1.5;

  // 2. Taxa de Arrecadação: Multiplicador de arrecadação do catálogo
  const taxaArrecadacao = building.multiplicadores?.arrecadacao || 1.0;

  // Base ROI: (Incremento no PIB Local * Taxa de Arrecadação)
  let valorAgregado = incrementoPibLocal * taxaArrecadacao;

  // 3. Conversa com o Mercado de Mercadorias, Cadeias e Segmentos
  let alinhamentoMercado = 0;

  if (state.economiaSegmentos && Array.isArray(state.economiaSegmentos)) {
    const segmentos = state.economiaSegmentos;

    // A. Match com o segmento produtor direto desta mercadoria
    const matchedSegment = segmentos.find(s =>
      s.id === building.id ||
      s.produtoGerado?.toLowerCase().includes(building.produtoFinal.toLowerCase()) ||
      building.produtoFinal.toLowerCase().includes(s.produtoGerado?.toLowerCase() || '') ||
      s.nome.toLowerCase().includes(building.nome.toLowerCase())
    );

    if (matchedSegment) {
      // Déficit comercial (o mercado nacional importa este produto) -> Alta atratividade
      if (matchedSegment.saldoComercialBi < 0) {
        alinhamentoMercado += Math.min(3.0, Math.abs(matchedSegment.saldoComercialBi) * 0.6);
      }
      // Demanda nacional reprimida / desabastecimento
      if (matchedSegment.demandaNacionalBi > matchedSegment.producaoAnualBi) {
        const deficitDemanda = matchedSegment.demandaNacionalBi - matchedSegment.producaoAnualBi;
        alinhamentoMercado += Math.min(2.0, deficitDemanda * 0.05);
      }
      // Preço de mercado valorizado (índice acima do benchmark de 100)
      if (matchedSegment.indicePreco > 102) {
        alinhamentoMercado += Math.min(1.5, (matchedSegment.indicePreco - 100) * 0.08);
      }
    }

    // B. Desbloqueio de Cadeias a Jusante (Fornecedor de Insumo Crítico):
    // Verifica se outros segmentos na economia precisam do produto desta indústria como insumo
    const downstreamSegments = segmentos.filter(s =>
      s.insumoRequeridoId === building.id ||
      (s.insumoNome && building.produtoFinal && s.insumoNome.toLowerCase().includes(building.produtoFinal.toLowerCase()))
    );

    for (const downSeg of downstreamSegments) {
      if (downSeg.suprimentoInsumoPct < 90) {
        // Bônus expressivo por destrancar a cadeia produtiva de mercadorias no Brasil
        alinhamentoMercado += Math.min(2.5, (100 - downSeg.suprimentoInsumoPct) * 0.035);
      }
    }

    // C. Viabilidade de Insumos a Montante (Cadeia de Suprimentos para Produzir):
    // Verifica se os insumos necessários para operar esta indústria estão disponíveis no país
    if (Array.isArray(building.insumos) && building.insumos.length > 0) {
      for (const insumoNome of building.insumos) {
        const supplierSeg = segmentos.find(s =>
          s.produtoGerado?.toLowerCase().includes(insumoNome.toLowerCase()) ||
          s.nome.toLowerCase().includes(insumoNome.toLowerCase())
        );

        if (supplierSeg) {
          if (supplierSeg.suprimentoInsumoPct >= 75) {
            // Insumo abundante no mercado nacional -> Margens elevadas e operação facilitada
            alinhamentoMercado += 0.4;
          } else if (supplierSeg.suprimentoInsumoPct < 40) {
            // Insumo escasso no mercado -> Custo extra de importação e gargalo
            alinhamentoMercado -= 0.3;
          }
        }
      }
    }
  }

  // 4. Vocações Regionais e Setoriais do Estado / Microrregião
  const stateInfo = BRAZIL_STATES_LOCATIONS.find(s => s.uf === uf);
  if (stateInfo && stateInfo.vocacoes) {
    const isVocational = stateInfo.vocacoes.some(v =>
      v.toLowerCase().includes(building.nome.toLowerCase()) ||
      building.nome.toLowerCase().includes(v.toLowerCase()) ||
      v.toLowerCase().includes(building.produtoFinal.toLowerCase()) ||
      building.produtoFinal.toLowerCase().includes(v.toLowerCase())
    );
    if (isVocational) {
      alinhamentoMercado += 1.3;
    }
  }

  return Number((valorAgregado + alinhamentoMercado).toFixed(3));
}

export interface AutonomousInvestmentInspection {
  caixaProprioBi: number;
  pibLocalBi: number;
  minReservaBi: number;
  saldoDisponivelParaObraBi: number;
  temMargemAutoInvestimento: boolean;
  melhorObraRoiId: string | null;
  melhorObraRoiNome: string | null;
  melhorObraScore: number;
  custoMelhorObraBi: number;
}

/**
 * Inspeciona a viabilidade fiscal de investimento autônomo e identifica a obra com maior ROI
 * Regra de Unicidade: Se o município já possui obra instalada ou em obras, inspeciona unicamente a expansão (+1 nível) dessa obra.
 */
export function inspectAutonomousInvestmentForEntity(
  state: GameState,
  type: 'municipio' | 'estado',
  id: string,
  uf: string,
  microId?: string
): AutonomousInvestmentInspection {
  if (type === 'municipio') {
    const caixa = getMunicipalityCashBi(state, id, uf) ?? (state.caixaMunicipal?.[id] ?? 0.20);
    const pibLocal = state.pibMunicipal?.[id] ?? 1.2;
    const minReserva = Math.max(0.02, 0.05 * pibLocal);
    const saldoDisponivel = Math.max(0, caixa - minReserva);

    // 1. Verifica se o município já tem uma fábrica instalada
    const existingSlot = state.slotsOcupados?.[id] || Object.values(state.slotsOcupados || {}).find(s => isSameMuni(s.municipioId, s.nomeMunicipio, id));
    
    if (existingSlot) {
      const building = INDUSTRY_CATALOG_MAP[existingSlot.tipoIndustriaId] || INDUSTRY_CATALOG.find(b => b.id === existingSlot.tipoIndustriaId);
      const currentLevel = existingSlot.nivel || 1;
      const targetLevel = currentLevel + 1;
      
      if (building && targetLevel <= MAX_FACTORY_LEVEL) {
        const costBi = calculateFactoryCostByLevel(building.custoInicialBi || 1.0, targetLevel);
        const months = building.tempoConstrucao || 12;
        const custoMensalBi = costBi / months;
        const score = avaliarMaiorRetorno(state, building, uf, id) * 1.35;
        const temMargem = caixa >= custoMensalBi * 1.5;

        return {
          caixaProprioBi: caixa,
          pibLocalBi: pibLocal,
          minReservaBi: minReserva,
          saldoDisponivelParaObraBi: saldoDisponivel,
          temMargemAutoInvestimento: temMargem,
          melhorObraRoiId: building.id,
          melhorObraRoiNome: `${building.nome} (Nível ${targetLevel})`,
          melhorObraScore: score,
          custoMelhorObraBi: costBi
        };
      }
    }

    // 2. Se vazio, inspeciona catálogo disponível para nova indústria Nível 1
    let bestOption: { id: string; nome: string; score: number; cost: number; custoMensal: number } | null = null;

    for (const building of INDUSTRY_CATALOG) {
      const isTypeInMacroActive = microId && Object.values(state.slotsOcupados || {}).some(
        slot => slot.microrregiaoId === microId && slot.tipoIndustriaId === building.id
      );
      const isTypeInMacroPending = microId && (state.construcoesEmAndamento || []).some(
        obra => obra.microrregiaoId === microId && obra.tipoIndustriaId === building.id
      );
      if (isTypeInMacroActive || isTypeInMacroPending) continue;

      const cost = building.custoInicialBi || (building.custoInicial ? building.custoInicial / 1_000_000_000 : 0.5);
      const months = building.tempoConstrucao || 12;
      const custoMensal = cost / months;
      const score = avaliarMaiorRetorno(state, building, uf, id);

      if (!bestOption || score > bestOption.score) {
        bestOption = { id: building.id, nome: building.nome, score, cost, custoMensal };
      }
    }

    const temMargem = !!bestOption && caixa >= (bestOption.custoMensal * 1.5);

    return {
      caixaProprioBi: caixa,
      pibLocalBi: pibLocal,
      minReservaBi: minReserva,
      saldoDisponivelParaObraBi: saldoDisponivel,
      temMargemAutoInvestimento: temMargem,
      melhorObraRoiId: bestOption?.id || null,
      melhorObraRoiNome: bestOption?.nome || null,
      melhorObraScore: bestOption?.score || 0,
      custoMelhorObraBi: bestOption?.cost || 0
    };
  } else {
    // ESTADO
    const caixa = state.caixaEstadual?.[uf] ?? 5.0;
    const stateInfo = BRAZIL_STATES_LOCATIONS.find(s => s.uf === uf);
    const pibLocal = state.pibEstadual?.[uf] ?? stateInfo?.pibBi ?? 50;
    const minReserva = Math.max(0.1, 0.02 * pibLocal);
    const saldoDisponivel = Math.max(0, caixa - minReserva);

    let bestOption: { id: string; nome: string; score: number; cost: number; custoMensal: number } | null = null;

    for (const building of INDUSTRY_CATALOG) {
      const cost = building.custoInicialBi || (building.custoInicial ? building.custoInicial / 1_000_000_000 : 0.5);
      const months = building.tempoConstrucao || 12;
      const custoMensal = cost / months;
      const score = avaliarMaiorRetorno(state, building, uf, `${uf.toLowerCase()}-capital`);

      if (!bestOption || score > bestOption.score) {
        bestOption = { id: building.id, nome: building.nome, score, cost, custoMensal };
      }
    }

    const temMargem = !!bestOption && caixa >= (bestOption.custoMensal * 2.0);

    return {
      caixaProprioBi: caixa,
      pibLocalBi: pibLocal,
      minReservaBi: minReserva,
      saldoDisponivelParaObraBi: saldoDisponivel,
      temMargemAutoInvestimento: temMargem,
      melhorObraRoiId: bestOption?.id || null,
      melhorObraRoiNome: bestOption?.nome || null,
      melhorObraScore: bestOption?.score || 0,
      custoMelhorObraBi: bestOption?.cost || 0
    };
  }
}

/**
 * Sistema de Autonomia de Investimento Local e Seleção Inteligente de Obras para Municípios e Estados
 * 
 * Regras Centrais e Federativas:
 * 1. Independência das Filas:
 *    - Fila Federal (PAC): Até 10 obras simultâneas no país.
 *    - Fila Estadual (Governadores): Até 3 obras simultâneas por Estado.
 *    - Fila Municipal (Prefeituras): Limite estrito de 1 obra simultânea por MICRORREGIÃO.
 * 2. Gatilho de Investimento pelo Maior Retorno (ROI) & Mercado de Mercadorias:
 *    - Se o Estado ou Município tem saldo em caixa para honrar a parcela mensal da obra, ele licita a obra com MAIOR RETORNO econômico e fiscal.
 * 3. Unicidade de Tipo de Obra por Município:
 *    - Um município pode ter no máximo 1 tipo de indústria.
 *    - Se o município já possui indústria instalada (ou em construção), o Governador e o Prefeito SÓ PODEM EXPANDIR (+1 nível até MAX_FACTORY_LEVEL) essa mesma obra.
 *    - Se estiver vazio, pode receber uma nova indústria (Nível 1) respeitando a capacidade da microrregião.
 */
export function simulateLocalAutonomousInvestments(state: GameState): void {
  if (!state.caixaMunicipal) state.caixaMunicipal = {};
  if (!state.caixaEstadual) state.caixaEstadual = {};
  if (!state.construcoesEmAndamento) state.construcoesEmAndamento = [];
  if (!state.slotsOcupados) state.slotsOcupados = {};

  // 1. ESTADOS: Processamento de Autonomia de Investimento Estadual (Governadores)
  // Cada Estado pode ter até 3 obras simultâneas em sua fila estadual.
  for (const stateInfo of BRAZIL_STATES_LOCATIONS) {
    const uf = stateInfo.uf;
    const currentCash = state.caixaEstadual[uf] ?? 5.0;

    // Se o Estado tem caixa muito baixo, pula
    if (currentCash < 0.01) {
      continue;
    }

    const stateObras = (state.construcoesEmAndamento || []).filter(
      o => o.uf === uf && o.esfera === 'estadual'
    );

    // Limite de até 3 obras simultâneas por Estado
    if (stateObras.length >= 3) {
      continue;
    }

    const microList = BRAZIL_MICROREGIONS_BY_UF[uf] || [];
    const viableStateOptions: Array<{
      muni: any;
      micro: any;
      building: any;
      costBi: number;
      custoMensalBi: number;
      score: number;
      isUpgrade: boolean;
      targetLevel: number;
    }> = [];

    for (const micro of microList) {
      const totalMunisInMicro = micro.municipios?.length || 1;

      for (const muni of micro.municipios) {
        // Checa se o município já tem obra estadual em andamento
        const hasActiveStateObraInMuni = (state.construcoesEmAndamento || []).some(
          o => isSameMuni(o.municipioId, o.nomeMunicipio, muni.id, muni.nome) && o.esfera === 'estadual'
        );
        if (hasActiveStateObraInMuni) {
          continue;
        }

        // REGRA DE OURO: Verifica se já existe slot ocupado ou obra no município
        const existingSlot = state.slotsOcupados?.[muni.id] || Object.values(state.slotsOcupados || {}).find(
          s => isSameMuni(s.municipioId, s.nomeMunicipio, muni.id, muni.nome)
        );

        if (existingSlot) {
          // Se JÁ EXISTE CONSTRUÇÃO: O Governador SÓ PODE EXPANDIR (+1 Nível) a indústria preexistente!
          const currentLvl = existingSlot.nivel || 1;
          if (currentLvl < MAX_FACTORY_LEVEL) {
            const nextLvl = currentLvl + 1;
            const building = INDUSTRY_CATALOG_MAP[existingSlot.tipoIndustriaId] || INDUSTRY_CATALOG.find(b => b.id === existingSlot.tipoIndustriaId);
            if (building) {
              const costBi = calculateFactoryCostByLevel(building.custoInicialBi || 1.0, nextLvl);
              const months = building.tempoConstrucao || 12;
              const custoMensalBi = costBi / months;

              if (currentCash >= custoMensalBi) {
                const score = avaliarMaiorRetorno(state, building, uf, muni.id) * 1.50; // Bônus de expansão
                viableStateOptions.push({
                  muni,
                  micro,
                  building,
                  costBi,
                  custoMensalBi,
                  score,
                  isUpgrade: true,
                  targetLevel: nextLvl
                });
              }
            }
          }
        } else {
          // Se VAZIO: Verifica se o slot está livre e se a microrregião comporta nova indústria
          if (!isMunicipioSlotAvailable(state, muni.id)) {
            continue;
          }

          const occupied = getOccupiedSlotsCountInMicrorregiao(state, micro.id, micro);
          const capacity = getMicrorregiaoCapacity(totalMunisInMicro);
          if (occupied >= capacity) {
            continue;
          }

          // Unicidade de tipo de indústria na Microrregião
          const availableOptions = INDUSTRY_CATALOG.filter(building => {
            const isTypeInMacroActive = Object.values(state.slotsOcupados || {}).some(
              slot => slot.microrregiaoId === micro.id && slot.tipoIndustriaId === building.id
            );
            const isTypeInMacroPending = (state.construcoesEmAndamento || []).some(
              obra => obra.microrregiaoId === micro.id && obra.tipoIndustriaId === building.id
            );
            return !isTypeInMacroActive && !isTypeInMacroPending;
          });

          for (const building of availableOptions) {
            const costBi = building.custoInicialBi || (building.custoInicial ? building.custoInicial / 1_000_000_000 : 0.5);
            const months = building.tempoConstrucao || 12;
            const custoMensalBi = costBi / months;

            if (currentCash >= custoMensalBi) {
              const score = avaliarMaiorRetorno(state, building, uf, muni.id);
              viableStateOptions.push({
                muni,
                micro,
                building,
                costBi,
                custoMensalBi,
                score,
                isUpgrade: false,
                targetLevel: 1
              });
            }
          }
        }
      }
    }

    if (viableStateOptions.length > 0) {
      // Ordena por maior ROI econômico e estratégico
      viableStateOptions.sort((a, b) => b.score - a.score);
      const selected = viableStateOptions[0];

      const gov = (state.governadores || []).find(g => g.uf === uf);
      const autorNomeGov = gov ? `Governador ${gov.nome} (${uf})` : `Governo do Estado de ${stateInfo.nome}`;

      const res = queueIndustryConstruction(state, {
        uf: uf,
        microrregiaoId: selected.micro.id,
        municipioId: selected.muni.id,
        tipoIndustriaId: selected.building.id,
        nomeMunicipio: selected.muni.nome,
        microrregiaoNome: selected.micro.nome,
        esfera: 'estadual',
        autorNome: autorNomeGov,
        autorCargo: 'Governador'
      });

      if (res.success) {
        state.construcoesEmAndamento = res.updatedState.construcoesEmAndamento;
        state.caixaEstadual = res.updatedState.caixaEstadual;
        state.caixaMunicipal = res.updatedState.caixaMunicipal;
        if (res.updatedState.noticiasRecentes) state.noticiasRecentes = res.updatedState.noticiasRecentes;
        if (res.updatedState.historyLog) state.historyLog = res.updatedState.historyLog;
      }
    }
  }

  // 2. MUNICÍPIOS: Processamento de Autonomia de Investimento Municipal (Prefeitos)
  // REGRA REQUISITADA: Limitar 1 obra por vez por MICRORREGIÃO!
  const microrregioesComObraMunicipal = new Set<string>();

  // Identifica microrregiões que já possuem obras municipais ativas ou na fila
  for (const obra of (state.construcoesEmAndamento || [])) {
    if (obra.esfera === 'municipal') {
      const microKey = obra.microrregiaoId ? `${obra.uf}_${obra.microrregiaoId}` : `${obra.uf}_muni_${obra.municipioId}`;
      microrregioesComObraMunicipal.add(microKey);
    }
  }

  for (const [uf, microList] of Object.entries(BRAZIL_MICROREGIONS_BY_UF)) {
    for (const micro of microList) {
      const microKey = `${uf}_${micro.id}`;

      // Se esta microrregião já possui uma obra municipal ativa ou na fila, nenhuma outra prefeitura da microrregião inicia obra neste mês
      if (microrregioesComObraMunicipal.has(microKey)) {
        continue;
      }

      const totalMunisInMicro = micro.municipios?.length || 1;
      const viableMuniOptions: Array<{
        muni: any;
        building: any;
        costBi: number;
        custoMensalBi: number;
        score: number;
        isUpgrade: boolean;
        targetLevel: number;
      }> = [];

      for (const muni of micro.municipios) {
        const currentCash = getMunicipalityCashBi(state, muni.id, uf) ?? (state.caixaMunicipal[muni.id] ?? 0.25);

        // Se caixa do município é menor que 0.005 Bi (R$ 5 Mi), pula
        if (currentCash < 0.005) {
          continue;
        }

        // REGRA DE OURO: Verifica se já existe indústria no município
        const existingSlot = state.slotsOcupados?.[muni.id] || Object.values(state.slotsOcupados || {}).find(
          s => isSameMuni(s.municipioId, s.nomeMunicipio, muni.id, muni.nome)
        );

        if (existingSlot) {
          // Se JÁ EXISTE CONSTRUÇÃO: O Prefeito SÓ PODE EXPANDIR (+1 Nível) a indústria preexistente!
          const currentLvl = existingSlot.nivel || 1;
          if (currentLvl < MAX_FACTORY_LEVEL) {
            const nextLvl = currentLvl + 1;
            const building = INDUSTRY_CATALOG_MAP[existingSlot.tipoIndustriaId] || INDUSTRY_CATALOG.find(b => b.id === existingSlot.tipoIndustriaId);
            if (building) {
              const costBi = calculateFactoryCostByLevel(building.custoInicialBi || 1.0, nextLvl);
              const months = building.tempoConstrucao || 12;
              const custoMensalBi = costBi / months;

              if (currentCash >= custoMensalBi) {
                const score = avaliarMaiorRetorno(state, building, uf, muni.id) * 1.40;
                viableMuniOptions.push({
                  muni,
                  building,
                  costBi,
                  custoMensalBi,
                  score,
                  isUpgrade: true,
                  targetLevel: nextLvl
                });
              }
            }
          }
        } else {
          // Se VAZIO: Verifica slot disponível na microrregião para instalação Nível 1
          if (!isMunicipioSlotAvailable(state, muni.id)) {
            continue;
          }

          const occupied = getOccupiedSlotsCountInMicrorregiao(state, micro.id, micro);
          const capacity = getMicrorregiaoCapacity(totalMunisInMicro);
          if (occupied >= capacity) {
            continue;
          }

          const availableOptions = INDUSTRY_CATALOG.filter(building => {
            const isTypeInMacroActive = Object.values(state.slotsOcupados || {}).some(
              slot => slot.microrregiaoId === micro.id && slot.tipoIndustriaId === building.id
            );
            const isTypeInMacroPending = (state.construcoesEmAndamento || []).some(
              obra => obra.microrregiaoId === micro.id && obra.tipoIndustriaId === building.id
            );
            return !isTypeInMacroActive && !isTypeInMacroPending;
          });

          if (availableOptions.length === 0) continue;

          for (const b of availableOptions) {
            const costBi = b.custoInicialBi || (b.custoInicial ? b.custoInicial / 1_000_000_000 : 0.5);
            const months = b.tempoConstrucao || 12;
            const custoMensalBi = costBi / months;

            if (currentCash >= custoMensalBi) {
              const score = avaliarMaiorRetorno(state, b, uf, muni.id);
              viableMuniOptions.push({
                muni,
                building: b,
                costBi,
                custoMensalBi,
                score,
                isUpgrade: false,
                targetLevel: 1
              });
            }
          }
        }
      }

      if (viableMuniOptions.length > 0) {
        // Ordena por maior pontuação no mercado de mercadorias e ROI
        viableMuniOptions.sort((a, b) => b.score - a.score);
        const selected = viableMuniOptions[0];

        const res = queueIndustryConstruction(state, {
          uf: uf,
          microrregiaoId: micro.id,
          municipioId: selected.muni.id,
          tipoIndustriaId: selected.building.id,
          nomeMunicipio: selected.muni.nome,
          microrregiaoNome: micro.nome,
          esfera: 'municipal',
          autorNome: `Prefeitura Municipal de ${selected.muni.nome}`,
          autorCargo: 'Prefeito'
        });

        if (res.success) {
          microrregioesComObraMunicipal.add(microKey);
          state.construcoesEmAndamento = res.updatedState.construcoesEmAndamento;
          state.caixaEstadual = res.updatedState.caixaEstadual;
          state.caixaMunicipal = res.updatedState.caixaMunicipal;
          if (res.updatedState.noticiasRecentes) state.noticiasRecentes = res.updatedState.noticiasRecentes;
          if (res.updatedState.historyLog) state.historyLog = res.updatedState.historyLog;
        }
      }
    }
  }
}


