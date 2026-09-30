/**
 * Party Financial & Dossier Intelligence Engine (Caixa do Partido & Dossiê Partidário)
 * Divergência 2.0 / Planalto Simulator
 * 
 * Regras e Estrutura Financeira:
 * 1. Fundo Partidário (Ordinário): Recursos públicos da União distribuídos mensalmente pelo TSE conforme a votação/bancada.
 * 2. Fundo Especial de Financiamento de Campanha (Fundo Eleitoral / "Fundão"): Bilhões reservados para campanhas eleitorais.
 * 3. Caixa 2 / Caixa Paralelo: Fundos ocultos geridos pela cúpula da sigla, alimentados por esquemas e desvios.
 * 4. Arrecadação Própria / Dízimo Parlamentar: Contribuição mensal obrigatória dos deputados, senadores e cargos de confiança.
 * 5. Custo Operacional: Manutenção de diretórios nacionais e estaduais, assessoria jurídica de ponta, pesquisas e propaganda partidária.
 */

import { GameState, PoliticalParty, PartyFinancas, PartyEscandalo, PartyFaccao } from '../types';

/**
 * Retorna ou calcula deterministicamente a estrutura financeira completa de um Partido (em R$ Milhões).
 */
export function calculatePartyFinances(party: PoliticalParty, state?: GameState): PartyFinancas {
  if (!party) {
    return {
      caixaTotal: 50.0,
      fundoPartidarioAnual: 30.0,
      fundoEleitoral: 150.0,
      caixaParalelo: 10.0,
      arrecadacaoPrivadaMensal: 1.5,
      custoOperacionalMensal: 2.0,
      emendasDistribuidasAnoMi: 120.0
    };
  }

  // Se já tiver objeto estruturado completo
  if (party.financas && party.financas.caixaTotal > 0) {
    return party.financas;
  }

  const deputados = party.deputados || 10;
  const senadores = party.senadores || 2;
  const totalParlamentares = deputados + (senadores * 2);

  // 1. Fundo Partidário Anual (Orçamento público total de ~R$ 1.1 Bilhão distribuído)
  // ~95% distribuído proporcionalmente aos votos/bancada da Câmara
  const baseFundoPartidario = Math.max(12.0, Number(((deputados / 513) * 850 + 8.5).toFixed(2)));

  // 2. Fundo Eleitoral / Fundão (Orçamento total de ~R$ 4.9 Bilhões)
  const baseFundoEleitoral = Math.max(35.0, Number(((deputados / 513) * 3600 + (senadores / 81) * 900 + 15).toFixed(2)));

  // 3. Caixa 2 / Caixa Paralelo (acumulado por influência e pragmatismo fisiológico)
  let baseCaixa2 = party.caixaParalelo || 15.0;
  if (!party.caixaParalelo) {
    if (party.posicaoAtual === 'centrao') baseCaixa2 = Math.min(120.0, deputados * 1.35 + 25.0);
    else if (party.posicaoAtual === 'base') baseCaixa2 = Math.min(90.0, deputados * 1.1 + 18.0);
    else baseCaixa2 = Math.min(80.0, deputados * 0.95 + 12.0);
  }

  // 4. Arrecadação Privada Mensal (Dízimo de parlamentares e doações)
  const arrecadacaoMensal = Number((totalParlamentares * 0.045 + 0.35).toFixed(2));

  // 5. Custo Operacional Mensal (sedes, advogados, marketing)
  const custoMensal = Number((totalParlamentares * 0.038 + 0.65).toFixed(2));

  // 6. Caixa Total Líquido Disponível (Reserva acumulada oficial + fundos correntes)
  const reservaOficial = (baseFundoPartidario * 0.6) + (arrecadacaoMensal * 12 * 0.5) - (custoMensal * 12 * 0.4);
  const caixaTotal = Number((Math.max(15.0, reservaOficial + baseCaixa2 * 0.75)).toFixed(2));

  // 7. Volume de Emendas sob controle da cúpula da sigla
  const emendasDistribuidas = Number((deputados * 32.5 + senadores * 45.0).toFixed(1));

  const financas: PartyFinancas = {
    caixaTotal,
    fundoPartidarioAnual: baseFundoPartidario,
    fundoEleitoral: baseFundoEleitoral,
    caixaParalelo: Number(baseCaixa2.toFixed(2)),
    arrecadacaoPrivadaMensal: arrecadacaoMensal,
    custoOperacionalMensal: custoMensal,
    emendasDistribuidasAnoMi: emendasDistribuidas
  };

  party.financas = financas;
  party.caixaTotal = financas.caixaTotal;
  party.fundoPartidarioAnual = financas.fundoPartidarioAnual;
  party.fundoEleitoral = financas.fundoEleitoral;
  party.caixaParalelo = financas.caixaParalelo;
  party.arrecadacaoPrivadaMensal = financas.arrecadacaoPrivadaMensal;
  party.custoOperacionalMensal = financas.custoOperacionalMensal;

  return financas;
}

/**
 * Sincroniza e hidrata as finanças de todos os partidos no estado do jogo.
 */
export function syncAllPartiesFinances(state: GameState): void {
  if (!state || !Array.isArray(state.partidos)) return;

  state.partidos.forEach(party => {
    calculatePartyFinances(party, state);
  });
}

/**
 * Calcula o Índice de Poder Político e Financeiro da Legenda (0 a 100).
 */
export function getPartyPowerScore(party: PoliticalParty): {
  score: number;
  categoria: 'Hegemônico' | 'Gigante' | 'Fiel da Balança' | 'Médio Porte' | 'Bancada Nanica';
  descricao: string;
} {
  const financas = party.financas || calculatePartyFinances(party);
  const depScore = (party.deputados || 0) * 0.45;
  const senScore = (party.senadores || 0) * 0.85;
  const cashScore = (financas.caixaTotal || 50) * 0.18;
  const fundoScore = (financas.fundoEleitoral || 100) * 0.05;

  const total = Math.min(100, Math.round(depScore + senScore + cashScore + fundoScore));

  if (total >= 80) {
    return {
      score: total,
      categoria: 'Hegemônico',
      descricao: 'Superpotência partidária com caixa bilionário e bancada capaz de travar ou aprovar qualquer pauta.'
    };
  }
  if (total >= 55) {
    return {
      score: total,
      categoria: 'Gigante',
      descricao: 'Grande legenda com altíssimo fundo eleitoral, influência em ministérios e postos chave no Congresso.'
    };
  }
  if (total >= 35) {
    return {
      score: total,
      categoria: 'Fiel da Balança',
      descricao: 'Bancada estratégica essencial para maioria simples ou qualificada, com alta capacidade de negociação de emendas.'
    };
  }
  if (total >= 18) {
    return {
      score: total,
      categoria: 'Médio Porte',
      descricao: 'Legenda média com foco em bases regionais, comissões setoriais e defesa de nichos eleitorais.'
    };
  }
  return {
    score: total,
    categoria: 'Bancada Nanica',
    descricao: 'Legenda combativa com poucos assentos, dependente de federações e articulação vocal no plenário.'
  };
}

/**
 * Transfere recursos ou aplica desvios no Caixa do Partido (ex: negociação política, acerto de lideranças).
 */
export function modifyPartyFunds(party: PoliticalParty, deltaMi: number, reason: string): {
  oldCaixa: number;
  newCaixa: number;
  log: string;
} {
  const fin = calculatePartyFinances(party);
  const oldCaixa = fin.caixaTotal;
  fin.caixaTotal = Math.max(1.0, Number((fin.caixaTotal + deltaMi).toFixed(2)));
  party.caixaTotal = fin.caixaTotal;
  party.financas = fin;

  return {
    oldCaixa,
    newCaixa: fin.caixaTotal,
    log: `Caixa do ${party.sigla} ajustado de R$ ${oldCaixa.toFixed(1)} Mi para R$ ${fin.caixaTotal.toFixed(1)} Mi (${reason}).`
  };
}
