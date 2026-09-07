import { GameState, EconomySegment, SectorCategory, PoliticaSalarioMinimo, SocialClassDetail, MonthlySocialMobilityReport, SocialMobilityFlow, SocialMobilitySectorImpact, SocialMobilityHistoryEntry } from '../types';
import { INITIAL_ECONOMY_SEGMENTS } from '../data/economySegmentsData';
import { INDUSTRIAL_CONSUMER_PRODUCTS, getAllCalculatedProducts } from '../data/industrialProductsData';
import { consumePresidentialAction } from './actionLogic';

export interface CommodityBasketItem {
  id: string;
  categoria: string;
  nome: string;
  icone: string;
  segmentoRefId: string;
  custoBasePorClasse: {
    classe_e: number;
    classe_d: number;
    classe_c: number;
    classe_b: number;
    classe_a: number;
  };
}

/**
 * Base commodity baskets by social class reflecting consumption patterns in Brazil (R$ / month).
 */
export const BASE_COMMODITY_BASKET: CommodityBasketItem[] = [
  {
    id: 'alim',
    categoria: 'Alimentação & Agro',
    nome: 'Alimentos Básicos, Proteínas, Carnes, Grãos & Laticínios',
    icone: '🌾',
    segmentoRefId: 'acougue',
    custoBasePorClasse: {
      classe_e: 480,
      classe_d: 740,
      classe_c: 1420,
      classe_b: 2850,
      classe_a: 6500
    }
  },
  {
    id: 'energia',
    categoria: 'Energia & Combustível',
    nome: 'Conta de Luz, Gás de Cozinha & Combustíveis',
    icone: '⚡',
    segmentoRefId: 'usinas_de_energia',
    custoBasePorClasse: {
      classe_e: 180,
      classe_d: 290,
      classe_c: 650,
      classe_b: 1300,
      classe_a: 3200
    }
  },
  {
    id: 'transporte',
    categoria: 'Transporte Urbano & Mobilidade',
    nome: 'Transporte Coletivo, Rodovias, Ônibus & Manutenção',
    icone: '🚌',
    segmentoRefId: 'estradas',
    custoBasePorClasse: {
      classe_e: 140,
      classe_d: 260,
      classe_c: 580,
      classe_b: 1400,
      classe_a: 3800
    }
  },
  {
    id: 'habitacao',
    categoria: 'Habitação & Saneamento',
    nome: 'Moradia, Centro Urbano, Água Tratada & Saneamento',
    icone: '🏠',
    segmentoRefId: 'centro_da_cidade',
    custoBasePorClasse: {
      classe_e: 150,
      classe_d: 340,
      classe_c: 850,
      classe_b: 2100,
      classe_a: 6500
    }
  },
  {
    id: 'saude',
    categoria: 'Saúde & Fármacos',
    nome: 'Medicamentos, Hospitais, Higiene & Planos de Saúde',
    icone: '💊',
    segmentoRefId: 'hospitais',
    custoBasePorClasse: {
      classe_e: 70,
      classe_d: 140,
      classe_c: 380,
      classe_b: 950,
      classe_a: 2500
    }
  },
  {
    id: 'vestuario_bens',
    categoria: 'Indústria Têxtil & Bens de Consumo',
    nome: 'Vestuário, Calçados, Manufaturados & Eletros',
    icone: '👕',
    segmentoRefId: 'confeccoes',
    custoBasePorClasse: {
      classe_e: 50,
      classe_d: 120,
      classe_c: 320,
      classe_b: 800,
      classe_a: 3500
    }
  }
];

export function getBaseBasketTotal(classeId: 'classe_e' | 'classe_d' | 'classe_c' | 'classe_b' | 'classe_a'): number {
  return BASE_COMMODITY_BASKET.reduce((acc, item) => acc + item.custoBasePorClasse[classeId], 0);
}

/**
 * Calculates and updates the 5 social classes structure dynamically based on the current Minimum Wage.
 * Rules:
 * - Classe E: Menos de 1 Salário Mínimo (< 1 SM)
 * - Classe D: Entre 1 a 2 Salários Mínimos (1 a 2 SM)
 * - Classe C: Entre 2 a 5 Salários Mínimos (2 a 5 SM)
 * - Classe B: Entre 5 a 10 Salários Mínimos (5 a 10 SM)
 * - Classe A: Acima de 10 Salários Mínimos (> 10 SM)
 */
export function calculateSocialClassesForSM(
  salarioMinimo: number, 
  existingClasses?: {
    classeE: SocialClassDetail;
    classeD: SocialClassDetail;
    classeC: SocialClassDetail;
    classeB: SocialClassDetail;
    classeA: SocialClassDetail;
  }
) {
  const sm = Math.max(1000, Math.round(salarioMinimo));

  const baseE = getBaseBasketTotal('classe_e');
  const baseD = getBaseBasketTotal('classe_d');
  const baseC = getBaseBasketTotal('classe_c');
  const baseB = getBaseBasketTotal('classe_b');
  const baseA = getBaseBasketTotal('classe_a');

  return {
    classeE: {
      id: 'classe_e' as const,
      nome: 'Classe E (Vulnerável)',
      faixaSalariosMinimos: 'Menos de 1 Salário Mínimo (< 1 SM)',
      faixaMinSM: 0,
      faixaMaxSM: 1,
      populacaoMilhoes: existingClasses?.classeE?.populacaoMilhoes ?? 30.0,
      rendaMediaMensal: Math.round(sm * 0.78),
      poupancaAcumuladaBi: existingClasses?.classeE?.poupancaAcumuladaBi ?? 8.5,
      taxaDesempregoPct: existingClasses?.classeE?.taxaDesempregoPct ?? 14.2,
      requerEscolaridade: 'fundamental' as const,
      segmentosConsumoPrincipais: ['p02', 'p15', 's04', 't04', 't06', 't11'],
      custoCestaConsumoBase: baseE,
      custoCestaConsumoAtual: existingClasses?.classeE?.custoCestaConsumoAtual ?? baseE,
      saldoMensalFamiliar: existingClasses?.classeE?.saldoMensalFamiliar ?? Math.round(sm * 0.78 - baseE),
      variacaoPopulacaoMes: existingClasses?.classeE?.variacaoPopulacaoMes ?? 0,
      tendenciaMobilidade: existingClasses?.classeE?.tendenciaMobilidade ?? 'estavel',
      impactoImpostosMesPct: existingClasses?.classeE?.impactoImpostosMesPct ?? 30.0
    },
    classeD: {
      id: 'classe_d' as const,
      nome: 'Classe D (Trabalhadora)',
      faixaSalariosMinimos: '1 a 2 Salários Mínimos (1 a 2 SM)',
      faixaMinSM: 1,
      faixaMaxSM: 2,
      populacaoMilhoes: existingClasses?.classeD?.populacaoMilhoes ?? 80.0,
      rendaMediaMensal: Math.round(sm * 1.5),
      poupancaAcumuladaBi: existingClasses?.classeD?.poupancaAcumuladaBi ?? 45.0,
      taxaDesempregoPct: existingClasses?.classeD?.taxaDesempregoPct ?? 8.5,
      requerEscolaridade: 'medio' as const,
      segmentosConsumoPrincipais: ['t01', 's05', 's11', 't07', 't10', 't20'],
      custoCestaConsumoBase: baseD,
      custoCestaConsumoAtual: existingClasses?.classeD?.custoCestaConsumoAtual ?? baseD,
      saldoMensalFamiliar: existingClasses?.classeD?.saldoMensalFamiliar ?? Math.round(sm * 1.5 - baseD),
      variacaoPopulacaoMes: existingClasses?.classeD?.variacaoPopulacaoMes ?? 0,
      tendenciaMobilidade: existingClasses?.classeD?.tendenciaMobilidade ?? 'estavel',
      impactoImpostosMesPct: existingClasses?.classeD?.impactoImpostosMesPct ?? 31.5
    },
    classeC: {
      id: 'classe_c' as const,
      nome: 'Classe C (Média Técnica)',
      faixaSalariosMinimos: '2 a 5 Salários Mínimos (2 a 5 SM)',
      faixaMinSM: 2,
      faixaMaxSM: 5,
      populacaoMilhoes: existingClasses?.classeC?.populacaoMilhoes ?? 70.0,
      rendaMediaMensal: Math.round(sm * 3.5),
      poupancaAcumuladaBi: existingClasses?.classeC?.poupancaAcumuladaBi ?? 120.0,
      taxaDesempregoPct: existingClasses?.classeC?.taxaDesempregoPct ?? 5.8,
      requerEscolaridade: 'tecnico' as const,
      segmentosConsumoPrincipais: ['s15', 's03', 't14', 't06', 't12', 't09'],
      custoCestaConsumoBase: baseC,
      custoCestaConsumoAtual: existingClasses?.classeC?.custoCestaConsumoAtual ?? baseC,
      saldoMensalFamiliar: existingClasses?.classeC?.saldoMensalFamiliar ?? Math.round(sm * 3.5 - baseC),
      variacaoPopulacaoMes: existingClasses?.classeC?.variacaoPopulacaoMes ?? 0,
      tendenciaMobilidade: existingClasses?.classeC?.tendenciaMobilidade ?? 'estavel',
      impactoImpostosMesPct: existingClasses?.classeC?.impactoImpostosMesPct ?? 33.0
    },
    classeB: {
      id: 'classe_b' as const,
      nome: 'Classe B (Alta Média)',
      faixaSalariosMinimos: '5 a 10 Salários Mínimos (5 a 10 SM)',
      faixaMinSM: 5,
      faixaMaxSM: 10,
      populacaoMilhoes: existingClasses?.classeB?.populacaoMilhoes ?? 25.0,
      rendaMediaMensal: Math.round(sm * 7.5),
      poupancaAcumuladaBi: existingClasses?.classeB?.poupancaAcumuladaBi ?? 210.0,
      taxaDesempregoPct: existingClasses?.classeB?.taxaDesempregoPct ?? 3.2,
      requerEscolaridade: 'superior' as const,
      segmentosConsumoPrincipais: ['t08', 't05', 't10', 't18', 't19', 's17'],
      custoCestaConsumoBase: baseB,
      custoCestaConsumoAtual: existingClasses?.classeB?.custoCestaConsumoAtual ?? baseB,
      saldoMensalFamiliar: existingClasses?.classeB?.saldoMensalFamiliar ?? Math.round(sm * 7.5 - baseB),
      variacaoPopulacaoMes: existingClasses?.classeB?.variacaoPopulacaoMes ?? 0,
      tendenciaMobilidade: existingClasses?.classeB?.tendenciaMobilidade ?? 'estavel',
      impactoImpostosMesPct: existingClasses?.classeB?.impactoImpostosMesPct ?? 34.5
    },
    classeA: {
      id: 'classe_a' as const,
      nome: 'Classe A (Elite / Empresarial)',
      faixaSalariosMinimos: 'Acima de 10 Salários Mínimos (> 10 SM)',
      faixaMinSM: 10,
      faixaMaxSM: null,
      populacaoMilhoes: existingClasses?.classeA?.populacaoMilhoes ?? 10.0,
      rendaMediaMensal: Math.round(sm * 22.0),
      poupancaAcumuladaBi: existingClasses?.classeA?.poupancaAcumuladaBi ?? 650.0,
      taxaDesempregoPct: existingClasses?.classeA?.taxaDesempregoPct ?? 1.5,
      requerEscolaridade: 'superior' as const,
      segmentosConsumoPrincipais: ['t02', 't14', 's17', 'p13', 't08', 't16'],
      custoCestaConsumoBase: baseA,
      custoCestaConsumoAtual: existingClasses?.classeA?.custoCestaConsumoAtual ?? baseA,
      saldoMensalFamiliar: existingClasses?.classeA?.saldoMensalFamiliar ?? Math.round(sm * 22.0 - baseA),
      variacaoPopulacaoMes: existingClasses?.classeA?.variacaoPopulacaoMes ?? 0,
      tendenciaMobilidade: existingClasses?.classeA?.tendenciaMobilidade ?? 'estavel',
      impactoImpostosMesPct: existingClasses?.classeA?.impactoImpostosMesPct ?? 36.0
    }
  };
}

/**
 * Ensures all 60 economy segments exist with input-output dependency fields and minimum wage metrics.
 */
export function ensureEconomySegments(state: GameState): EconomySegment[] {
  // Ensure Minimum Wage policy and value
  if (!state.economia.salarioMinimo) {
    state.economia.salarioMinimo = 1518;
  }
  if (!state.economia.politicaSalarioMinimo) {
    state.economia.politicaSalarioMinimo = 'inflacao_pib';
  }
  if (state.economia.reajusteSalarioMinimoPct === undefined) {
    state.economia.reajusteSalarioMinimoPct = 6.8;
  }
  // Impact on Federal Social Security & Entitlements (INSS, BPC, Seguro-Desemprego)
  // Base 1412 -> each R$ 1 adds ~R$ 0.38 Bi/year
  state.economia.custoPrevidenciaAnualBi = Number((Math.max(0, state.economia.salarioMinimo - 1412) * 0.38).toFixed(1));
  state.economia.pressaoFolhaEmpresasPct = Number(((state.economia.salarioMinimo / 1412 - 1) * 12).toFixed(1));

  // Ensure demographic macro state exists
  if (!state.economia.populacaoMilhoes) {
    state.economia.populacaoMilhoes = 215.0;
  }
  if (!state.economia.poderCompraIndice) {
    state.economia.poderCompraIndice = 100.0;
  }
  if (!state.economia.idh) {
    state.economia.idh = 0.760;
  }
  if (!state.economia.expectativaVidaAnos) {
    state.economia.expectativaVidaAnos = 76.5;
  }
  if (!state.economia.qualificacaoTecnicaPct) {
    state.economia.qualificacaoTecnicaPct = 32.0;
  }
  if (!state.economia.ensinoSuperiorPct) {
    state.economia.ensinoSuperiorPct = 21.0;
  }
  if (!state.economia.mobilidadeUrbanaIndice) {
    state.economia.mobilidadeUrbanaIndice = 70.0;
  }

  // Generate / Synchronize 5 Social Classes defined by Minimum Wage
  state.economia.classesSociais = calculateSocialClassesForSM(
    state.economia.salarioMinimo,
    state.economia.classesSociais
  );

  // Initialize baseline Social Mobility Report and History if absent
  if (!state.economia.relatorioMobilidadeSocial || !state.economia.relatorioMobilidadeSocial.fluxos) {
    const cs = state.economia.classesSociais;
    state.economia.relatorioMobilidadeSocial = {
      ascensoesTotalMilhoes: 0.48,
      rebaixamentosTotalMilhoes: 0.18,
      saldoLiquidoMilhoes: 0.30,
      ascensoesClasseC: 0.35,
      rebaixamentosClasseC: 0.12,
      custoCestaBasicaNacional: 1150,
      pressaoPrecosIndustriaPct: 0.8,
      impactoCargaTributariaPct: state.aliquotaImposto || 33.0,
      impactoInflacaoMensalPct: Number(((state.economia.inflation || 4.2) / 12).toFixed(2)),
      destaqueMes: '📈 Dinâmica Social Ativa: Aumento do emprego e renda geram ascensão líquida para as Classes D e C, ampliando a demanda por bens duráveis.',
      fluxos: [
        {
          id: 'flow_init_e_d',
          origem: 'classe_e',
          destino: 'classe_d',
          origemNome: 'Classe E (Vulnerável)',
          destinoNome: 'Classe D (Trabalhadora)',
          quantidadeMilhoes: 0.28,
          tipo: 'ascensao',
          motivoPrincipal: 'Contratação no setor de serviços e expansão da renda básica.',
          fatorChave: 'renda_real'
        },
        {
          id: 'flow_init_d_c',
          origem: 'classe_d',
          destino: 'classe_c',
          origemNome: 'Classe D (Trabalhadora)',
          destinoNome: 'Classe C (Nova Classe Média)',
          quantidadeMilhoes: 0.35,
          tipo: 'ascensao',
          motivoPrincipal: 'Custo da cesta estável, cursos técnicos e acesso a carnês/financiamento.',
          fatorChave: 'custo_cesta'
        },
        {
          id: 'flow_init_c_d',
          origem: 'classe_c',
          destino: 'classe_d',
          origemNome: 'Classe C (Média)',
          destinoNome: 'Classe D (Trabalhadora)',
          quantidadeMilhoes: 0.12,
          tipo: 'rebaixamento',
          motivoPrincipal: 'Impacto dos juros do cartão de crédito e despesas emergenciais.',
          fatorChave: 'juros_credito'
        }
      ],
      impactosSetoriais: [
        {
          segmentoId: 'fabricas_de_ti',
          segmentoNome: 'Fábricas de TI & Eletrônicos',
          icone: '💻',
          categoria: 'Bens Duráveis',
          variacaoDemandaPct: 3.5,
          impactoFinanceiroBi: 2.8,
          tipoEfeito: 'aumento_demanda',
          descricao: 'Ascensão à Classe C impulsiona procura por eletrônicos, computadores e celulares.'
        },
        {
          segmentoId: 'fabricas_automotivas',
          segmentoNome: 'Fábricas Automotivas',
          icone: '🚗',
          categoria: 'Mobilidade',
          variacaoDemandaPct: 2.8,
          impactoFinanceiroBi: 3.4,
          tipoEfeito: 'aumento_demanda',
          descricao: 'Maior procura por motocicletas de baixa cilindrada e veículos de entrada.'
        },
        {
          segmentoId: 'centro_da_cidade',
          segmentoNome: 'Centro da Cidade & Habitação',
          icone: '🏛️',
          categoria: 'Moradia',
          variacaoDemandaPct: 2.2,
          impactoFinanceiroBi: 4.1,
          tipoEfeito: 'aumento_demanda',
          descricao: 'Expansão de habitações urbanas e infraestrutura de serviços.'
        },
        {
          segmentoId: 'hospitais',
          segmentoNome: 'Hospitais & Saúde Pública',
          icone: '🏥',
          categoria: 'Saúde Pública',
          variacaoDemandaPct: 1.5,
          impactoFinanceiroBi: 1.2,
          tipoEfeito: 'sobrecarga_publica',
          descricao: 'População de baixa renda mantém alta demanda por atendimentos ambulatoriais e leitos.'
        }
      ],
      historico: [
        {
          mes: Math.max(1, (state.mes || 1) - 2),
          ano: state.ano || 2026,
          rotuloTempo: `Mês ${Math.max(1, (state.mes || 1) - 2)}/${state.ano || 2026}`,
          distribuicaoMilhoes: {
            classe_e: 31.0,
            classe_d: 59.5,
            classe_c: 89.2,
            classe_b: 25.1,
            classe_a: 10.2
          },
          ascensoesMilhoes: 0.35,
          rebaixamentosMilhoes: 0.22,
          saldoLiquidoMilhoes: 0.13,
          ascensoesClasseC: 0.25,
          rebaixamentosClasseC: 0.14,
          rendaMediaReal: 5313,
          custoCestaBasica: 1140,
          desempregoPct: 7.8,
          inflacaoPct: 4.5
        },
        {
          mes: Math.max(1, (state.mes || 1) - 1),
          ano: state.ano || 2026,
          rotuloTempo: `Mês ${Math.max(1, (state.mes || 1) - 1)}/${state.ano || 2026}`,
          distribuicaoMilhoes: {
            classe_e: 30.5,
            classe_d: 59.8,
            classe_c: 89.6,
            classe_b: 25.0,
            classe_a: 10.1
          },
          ascensoesMilhoes: 0.42,
          rebaixamentosMilhoes: 0.19,
          saldoLiquidoMilhoes: 0.23,
          ascensoesClasseC: 0.30,
          rebaixamentosClasseC: 0.11,
          rendaMediaReal: 5313,
          custoCestaBasica: 1145,
          desempregoPct: 7.6,
          inflacaoPct: 4.3
        },
        {
          mes: state.mes || 1,
          ano: state.ano || 2026,
          rotuloTempo: `Mês ${state.mes || 1}/${state.ano || 2026}`,
          distribuicaoMilhoes: {
            classe_e: cs.classeE.populacaoMilhoes,
            classe_d: cs.classeD.populacaoMilhoes,
            classe_c: cs.classeC.populacaoMilhoes,
            classe_b: cs.classeB.populacaoMilhoes,
            classe_a: cs.classeA.populacaoMilhoes
          },
          ascensoesMilhoes: 0.48,
          rebaixamentosMilhoes: 0.18,
          saldoLiquidoMilhoes: 0.30,
          ascensoesClasseC: 0.35,
          rebaixamentosClasseC: 0.12,
          rendaMediaReal: cs.classeC.rendaMediaMensal,
          custoCestaBasica: 1150,
          desempregoPct: Number((state.economia.unemployment || 7.4).toFixed(1)),
          inflacaoPct: Number((state.economia.inflation || 4.2).toFixed(1))
        }
      ]
    };
  }

  if (!state.economiaSegmentos || !Array.isArray(state.economiaSegmentos) || state.economiaSegmentos.length !== 37 || (state.economiaSegmentos[0] && state.economiaSegmentos[0].id.startsWith('p0'))) {
    state.economiaSegmentos = JSON.parse(JSON.stringify(INITIAL_ECONOMY_SEGMENTS));
    return state.economiaSegmentos;
  }
  state.economiaSegmentos.forEach(seg => {
    if (seg.caixaBi === undefined) {
      seg.caixaBi = Number((seg.producaoAnualBi * 0.25).toFixed(1));
    }
    if (seg.salarioMedioSegmento === undefined) {
      seg.salarioMedioSegmento = Math.round((state.economia.salarioMinimo || 1518) * 2.0);
    }
  });
  return state.economiaSegmentos;
}

/**
 * Simulates the monthly input-output supply chain matrix across 60 segments,
 * calculating input sufficiency, efficiency %, import shortfalls, export surpluses,
 * trade balance, price indices, minimum wage effects, and demographic class satisfaction.
 */
export function simulateMonthlyEconomySegments(nextState: GameState): GameState {
  const segments = ensureEconomySegments(nextState);

  // -------------------------------------------------------------
  // STEP 0: Demographic & Human Capital State Initialization
  // -------------------------------------------------------------
  if (!nextState.economia.populacaoMilhoes) {
    nextState.economia.populacaoMilhoes = 215.0;
  }
  if (!nextState.economia.poderCompraIndice) {
    nextState.economia.poderCompraIndice = 100.0;
  }
  if (!nextState.economia.idh) {
    nextState.economia.idh = 0.760;
  }
  if (!nextState.economia.expectativaVidaAnos) {
    nextState.economia.expectativaVidaAnos = 76.5;
  }
  if (!nextState.economia.qualificacaoTecnicaPct) {
    nextState.economia.qualificacaoTecnicaPct = 32.0;
  }
  if (!nextState.economia.ensinoSuperiorPct) {
    nextState.economia.ensinoSuperiorPct = 21.0;
  }
  if (!nextState.economia.mobilidadeUrbanaIndice) {
    nextState.economia.mobilidadeUrbanaIndice = 70.0;
  }
  if (nextState.economia.reservaInternacional === undefined || nextState.economia.reservaInternacional === null) {
    nextState.economia.reservaInternacional = 345.0;
  }

  // Update dynamic 5 Social Classes according to Minimum Wage
  nextState.economia.classesSociais = calculateSocialClassesForSM(
    nextState.economia.salarioMinimo || 1518,
    nextState.economia.classesSociais
  );

  // -------------------------------------------------------------
  // STEP 0.1: Public Services Impact on Education, Health & Longevity
  // -------------------------------------------------------------
  const educacaoSeg = segments.find(s => s.id === 't07'); // Educação Pública & Univ
  const saudeSeg = segments.find(s => s.id === 't06'); // SUS Hospitais
  const transporteSeg = segments.find(s => s.id === 't04'); // Transporte Urbano
  const saneamentoSeg = segments.find(s => s.id === 't11'); // Saneamento

  const educacaoCov = educacaoSeg?.coberturaGarantidaUniaoPct || 100;
  const saudeCov = saudeSeg?.coberturaGarantidaUniaoPct || 100;
  const transporteCov = transporteSeg?.coberturaGarantidaUniaoPct || 100;
  const saneamentoCov = saneamentoSeg?.coberturaGarantidaUniaoPct || 100;

  // Education funding determines Technical & Higher Education Rates
  const newTecnico = Math.max(15, Math.min(50, nextState.economia.qualificacaoTecnicaPct + (educacaoCov >= 90 ? 0.1 : -0.2)));
  const newSuperior = Math.max(10, Math.min(40, nextState.economia.ensinoSuperiorPct + (educacaoCov >= 90 ? 0.08 : -0.15)));
  nextState.economia.qualificacaoTecnicaPct = Number(newTecnico.toFixed(1));
  nextState.economia.ensinoSuperiorPct = Number(newSuperior.toFixed(1));

  // Health & Sanitation funding determines Life Expectancy & IDH
  const healthScore = (saudeCov * 0.6) + (saneamentoCov * 0.4);
  const newLifeExp = Math.max(70.0, Math.min(84.0, nextState.economia.expectativaVidaAnos + (healthScore >= 85 ? 0.02 : -0.05)));
  nextState.economia.expectativaVidaAnos = Number(newLifeExp.toFixed(2));

  // Transit coverage affects urban mobility
  nextState.economia.mobilidadeUrbanaIndice = Math.max(30, Math.min(100, Math.round(transporteCov * 0.8 + 20)));

  // Calculate IDH (0.650 to 0.950)
  const eduIndex = (nextState.economia.ensinoSuperiorPct / 40) * 0.5 + (nextState.economia.qualificacaoTecnicaPct / 50) * 0.5;
  const healthIndex = (nextState.economia.expectativaVidaAnos - 60) / 25;
  const incomeIndex = Math.min(1.0, nextState.economia.poderCompraIndice / 130);
  const calculatedIdh = (eduIndex * 0.35) + (healthIndex * 0.35) + (incomeIndex * 0.30);
  nextState.economia.idh = Number(Math.max(0.650, Math.min(0.950, calculatedIdh)).toFixed(3));

  // Check Labor Bottleneck (Apagão de Mão de Obra Qualificada)
  const laborBottleneck = nextState.economia.ensinoSuperiorPct < 22.0 || nextState.economia.qualificacaoTecnicaPct < 30.0;
  nextState.economia.apagaoMaoDeObraQualificada = laborBottleneck;

  // Exact Year-by-Year Demographic Cohort Simulation (0 to 100 years)
  if (!nextState.economia.faixasEtarias || !nextState.economia.faixasEtarias.populacaoPorIdade || nextState.economia.faixasEtarias.populacaoPorIdade.length !== 101) {
    const defaultPop = Array.from({ length: 101 }, (_, i) => {
      if (i <= 14) return 2.81;
      if (i >= 15 && i < 65) return 2.80;
      return Math.max(0.1, 1.4 - (i - 65) * 0.035);
    });
    nextState.economia.faixasEtarias = {
      populacaoPorIdade: defaultPop,
      criancasMilhoes: 42.2,
      ativasMilhoes: 139.8,
      idososMilhoes: 20.5,
      nascimentosAnoAtual: 2.6
    };
  }
  if (!nextState.economia.idadeAposentadoria) {
    nextState.economia.idadeAposentadoria = 65;
  }
  if (!nextState.economia.taxaNatalidadePerMil) {
    nextState.economia.taxaNatalidadePerMil = 13.5;
  }
  if (!nextState.economia.politicaNatalidade) {
    nextState.economia.politicaNatalidade = 'neutra';
  }

  let fe = nextState.economia.faixasEtarias;
  let pop = fe.populacaoPorIdade;

  let natRate = nextState.economia.taxaNatalidadePerMil;
  if (nextState.economia.politicaNatalidade === 'incentivo') {
    natRate += 3.0;
    nextState.economia.orcamentoLivre = Number((nextState.economia.orcamentoLivre - 1.25).toFixed(1)); // R$ 15 Bi/year
  } else if (nextState.economia.politicaNatalidade === 'planejamento') {
    natRate = Math.max(8.0, natRate - 1.5);
  }
  natRate = Math.max(8.0, natRate - (nextState.economia.idh - 0.75) * 4.0);
  nextState.economia.taxaNatalidadePerMil = Number(natRate.toFixed(2));

  // Women of childbearing age: ages 15 to 45
  let womenChildbearing = 0;
  for (let age = 15; age <= 45; age++) {
    womenChildbearing += (pop[age] || 2.8);
  }
  const monthlyBirths = (womenChildbearing * (natRate / 1000)) / 12;
  fe.nascimentosAnoAtual = Number((fe.nascimentosAnoAtual + monthlyBirths).toFixed(2));

  const lifeExpectancy = nextState.economia.expectativaVidaAnos || 76.5;

  // Monthly exact year-by-year demographic cohort aging (0 to 100)
  const newPop = new Array(101).fill(0);
  for (let age = 100; age >= 1; age--) {
    const popAtAge = pop[age] || 0;
    const prevAge = pop[age - 1] || 0;
    const mortalityRate = age >= lifeExpectancy ? 0.08 + (age - lifeExpectancy) * 0.02 : 0.001 + (age / 12000);
    const agingOut = popAtAge / 12;
    const agingIn = prevAge / 12;
    const deaths = popAtAge * (mortalityRate / 12);

    let updated = popAtAge - agingOut + agingIn - deaths;
    newPop[age] = Number(Math.max(0.01, updated).toFixed(4));
  }

  // Age 0
  const pop0 = pop[0] || 2.8;
  const mortality0 = 0.012 / 12;
  newPop[0] = Number(Math.max(0.1, pop0 - (pop0 / 12) + monthlyBirths - (pop0 * mortality0)).toFixed(4));

  fe.populacaoPorIdade = newPop;
  const retirementAge = nextState.economia.idadeAposentadoria || 65;

  let criancas = 0;
  let ativas = 0;
  let idosos = 0;

  for (let age = 0; age <= 100; age++) {
    const val = newPop[age];
    if (age <= 14) criancas += val;
    else if (age >= 15 && age < retirementAge) ativas += val;
    else idosos += val;
  }

  fe.criancasMilhoes = Number(criancas.toFixed(2));
  fe.ativasMilhoes = Number(ativas.toFixed(2));
  fe.idososMilhoes = Number(idosos.toFixed(2));

  nextState.economia.populacaoMilhoes = Number((criancas + ativas + idosos).toFixed(2));

  // Previdência cost calculation based on retired elderly count and minimum wage
  const minWageVal = nextState.economia.salarioMinimo || 1518;
  const mensalPrevidenciaBi = (fe.idososMilhoes * (minWageVal * 1.35)) / 1_000_000_000;
  nextState.economia.custoPrevidenciaAnualBi = Number((mensalPrevidenciaBi * 12).toFixed(1));

  // Human Capital / Education quality boost to workforce efficiency
  if (educacaoCov >= 85) {
    segments.forEach(s => {
      s.eficienciaProducaoPct = Math.min(100, Number(((s.eficienciaProducaoPct || 80) + 0.1).toFixed(1)));
    });
  }

  // Real purchasing power index calculation (Wage Growth vs Inflation & Unemployment)
  const wageGrowth = (nextState.economia.pibGrowth * 0.4) - (nextState.economia.inflation * 0.3) - (nextState.economia.unemployment * 0.2);
  const newPoderCompra = Math.max(60, Math.min(160, nextState.economia.poderCompraIndice + (wageGrowth * 0.1)));
  nextState.economia.poderCompraIndice = Number(newPoderCompra.toFixed(1));

  // Population & Purchasing Power Demand Multiplier (215M = base 1.0)
  const populationRatio = nextState.economia.populacaoMilhoes / 215.0;
  const purchasingPowerFactor = nextState.economia.poderCompraIndice / 100.0;
  const finalConsumerDemandMultiplier = populationRatio * purchasingPowerFactor;

  // -------------------------------------------------------------
  // STEP 1: Compute Total Demand for each Segment from 3 Fronts
  // Front 1: Consumo Populacional (Classes Sociais A-E)
  // Front 2: Consumo Industrial (Demandas de Insumos de Fábricas Ativas)
  // Front 3: Consumo da Fila de Construção / PAC (Aço, cimento, máquinas, energia, combustível)
  // -------------------------------------------------------------
  const calculatedProductsForDemand = getAllCalculatedProducts(segments, {
    aliquotaImposto: nextState.aliquotaImposto || 33.0,
    impostoConsumo: nextState.impostoConsumo !== undefined ? nextState.impostoConsumo : 15.0,
    impostoIndustria: nextState.impostoIndustria !== undefined ? nextState.impostoIndustria : 10.0,
    impostoRenda: nextState.impostoRenda !== undefined ? nextState.impostoRenda : 8.0,
    impostoUnicoAtivo: !!nextState.impostoUnicoAtivo
  }, (nextState.economia.inflation || 4.2) / 12, nextState.economia.indicePrecosAcumulado);

  const classPopulations = {
    classe_e: nextState.economia.classesSociais?.classeE?.populacaoMilhoes ?? 30.0,
    classe_d: nextState.economia.classesSociais?.classeD?.populacaoMilhoes ?? 80.0,
    classe_c: nextState.economia.classesSociais?.classeC?.populacaoMilhoes ?? 70.0,
    classe_b: nextState.economia.classesSociais?.classeB?.populacaoMilhoes ?? 25.0,
    classe_a: nextState.economia.classesSociais?.classeA?.populacaoMilhoes ?? 10.0,
  };

  // FRONT 1: Consumo Populacional por classe
  const consumoPopulacionalMap: { [segId: string]: number } = {};
  calculatedProductsForDemand.forEach(item => {
    const segId = item.product.segmentoId;
    if (!consumoPopulacionalMap[segId]) {
      consumoPopulacionalMap[segId] = 0;
    }
    const famE = classPopulations.classe_e * 0.30;
    const famD = classPopulations.classe_d * 0.30;
    const famC = classPopulations.classe_c * 0.30;
    const famB = classPopulations.classe_b * 0.30;
    const famA = classPopulations.classe_a * 0.30;

    const annualDemandBi = (
      (item.gastosMensaisPorClasse.classe_e * famE * 12) +
      (item.gastosMensaisPorClasse.classe_d * famD * 12) +
      (item.gastosMensaisPorClasse.classe_c * famC * 12) +
      (item.gastosMensaisPorClasse.classe_b * famB * 12) +
      (item.gastosMensaisPorClasse.classe_a * famA * 12)
    ) / 1_000_000_000;

    consumoPopulacionalMap[segId] += annualDemandBi;
  });

  // FRONT 2: Consumo Industrial (Insumos entre indústrias)
  const consumoIndustrialMap: { [segId: string]: number } = {};
  segments.forEach(seg => {
    if (seg.insumoRequeridoId) {
      if (!consumoIndustrialMap[seg.insumoRequeridoId]) {
        consumoIndustrialMap[seg.insumoRequeridoId] = 0;
      }
      const ratioProducao = seg.capacidadeMaxBi > 0 ? (seg.producaoAnualBi / seg.capacidadeMaxBi) : 1.0;
      const demandaEfetivaInsumo = (seg.demandaInsumoBi || 15) * Math.max(0.5, Math.min(1.5, ratioProducao));
      consumoIndustrialMap[seg.insumoRequeridoId] += demandaEfetivaInsumo;
    }
  });

  // FRONT 3: Consumo da Fila de Construção / Obras do PAC
  const consumoObrasMap: { [segId: string]: number } = {};
  const activeConstructionsCount = (nextState.construcoesEmAndamento || []).length;

  if (activeConstructionsCount > 0) {
    consumoObrasMap['centros_metalurgicos'] = activeConstructionsCount * 0.20; // Aço e liga
    consumoObrasMap['campos_madeireiros'] = activeConstructionsCount * 0.12; // Madeira
    consumoObrasMap['carpintarias'] = activeConstructionsCount * 0.10; // Materiais de obra
    consumoObrasMap['fabrica_de_motores'] = activeConstructionsCount * 0.15; // Maquinário pesado
    consumoObrasMap['fabricas_de_ferramentas'] = activeConstructionsCount * 0.12; // Ferramentas
    consumoObrasMap['usinas_de_energia'] = activeConstructionsCount * 0.10; // Canteiros energizados
    consumoObrasMap['refinamento_de_petroleo'] = activeConstructionsCount * 0.10; // Combustível / Asfalto
    consumoObrasMap['estradas'] = activeConstructionsCount * 0.08; // Fretes e logística
  }

  // Consolidação da Demanda Total por Segmento
  const totalDemandMap: { [segmentId: string]: number } = {};

  segments.forEach(seg => {
    const popDemand = (consumoPopulacionalMap[seg.id] ?? (seg.producaoAnualBi * 0.65)) * finalConsumerDemandMultiplier;
    const indDemand = consumoIndustrialMap[seg.id] || 0;
    const obraDemand = consumoObrasMap[seg.id] || 0;

    const elasticity = seg.natureza === 'publico' ? 1.0 : 0.95;
    const totalDemand = (popDemand * elasticity) + indDemand + obraDemand;

    totalDemandMap[seg.id] = Number(totalDemand.toFixed(1));
  });

  // -------------------------------------------------------------
  // STEP 2: Input-Output Resolution Pass (Supply vs. Demand)
  // -------------------------------------------------------------
  let totalExportacoesBi = 0;
  let totalImportacoesBi = 0;
  let totalCustoImportacaoExtraBi = 0;

  segments.forEach(seg => {
    const demand = totalDemandMap[seg.id] || seg.producaoAnualBi;
    seg.demandaNacionalBi = Number(demand.toFixed(1));

    const balance = seg.producaoAnualBi - demand;
    seg.saldoComercialBi = Number(balance.toFixed(1));

    if (balance >= 0) {
      totalExportacoesBi += balance;
    } else {
      const deficit = Math.abs(balance);
      totalImportacoesBi += deficit;
    }
  });

  // -------------------------------------------------------------
  // STEP 3: Downstream Efficiency & Production Calculation
  // -------------------------------------------------------------
  const selicDrag = (nextState.economia.selic - 10) * 0.005;
  const pibFactor = 1 + (nextState.economia.pibGrowth / 100);

  let sumAtendimentoDe = 0;
  let countDe = 0;
  let sumAtendimentoC = 0;
  let countC = 0;
  let sumAtendimentoAB = 0;
  let countAB = 0;

  let totalGovernmentImportCostUSD = 0;

  segments.forEach(seg => {
    const provider = segments.find(s => s.id === seg.insumoRequeridoId);

    if (provider) {
      const providerDemand = totalDemandMap[provider.id] || provider.producaoAnualBi;
      const supplyRatio = providerDemand > 0 ? provider.producaoAnualBi / providerDemand : 1.0;
      
      const missingInputBi = seg.demandaInsumoBi * (1 - supplyRatio);
      const monthlyNeededBRL = missingInputBi / 12;

      let remainingMonthlyNeededBRL = monthlyNeededBRL;

      // 1. Consume from Strategic Stockpile if available
      if (seg.reservaInsumoEstocadaBRL && seg.reservaInsumoEstocadaBRL > 0 && remainingMonthlyNeededBRL > 0) {
        const consumeAmount = Math.min(seg.reservaInsumoEstocadaBRL, remainingMonthlyNeededBRL);
        seg.reservaInsumoEstocadaBRL = Number((seg.reservaInsumoEstocadaBRL - consumeAmount).toFixed(4));
        remainingMonthlyNeededBRL -= consumeAmount;
      }

      // 2. If there's still a shortage and Government Live Import is active, import the rest in real-time
      if (remainingMonthlyNeededBRL > 0 && seg.insumosImportadosGoverno) {
        const monthlyUSDCost = remainingMonthlyNeededBRL / (nextState.economia.dolar || 5.35);
        seg.insumosImportadosCustoUSD = Number(monthlyUSDCost.toFixed(3));
        totalGovernmentImportCostUSD += monthlyUSDCost;
        remainingMonthlyNeededBRL = 0; // completely satisfied by live import
      } else {
        seg.insumosImportadosCustoUSD = 0;
      }

      // 3. Compute the final supply ratio for the segment
      const satisfiedBRL = monthlyNeededBRL - remainingMonthlyNeededBRL;
      const coverageRatio = monthlyNeededBRL > 0 ? satisfiedBRL / monthlyNeededBRL : 1.0;
      const finalSupplyRatio = supplyRatio + (1 - supplyRatio) * coverageRatio;

      seg.suprimentoInsumoPct = Math.min(100, Math.max(20, Math.round(finalSupplyRatio * 100)));

      // 4. If any shortage remains, it is imported by the private sector at a premium cost
      if (remainingMonthlyNeededBRL > 0) {
        seg.custoImportacaoExtraBi = Number((remainingMonthlyNeededBRL * 12 * 0.25).toFixed(2));
        totalCustoImportacaoExtraBi += seg.custoImportacaoExtraBi;
      } else {
        seg.custoImportacaoExtraBi = 0;
      }
    } else {
      seg.suprimentoInsumoPct = 100;
      seg.custoImportacaoExtraBi = 0;
      seg.insumosImportadosCustoUSD = 0;
    }

    let eff = seg.suprimentoInsumoPct;
    if (seg.creditoBndesAtivo) eff += 10;
    if (seg.investimentoEstruturanteAtivo) eff += 15;
    if (seg.incentivoFiscalAtivo) eff += 5;

    // Public Segment Union Maintenance Coverage & Population Cost Escalation
    if (seg.natureza === 'publico') {
      const baseCost = seg.custoManutencaoUniaoBi || 20.0;
      seg.custoManutencaoUniaoBi = Number((baseCost * populationRatio).toFixed(1));

      let unionCoverage = 100;
      if (nextState.economia.orcamentoLivre < 15) {
        unionCoverage = Math.max(50, Math.round((nextState.economia.orcamentoLivre / 15) * 100));
      }
      seg.coberturaGarantidaUniaoPct = unionCoverage;
      
      if (unionCoverage < 100) {
        eff = Math.max(30, Math.round(eff * (unionCoverage / 100)));
      }
    } else {
      seg.coberturaGarantidaUniaoPct = 100;
    }

    // Labor Qualification Bottleneck Penalty for High-Tech / Advanced Segments
    if (nextState.economia.apagaoMaoDeObraQualificada && (seg.id === 's17' || seg.id === 's07' || seg.id === 't05' || seg.id === 't19')) {
      eff = Math.max(40, eff - 20);
    }

    seg.eficienciaProducaoPct = Math.min(130, Math.round(eff));

    // Calculate Monthly Production Growth Rate
    // If the sector is importing privately (represented by suprimentoInsumoPct < 100), they still obtain
    // physical inputs at a higher premium. Therefore, the bottleneck penalty should act as a mild growth-friction
    // penalty (0.01) rather than a physical starvation rate (0.08) that collapses production.
    const inputPenalty = Math.max(0, (100 - seg.suprimentoInsumoPct) * 0.002);
    const policyBonus = (seg.incentivoFiscalAtivo ? 0.3 : 0) + 
                        (seg.creditoBndesAtivo ? 0.4 : 0) + 
                        (seg.investimentoEstruturanteAtivo ? 0.5 : 0);

    const demandPullBonus = seg.demandaNacionalBi > seg.producaoAnualBi ? 0.08 : 0.02;
    const monthlyGrowthRate = (seg.crescimentoMensal || 0.1) + policyBonus + demandPullBonus - inputPenalty - selicDrag;

    const maxUsableCap = seg.capacidadeMaxBi * (seg.eficienciaProducaoPct / 100);
    const newProducao = Math.max(
      5,
      Math.min(maxUsableCap * 1.05, seg.producaoAnualBi * (1 + (monthlyGrowthRate / 100) * Math.max(0.9, Math.min(1.1, pibFactor))))
    );
    const prevProducao = seg.producaoAnualBi;
    seg.producaoAnualBi = Number(newProducao.toFixed(1));

    if (seg.creditoBndesAtivo || seg.investimentoEstruturanteAtivo || seg.demandaNacionalBi > seg.capacidadeMaxBi) {
      seg.capacidadeMaxBi = Number((seg.capacidadeMaxBi * 1.004).toFixed(1));
    }

    // Update Segment Price Index (Gentle, self-correcting price pressure)
    let pricePressure = 0;
    if (seg.suprimentoInsumoPct < 90) {
      pricePressure += (90 - seg.suprimentoInsumoPct) * 0.03;
    }
    if (seg.demandaNacionalBi > seg.producaoAnualBi) {
      const demandExcessPct = ((seg.demandaNacionalBi - seg.producaoAnualBi) / seg.producaoAnualBi) * 100;
      pricePressure += Math.min(1.0, demandExcessPct * 0.02);
    }
    if (seg.subvencaoGovernoBi && seg.subvencaoGovernoBi > 0) {
      pricePressure -= seg.subvencaoGovernoBi * 0.6;
    }
    if (seg.incentivoFiscalAtivo) {
      pricePressure -= 0.5;
    }

    seg.indicePreco = Math.max(75, Math.min(160, Number((seg.indicePreco + pricePressure).toFixed(1))));

    // Update Employment proportional to production growth with inertia, preventing capacity expansion layoffs
    const productionGrowthRatio = prevProducao > 0 ? (newProducao / prevProducao) : 1.0;
    const baseEmpregos = seg.empregosMilhoes;
    // We combine a stable baseline (30%) + production-driven ratio (70% with elasticity)
    seg.empregosMilhoes = Number((baseEmpregos * (0.3 + 0.7 * productionGrowthRatio)).toFixed(2));

    // Update Population Satisfaction / Service Level
    const capacityRatio = seg.producaoAnualBi / seg.capacidadeMaxBi;
    let serviceScore = (capacityRatio * 60) + (seg.suprimentoInsumoPct * 0.4) - ((seg.indicePreco - 100) * 0.4);
    if (seg.subvencaoGovernoBi && seg.subvencaoGovernoBi > 0) serviceScore += 8;
    seg.nivelAtendimentoPopulacao = Math.max(15, Math.min(100, Math.round(serviceScore)));

    // --- SEGMENT CAIXA, EXPANSION, WAGES & LABOR MECHANICS ---
    if (seg.caixaBi === undefined) {
      seg.caixaBi = Number((seg.producaoAnualBi * 0.25).toFixed(1));
    }
    if (seg.salarioMedioSegmento === undefined) {
      seg.salarioMedioSegmento = Math.round((nextState.economia.salarioMinimo || 1518) * 2.0);
    }

    // 1. Monthly profit generation contributing to segment caixa
    const monthlyProfitBi = (seg.producaoAnualBi / 12) * 0.10 * (seg.indicePreco / 100);
    seg.caixaBi = Number((seg.caixaBi + monthlyProfitBi).toFixed(2));

    // 2. Expansion by Threshold X (R$ 45 Bi or proportional)
    const expansionThresholdX = 45.0;
    const hasHighDemand = seg.demandaNacionalBi > seg.producaoAnualBi;

    if (seg.caixaBi >= expansionThresholdX || (hasHighDemand && seg.caixaBi >= 15.0)) {
      seg.caixaBi = Number((seg.caixaBi - 35.0).toFixed(2)); // invest reserves in expansion
      seg.capacidadeMaxBi = Number((seg.capacidadeMaxBi * 1.12).toFixed(1)); // expands segment size
      seg.producaoAnualBi = Number((seg.producaoAnualBi * 1.10).toFixed(1)); // produces more (greater supply)
      seg.indicePreco = Math.max(75, Number((seg.indicePreco - 6).toFixed(1))); // price falls due to increased supply
      seg.demandaInsumoBi = Number((seg.demandaInsumoBi * 1.10).toFixed(1)); // increases input consumption cost
      seg.empregosMilhoes = Number((seg.empregosMilhoes * 1.08).toFixed(2)); // demands more workforce

      nextState.economia.pibGrowth = Math.min(6.5, Number((nextState.economia.pibGrowth + 0.03).toFixed(2)));
    }

    // 3. Labor Market & Wage Adjustments (Shortage vs Trade Deficit)
    const laborShortage = seg.suprimentoInsumoPct < 85 || hasHighDemand || (nextState.economia.unemployment || 7.5) < 6.0;
    if (laborShortage) {
      seg.salarioMedioSegmento = Math.round(seg.salarioMedioSegmento * 1.03);
    } else if (seg.saldoComercialBi < 0) {
      seg.salarioMedioSegmento = Math.max(Math.round((nextState.economia.salarioMinimo || 1518) * 0.9), Math.round(seg.salarioMedioSegmento * 0.98));
    }

    // 4. Sectoral Contraction: Idle Capacity (unallocated workspace) AND Negative Trade Balance simultaneously
    const hasIdleCapacity = seg.producaoAnualBi < seg.capacidadeMaxBi * 0.80;
    const hasNegativeTrade = seg.saldoComercialBi < 0;
    if (hasIdleCapacity && hasNegativeTrade) {
      seg.producaoAnualBi = Math.max(5, Number((seg.producaoAnualBi * 0.95).toFixed(1)));
      seg.capacidadeMaxBi = Math.max(10, Number((seg.capacidadeMaxBi * 0.95).toFixed(1)));
      seg.empregosMilhoes = Math.max(0.1, Number((seg.empregosMilhoes * 0.95).toFixed(2)));
      seg.caixaBi = Number((seg.caixaBi + 2.0).toFixed(2)); // slight relief
    }

    // Weight segment satisfaction according to perfilConsumo if available
    if (seg.perfilConsumo) {
      const p = seg.perfilConsumo;
      const weightDE = p.classeE + p.classeD;
      const weightC = p.classeC;
      const weightAB = p.classeB + p.classeA;

      sumAtendimentoDe += seg.nivelAtendimentoPopulacao * weightDE;
      countDe += weightDE;
      sumAtendimentoC += seg.nivelAtendimentoPopulacao * weightC;
      countC += weightC;
      sumAtendimentoAB += seg.nivelAtendimentoPopulacao * weightAB;
      countAB += weightAB;
    } else {
      const targetClass = seg.classeConsumidoraPrincipal || 'todas';
      if (targetClass === 'classe_de' || targetClass === 'todas') {
        sumAtendimentoDe += seg.nivelAtendimentoPopulacao * 0.2;
        countDe += 0.2;
      }
      if (targetClass === 'classe_c' || targetClass === 'todas') {
        sumAtendimentoC += seg.nivelAtendimentoPopulacao * 0.2;
        countC += 0.2;
      }
      if (targetClass === 'classe_ab' || targetClass === 'todas') {
        sumAtendimentoAB += seg.nivelAtendimentoPopulacao * 0.2;
        countAB += 0.2;
      }
    }
  });

  // -------------------------------------------------------------
  // STEP 4: Social Class Mobility, Commodity Basket & Savings Pass
  // -------------------------------------------------------------
  if (nextState.economia.classesSociais) {
    const cs = nextState.economia.classesSociais;
    const sm = nextState.economia.salarioMinimo || 1518;
    const inflacaoMensal = nextState.economia.inflation / 12;
    const taxObj = {
      aliquotaImposto: nextState.aliquotaImposto || 33.0,
      impostoConsumo: nextState.impostoConsumo !== undefined ? nextState.impostoConsumo : 15.0,
      impostoIndustria: nextState.impostoIndustria !== undefined ? nextState.impostoIndustria : 10.0,
      impostoRenda: nextState.impostoRenda !== undefined ? nextState.impostoRenda : 8.0,
      impostoUnicoAtivo: !!nextState.impostoUnicoAtivo
    };
    const selic = nextState.economia.selic || 10.5;
    const unemp = nextState.economia.unemployment || 7.5;
    const pibGrowth = nextState.economia.pibGrowth || 2.0;

    // 1. Calculate dynamic cost of manufactured products & commodity basket per class based on industrial consumer goods
    const classIds: Array<'classe_e' | 'classe_d' | 'classe_c' | 'classe_b' | 'classe_a'> = [
      'classe_e', 'classe_d', 'classe_c', 'classe_b', 'classe_a'
    ];

    const calculatedProducts = getAllCalculatedProducts(segments, taxObj, inflacaoMensal, nextState.economia.indicePrecosAcumulado);

    const currentBasketCosts: Record<string, number> = {
      classe_e: 0,
      classe_d: 0,
      classe_c: 0,
      classe_b: 0,
      classe_a: 0
    };

    // Calculate sum of all manufactured consumer products for each class
    calculatedProducts.forEach(item => {
      classIds.forEach(cId => {
        currentBasketCosts[cId] += item.gastosMensaisPorClasse[cId];
      });
    });

    // Also factor baseline basket to ensure smooth integration
    let totalBasketPriceIndexes = 0;
    calculatedProducts.forEach(p => {
      totalBasketPriceIndexes += p.fatorPrecoIndustria;
    });
    const avgBasketPriceIndex = calculatedProducts.length > 0 ? totalBasketPriceIndexes / calculatedProducts.length : 100;
    const pressaoPrecosIndustriaPct = Number((avgBasketPriceIndex - 100).toFixed(1));

    // Assign top consumed product IDs per class matching the 15 final consumer products
    cs.classeE.produtosMaisConsumidosIds = ['prod_alimentos_processados', 'prod_educacao', 'prod_saude', 'prod_roupas', 'prod_transporte'];
    cs.classeD.produtosMaisConsumidosIds = ['prod_alimentos_processados', 'prod_roupas', 'prod_transporte', 'prod_alcool', 'prod_saude'];
    cs.classeC.produtosMaisConsumidosIds = ['prod_veiculos', 'prod_eletronicos', 'prod_mobilia', 'prod_lazer', 'prod_transacoes'];
    cs.classeB.produtosMaisConsumidosIds = ['prod_veiculos', 'prod_eletronicos', 'prod_roupas_luxo', 'prod_lazer', 'prod_transacoes'];
    cs.classeA.produtosMaisConsumidosIds = ['prod_roupas_luxo', 'prod_veiculos', 'prod_eletronicos', 'prod_transacoes', 'prod_lazer'];

    // 2. Update dynamic unemployment rates per class
    cs.classeE.taxaDesempregoPct = Number(Math.max(4.5, Math.min(28.0, unemp * 1.85)).toFixed(1));
    cs.classeD.taxaDesempregoPct = Number(Math.max(3.5, Math.min(19.0, unemp * 1.15)).toFixed(1));
    cs.classeC.taxaDesempregoPct = Number(Math.max(2.2, Math.min(13.0, unemp * 0.75)).toFixed(1));
    cs.classeB.taxaDesempregoPct = Number(Math.max(1.0, Math.min(7.5, unemp * 0.42)).toFixed(1));
    cs.classeA.taxaDesempregoPct = Number(Math.max(0.5, Math.min(4.0, unemp * 0.20)).toFixed(1));

    // Dynamic income synchronization with productive sector wages and minimum wage
    const totalEmpregos = segments.reduce((sum, s) => sum + (s.empregosMilhoes || 1), 0);
    const weightedWageSum = segments.reduce((sum, s) => sum + (s.salarioMedioSegmento || 2500) * (s.empregosMilhoes || 1), 0);
    const avgSectorWage = weightedWageSum / (totalEmpregos || 50);
    const minWageVal = nextState.economia.salarioMinimo || 1518;

    cs.classeE.rendaMediaMensal = Math.round(Math.max(minWageVal * 0.75, avgSectorWage * 0.55));
    cs.classeD.rendaMediaMensal = Math.round(Math.max(minWageVal * 1.4, avgSectorWage * 0.95));
    cs.classeC.rendaMediaMensal = Math.round(Math.max(minWageVal * 3.2, avgSectorWage * 1.60));
    cs.classeB.rendaMediaMensal = Math.round(Math.max(minWageVal * 6.8, avgSectorWage * 3.20));
    cs.classeA.rendaMediaMensal = Math.round(Math.max(minWageVal * 18.0, avgSectorWage * 7.50));

    // 3. Update Income, Net Disposable Income, Family Monthly Balance & Savings
    const oldPopulations = {
      classe_e: cs.classeE.populacaoMilhoes,
      classe_d: cs.classeD.populacaoMilhoes,
      classe_c: cs.classeC.populacaoMilhoes,
      classe_b: cs.classeB.populacaoMilhoes,
      classe_a: cs.classeA.populacaoMilhoes
    };

    classIds.forEach(cId => {
      const classDetail = cs[cId === 'classe_e' ? 'classeE' : cId === 'classe_d' ? 'classeD' : cId === 'classe_c' ? 'classeC' : cId === 'classe_b' ? 'classeB' : 'classeA'];
      
      const basketCost = Math.round(currentBasketCosts[cId]);
      classDetail.custoCestaConsumoAtual = basketCost;

      // Effective tax burden on income + consumption
      const taxWeight = cId === 'classe_a' ? 0.38 : cId === 'classe_b' ? 0.34 : cId === 'classe_c' ? 0.30 : cId === 'classe_d' ? 0.26 : 0.22;
      const effectiveTaxPct = Number((taxObj.aliquotaImposto * taxWeight).toFixed(1));
      classDetail.impactoImpostosMesPct = effectiveTaxPct;

      // Disposable income = average gross * (1 - taxes) * employment penalty
      const netIncome = classDetail.rendaMediaMensal * (1 - (effectiveTaxPct / 100)) * (1 - ((classDetail.taxaDesempregoPct / 100) * 0.35));
      const monthlyBalance = Math.round(netIncome - basketCost);
      classDetail.saldoMensalFamiliar = monthlyBalance;

      // Monthly savings delta (millions of households)
      const householdCountMi = classDetail.populacaoMilhoes * 0.30;
      const deltaSavingsBi = (monthlyBalance * householdCountMi * 12) / 1_000_000;
      const realYieldRate = Math.max(0, (selic - nextState.economia.inflation)) / 100 / 12 * 0.65;
      const yieldBi = classDetail.poupancaAcumuladaBi * realYieldRate;

      classDetail.poupancaAcumuladaBi = Math.max(0.5, Number((classDetail.poupancaAcumuladaBi + (deltaSavingsBi / 12) + yieldBi).toFixed(1)));
    });

    // 4. Fluid Transitions (Social Ascensions & Demotions with Detailed Flow Matrix)
    const fluxos: SocialMobilityFlow[] = [];
    let totalAscensoes = 0;
    let totalRebaixamentos = 0;
    let ascensoesClasseC = 0;
    let rebaixamentosClasseC = 0;

    // E -> D Promotion: Superação da extrema pobreza por emprego e cesta acessível
    if (cs.classeE.saldoMensalFamiliar! > 0 && cs.classeE.poupancaAcumuladaBi >= 8.5 && cs.classeE.taxaDesempregoPct <= 16.0) {
      const shift = Math.min(0.50, Number((0.15 + (cs.classeE.saldoMensalFamiliar! / 1000) * 0.20).toFixed(2)));
      if (shift > 0.01) {
        cs.classeE.populacaoMilhoes = Number((cs.classeE.populacaoMilhoes - shift).toFixed(2));
        cs.classeD.populacaoMilhoes = Number((cs.classeD.populacaoMilhoes + shift).toFixed(2));
        totalAscensoes += shift;
        fluxos.push({
          id: 'flow_e_d',
          origem: 'classe_e',
          destino: 'classe_d',
          origemNome: 'Classe E (Vulnerável)',
          destinoNome: 'Classe D (Trabalhadora)',
          quantidadeMilhoes: shift,
          tipo: 'ascensao',
          motivoPrincipal: 'Emprego formal, renda básica superando a cesta e acúmulo de poupança.',
          fatorChave: 'renda_real'
        });
      }
    }

    // D -> C Promotion: Ascensão à Nova Classe Média (Bens duráveis, moto/carro e habitação)
    const saldoD = cs.classeD.saldoMensalFamiliar || 0;
    const poupD = cs.classeD.poupancaAcumuladaBi || 40;
    const qualifTec = nextState.economia.qualificacaoTecnicaPct || 32;

    if (saldoD > 0 && poupD >= 44.0 && qualifTec >= 26.0) {
      // Scale ascensions to Class C based on real disposable income and qualification
      const shift = Math.min(0.60, Number((0.15 + (saldoD / 1800) * 0.25 + (qualifTec > 32 ? 0.08 : 0)).toFixed(2)));
      if (shift > 0.01) {
        cs.classeD.populacaoMilhoes = Number((cs.classeD.populacaoMilhoes - shift).toFixed(2));
        cs.classeC.populacaoMilhoes = Number((cs.classeC.populacaoMilhoes + shift).toFixed(2));
        totalAscensoes += shift;
        ascensoesClasseC += shift;
        fluxos.push({
          id: 'flow_d_c',
          origem: 'classe_d',
          destino: 'classe_c',
          origemNome: 'Classe D (Trabalhadora)',
          destinoNome: 'Classe C (Nova Classe Média)',
          quantidadeMilhoes: shift,
          tipo: 'ascensao',
          motivoPrincipal: 'Salário real acima da cesta, qualificação técnica e ampliação do crédito familiar.',
          fatorChave: 'custo_cesta'
        });
      }
    }

    // C -> B Promotion (Requires higher education degree availability >= 20% & robust savings)
    const saldoC = cs.classeC.saldoMensalFamiliar || 0;
    const poupC = cs.classeC.poupancaAcumuladaBi || 115;
    const supPct = nextState.economia.ensinoSuperiorPct || 21;

    if (saldoC > 0 && poupC >= 120.0 && supPct >= 20.0) {
      const shift = Math.min(0.30, Number((0.08 + (saldoC / 3500) * 0.12).toFixed(2)));
      if (shift > 0.01) {
        cs.classeC.populacaoMilhoes = Number((cs.classeC.populacaoMilhoes - shift).toFixed(2));
        cs.classeB.populacaoMilhoes = Number((cs.classeB.populacaoMilhoes + shift).toFixed(2));
        totalAscensoes += shift;
        fluxos.push({
          id: 'flow_c_b',
          origem: 'classe_c',
          destino: 'classe_b',
          origemNome: 'Classe C (Média)',
          destinoNome: 'Classe B (Alta Média)',
          quantidadeMilhoes: shift,
          tipo: 'ascensao',
          motivoPrincipal: 'Diploma superior, cargos especializados e capacidade de investimento continuado.',
          fatorChave: 'educacao'
        });
      }
    }

    // B -> A Promotion (High savings + economic boom)
    if (cs.classeB.saldoMensalFamiliar! > 0 && cs.classeB.poupancaAcumuladaBi >= 215.0 && pibGrowth >= 1.8) {
      const shift = Math.min(0.12, Number((0.03 + (pibGrowth / 8) * 0.04).toFixed(2)));
      if (shift > 0.01) {
        cs.classeB.populacaoMilhoes = Number((cs.classeB.populacaoMilhoes - shift).toFixed(2));
        cs.classeA.populacaoMilhoes = Number((cs.classeA.populacaoMilhoes + shift).toFixed(2));
        totalAscensoes += shift;
        fluxos.push({
          id: 'flow_b_a',
          origem: 'classe_b',
          destino: 'classe_a',
          origemNome: 'Classe B (Alta Média)',
          destinoNome: 'Classe A (Elite / Empresarial)',
          quantidadeMilhoes: shift,
          tipo: 'ascensao',
          motivoPrincipal: 'Acúmulo patrimonial expressivo, investimentos no mercado de capitais e expansão dos negócios.',
          fatorChave: 'renda_real'
        });
      }
    }

    // Demotions (If suffering from deficit, inflation spike, or depleted savings)
    if (cs.classeA.saldoMensalFamiliar! < -1000 || cs.classeA.poupancaAcumuladaBi < 580.0) {
      const drop = 0.04;
      cs.classeA.populacaoMilhoes = Number((cs.classeA.populacaoMilhoes - drop).toFixed(2));
      cs.classeB.populacaoMilhoes = Number((cs.classeB.populacaoMilhoes + drop).toFixed(2));
      totalRebaixamentos += drop;
      fluxos.push({
        id: 'flow_a_b',
        origem: 'classe_a',
        destino: 'classe_b',
        origemNome: 'Classe A (Elite)',
        destinoNome: 'Classe B (Alta Média)',
        quantidadeMilhoes: drop,
        tipo: 'rebaixamento',
        motivoPrincipal: 'Desvalorização de ativos, juros restritivos e contração do lucro corporativo.',
        fatorChave: 'juros_credito'
      });
    }

    if (cs.classeB.saldoMensalFamiliar! < -400 || cs.classeB.poupancaAcumuladaBi < 185.0) {
      const drop = 0.10;
      cs.classeB.populacaoMilhoes = Number((cs.classeB.populacaoMilhoes - drop).toFixed(2));
      cs.classeC.populacaoMilhoes = Number((cs.classeC.populacaoMilhoes + drop).toFixed(2));
      totalRebaixamentos += drop;
      fluxos.push({
        id: 'flow_b_c',
        origem: 'classe_b',
        destino: 'classe_c',
        origemNome: 'Classe B (Alta Média)',
        destinoNome: 'Classe C (Média)',
        quantidadeMilhoes: drop,
        tipo: 'rebaixamento',
        motivoPrincipal: 'Perda de padrão de consumo discricionário e custo elevado de planos/escolas privadas.',
        fatorChave: 'inflacao_alimentos'
      });
    }

    // C -> D Rebaixamento: Queda por desemprego, alta da cesta de alimentos ou juros de carnês
    if (cs.classeC.saldoMensalFamiliar! < -200 || cs.classeC.poupancaAcumuladaBi < 95.0 || cs.classeC.taxaDesempregoPct > 9.0) {
      const drop = Math.min(0.45, Number((0.14 + (Math.abs(cs.classeC.saldoMensalFamiliar! || 0) / 1200) * 0.15).toFixed(2)));
      cs.classeC.populacaoMilhoes = Number((cs.classeC.populacaoMilhoes - drop).toFixed(2));
      cs.classeD.populacaoMilhoes = Number((cs.classeD.populacaoMilhoes + drop).toFixed(2));
      totalRebaixamentos += drop;
      rebaixamentosClasseC += drop;
      fluxos.push({
        id: 'flow_c_d',
        origem: 'classe_c',
        destino: 'classe_d',
        origemNome: 'Classe C (Média)',
        destinoNome: 'Classe D (Trabalhadora)',
        quantidadeMilhoes: drop,
        tipo: 'rebaixamento',
        motivoPrincipal: 'Inflação de alimentos, perda de emprego formal e endividamento no crédito rotativo.',
        fatorChave: 'inflacao_alimentos'
      });
    }

    // D -> E Rebaixamento: Queda para extrema vulnerabilidade
    if (cs.classeD.saldoMensalFamiliar! < -100 || cs.classeD.poupancaAcumuladaBi < 35.0 || cs.classeD.taxaDesempregoPct > 12.0) {
      const drop = Math.min(0.40, Number((0.18 + (Math.abs(cs.classeD.saldoMensalFamiliar! || 0) / 900) * 0.15).toFixed(2)));
      cs.classeD.populacaoMilhoes = Number((cs.classeD.populacaoMilhoes - drop).toFixed(2));
      cs.classeE.populacaoMilhoes = Number((cs.classeE.populacaoMilhoes + drop).toFixed(2));
      totalRebaixamentos += drop;
      fluxos.push({
        id: 'flow_d_e',
        origem: 'classe_d',
        destino: 'classe_e',
        origemNome: 'Classe D (Trabalhadora)',
        destinoNome: 'Classe E (Vulnerável)',
        quantidadeMilhoes: drop,
        tipo: 'rebaixamento',
        motivoPrincipal: 'Custo do botijão de gás e alimentação básica consumindo toda a renda de subsistência.',
        fatorChave: 'custo_cesta'
      });
    }

    // 5. Total Population Normalization & Trends Recording
    const totalPopCalculated = cs.classeE.populacaoMilhoes + cs.classeD.populacaoMilhoes + cs.classeC.populacaoMilhoes + cs.classeB.populacaoMilhoes + cs.classeA.populacaoMilhoes;
    const targetTotal = nextState.economia.populacaoMilhoes || 215.0;
    const diff = targetTotal - totalPopCalculated;
    if (Math.abs(diff) > 0.01) {
      cs.classeC.populacaoMilhoes = Number((cs.classeC.populacaoMilhoes + diff).toFixed(2));
    }

    // Record monthly delta and trend per class
    const updateTrend = (detail: SocialClassDetail, oldPop: number) => {
      const varPop = Number((detail.populacaoMilhoes - oldPop).toFixed(2));
      detail.variacaoPopulacaoMes = varPop;
      if (varPop > 0.05) detail.tendenciaMobilidade = 'ascensao';
      else if (varPop < -0.05) detail.tendenciaMobilidade = 'rebaixamento';
      else detail.tendenciaMobilidade = 'estavel';
    };

    updateTrend(cs.classeE, oldPopulations.classe_e);
    updateTrend(cs.classeD, oldPopulations.classe_d);
    updateTrend(cs.classeC, oldPopulations.classe_c);
    updateTrend(cs.classeB, oldPopulations.classe_b);
    updateTrend(cs.classeA, oldPopulations.classe_a);

    // 6. Sector Feedback Effects (Bidirectional linkage between Social Mobility and Productive Segments)
    const netClasseCDelta = Number((cs.classeC.populacaoMilhoes - oldPopulations.classe_c).toFixed(2));
    const netClasseDEDelta = Number(((cs.classeD.populacaoMilhoes + cs.classeE.populacaoMilhoes) - (oldPopulations.classe_d + oldPopulations.classe_e)).toFixed(2));

    const impactosSetoriais: SocialMobilitySectorImpact[] = [];

    // If Class C is expanding:
    if (netClasseCDelta > 0.05) {
      // 1. Linha Branca & Eletrônicos (fabricas_de_ti)
      const segTI = segments.find(s => s.id === 'fabricas_de_ti');
      if (segTI) {
        const boost = Math.min(8.0, Number((netClasseCDelta * 6.5).toFixed(1)));
        segTI.demandaNacionalBi = Number((segTI.demandaNacionalBi * (1 + boost / 100)).toFixed(1));
        impactosSetoriais.push({
          segmentoId: 'fabricas_de_ti',
          segmentoNome: 'Fábricas de TI & Eletrônicos',
          icone: '💻',
          categoria: 'Bens Duráveis',
          variacaoDemandaPct: boost,
          impactoFinanceiroBi: Number((segTI.demandaNacionalBi * (boost / 100)).toFixed(1)),
          tipoEfeito: 'aumento_demanda',
          descricao: `+${netClasseCDelta}M na Classe C impulsiona as vendas de computadores, TVs e smartphones em carnês.`
        });
      }

      // 2. Automóveis & Motos (fabricas_automotivas)
      const segAuto = segments.find(s => s.id === 'fabricas_automotivas');
      if (segAuto) {
        const boost = Math.min(6.0, Number((netClasseCDelta * 4.8).toFixed(1)));
        segAuto.demandaNacionalBi = Number((segAuto.demandaNacionalBi * (1 + boost / 100)).toFixed(1));
        impactosSetoriais.push({
          segmentoId: 'fabricas_automotivas',
          segmentoNome: 'Fábricas Automotivas',
          icone: '🚗',
          categoria: 'Mobilidade',
          variacaoDemandaPct: boost,
          impactoFinanceiroBi: Number((segAuto.demandaNacionalBi * (boost / 100)).toFixed(1)),
          tipoEfeito: 'aumento_demanda',
          descricao: `Aquecimento da procura por motos de baixa cilindrada e veículos de entrada financiados.`
        });
      }

      // 3. Habitação & Cidade (centro_da_cidade)
      const segCidade = segments.find(s => s.id === 'centro_da_cidade');
      if (segCidade) {
        const boost = Math.min(5.5, Number((netClasseCDelta * 4.0).toFixed(1)));
        segCidade.demandaNacionalBi = Number((segCidade.demandaNacionalBi * (1 + boost / 100)).toFixed(1));
        impactosSetoriais.push({
          segmentoId: 'centro_da_cidade',
          segmentoNome: 'Centro da Cidade & Habitação',
          icone: '🏛️',
          categoria: 'Moradia',
          variacaoDemandaPct: boost,
          impactoFinanceiroBi: Number((segCidade.demandaNacionalBi * (boost / 100)).toFixed(1)),
          tipoEfeito: 'aumento_demanda',
          descricao: `Novas famílias da Classe C contratando financiamentos habitacionais da casa própria.`
        });
      }
    }

    // If Class D/E is expanding or suffering stress (e.g. from demotions or poverty pressure):
    if (netClasseDEDelta > 0.05 || rebaixamentosClasseC > 0.05) {
      // 1. Sobrecarga no SUS & Hospitais (hospitais)
      const segHosp = segments.find(s => s.id === 'hospitais');
      if (segHosp) {
        const overload = Math.min(10.0, Number(((rebaixamentosClasseC * 8.0) + (netClasseDEDelta * 3.5)).toFixed(1)));
        segHosp.custoManutencaoUniaoBi = Number(((segHosp.custoManutencaoUniaoBi || 45) * (1 + overload / 100)).toFixed(1));
        impactosSetoriais.push({
          segmentoId: 'hospitais',
          segmentoNome: 'Hospitais & Saúde Pública',
          icone: '🏥',
          categoria: 'Saúde Pública',
          variacaoDemandaPct: overload,
          impactoFinanceiroBi: Number(((segHosp.custoManutencaoUniaoBi || 45) * (overload / 100)).toFixed(1)),
          tipoEfeito: 'sobrecarga_publica',
          descricao: `Famílias que perderam planos de saúde privados migram para o SUS, elevando o custo de leitos e consultas.`
        });
      }

      // 2. Sobrecarga nas Estradas & Transporte (estradas)
      const segEstradas = segments.find(s => s.id === 'estradas');
      if (segEstradas) {
        const transitDemand = Math.min(7.5, Number((netClasseDEDelta * 5.0).toFixed(1)));
        segEstradas.demandaNacionalBi = Number((segEstradas.demandaNacionalBi * (1 + transitDemand / 100)).toFixed(1));
        impactosSetoriais.push({
          segmentoId: 'estradas',
          segmentoNome: 'Estradas & Transporte Coletivo',
          icone: '🚌',
          categoria: 'Mobilidade Urbana',
          variacaoDemandaPct: transitDemand,
          impactoFinanceiroBi: Number((segEstradas.demandaNacionalBi * (transitDemand / 100)).toFixed(1)),
          tipoEfeito: 'sobrecarga_publica',
          descricao: `Maior lotação e pressão sobre as frotas de ônibus e malha de transporte.`
        });
      }

      // 3. Procura por Proteína Básica (acougue)
      const segAcougue = segments.find(s => s.id === 'acougue');
      if (segAcougue) {
        const eggPoultryDemand = Math.min(6.0, Number((netClasseDEDelta * 4.2).toFixed(1)));
        segAcougue.demandaNacionalBi = Number((segAcougue.demandaNacionalBi * (1 + eggPoultryDemand / 100)).toFixed(1));
        impactosSetoriais.push({
          segmentoId: 'acougue',
          segmentoNome: 'Açougue & Proteínas Animais',
          icone: '🥩',
          categoria: 'Alimentação Básica',
          variacaoDemandaPct: eggPoultryDemand,
          impactoFinanceiroBi: Number((segAcougue.demandaNacionalBi * (eggPoultryDemand / 100)).toFixed(1)),
          tipoEfeito: 'aumento_demanda',
          descricao: `Substituição de cortes nobres por proteínas e embutidos acessíveis para conter o gasto com supermercado.`
        });
      }
    }

    // 7. Generate Monthly Social Mobility Report & History
    const custoCestaBasicaNacional = Math.round((currentBasketCosts.classe_e + currentBasketCosts.classe_d) / 2);
    const saldoLiquido = Number((totalAscensoes - totalRebaixamentos).toFixed(2));

    let destaque = '';
    if (ascensoesClasseC >= 0.20) {
      destaque = `🎉 Expansão da Classe Média: +${(ascensoesClasseC * 1000).toFixed(0)} mil pessoas ascenderam à Classe C neste período, impulsionando a indústria de bens duráveis (s15) e habitação (s06).`;
    } else if (rebaixamentosClasseC >= 0.15) {
      destaque = `⚠️ Queda de Renda na Classe Média: ${(rebaixamentosClasseC * 1000).toFixed(0)} mil famílias caíram para a Classe D devido à alta da inflação de alimentos e juros, sobrecarregando o SUS e os ônibus urbanos.`;
    } else if (saldoLiquido > 0.1) {
      destaque = `📈 Mobilidade Positiva: +${saldoLiquido}M cidadãos ascenderam na pirâmide social, impulsionados pelo aumento da renda real e controle de preços industriais.`;
    } else if (saldoLiquido < -0.1) {
      destaque = `⚠️ Pressão Social: Déficit de ${Math.abs(saldoLiquido)}M cidadãos na pirâmide devido ao custo elevado da cesta básica (R$ ${custoCestaBasicaNacional}) e inflação.`;
    } else {
      destaque = `⚖️ Pirâmide Social Estável: Equilíbrio entre geração de emprego industrial e poder de compra da cesta de consumo familiar.`;
    }

    // Preserve and append to monthly history log
    const prevHistory = nextState.economia.relatorioMobilidadeSocial?.historico || [];
    const newHistoryEntry: SocialMobilityHistoryEntry = {
      mes: nextState.mes,
      ano: nextState.ano,
      rotuloTempo: `Mês ${nextState.mes}/${nextState.ano}`,
      distribuicaoMilhoes: {
        classe_e: cs.classeE.populacaoMilhoes,
        classe_d: cs.classeD.populacaoMilhoes,
        classe_c: cs.classeC.populacaoMilhoes,
        classe_b: cs.classeB.populacaoMilhoes,
        classe_a: cs.classeA.populacaoMilhoes
      },
      ascensoesMilhoes: Number(totalAscensoes.toFixed(2)),
      rebaixamentosMilhoes: Number(totalRebaixamentos.toFixed(2)),
      saldoLiquidoMilhoes: saldoLiquido,
      ascensoesClasseC: Number(ascensoesClasseC.toFixed(2)),
      rebaixamentosClasseC: Number(rebaixamentosClasseC.toFixed(2)),
      rendaMediaReal: cs.classeC.rendaMediaMensal,
      custoCestaBasica: custoCestaBasicaNacional,
      desempregoPct: Number(unemp.toFixed(1)),
      inflacaoPct: Number(nextState.economia.inflation.toFixed(1))
    };

    // Keep up to 36 months of history
    const updatedHistory = [...prevHistory.filter(h => !(h.mes === nextState.mes && h.ano === nextState.ano)), newHistoryEntry].slice(-36);

    nextState.economia.relatorioMobilidadeSocial = {
      ascensoesTotalMilhoes: Number(totalAscensoes.toFixed(2)),
      rebaixamentosTotalMilhoes: Number(totalRebaixamentos.toFixed(2)),
      saldoLiquidoMilhoes: saldoLiquido,
      ascensoesClasseC: Number(ascensoesClasseC.toFixed(2)),
      rebaixamentosClasseC: Number(rebaixamentosClasseC.toFixed(2)),
      custoCestaBasicaNacional,
      pressaoPrecosIndustriaPct,
      impactoCargaTributariaPct: Number(taxObj.aliquotaImposto.toFixed(1)),
      impactoInflacaoMensalPct: Number(inflacaoMensal.toFixed(2)),
      destaqueMes: destaque,
      fluxos,
      impactosSetoriais,
      historico: updatedHistory
    };
  }

  // -------------------------------------------------------------
  // STEP 5: Macro Effects on Trade Balance, Dollar & Class Approval
  // -------------------------------------------------------------
  const netTradeBalanceBi = totalExportacoesBi - totalImportacoesBi;

  // Monthly USD export revenue generated by private sector exports
  // Note: High dollar price means LESS USD value is generated from a given R$ export amount!
  const monthlyUSDExportRevenue = (totalExportacoesBi / (nextState.economia.dolar || 5.35)) / 12;
  
  // Deduct government-purchased imports and add private export revenues
  const netReserveChangeUSD = monthlyUSDExportRevenue - totalGovernmentImportCostUSD;
  nextState.economia.reservaInternacional = Number(Math.max(10.0, (nextState.economia.reservaInternacional || 345.0) + netReserveChangeUSD).toFixed(3));

  if (netTradeBalanceBi > 50) {
    nextState.economia.dolar = Math.max(4.20, Number((nextState.economia.dolar - 0.02).toFixed(2)));
    nextState.economia.pibGrowth = Math.min(6.5, Number((nextState.economia.pibGrowth + 0.05).toFixed(2)));
  } else if (netTradeBalanceBi < 0) {
    nextState.economia.dolar = Math.min(6.80, Number((nextState.economia.dolar + 0.04).toFixed(2)));
    nextState.economia.inflation = Math.min(15.0, Number((nextState.economia.inflation + 0.08).toFixed(2)));
  }

  // Update Popularity based on Public Service Coverage and Satisfaction
  if (countDe > 0) {
    const avgDe = sumAtendimentoDe / countDe;
    if (avgDe >= 82 && saudeCov >= 90) {
      nextState.popularidade.classes.classe_de = Math.min(100, Number((nextState.popularidade.classes.classe_de + 0.5).toFixed(1)));
    } else if (avgDe < 65 || saudeCov < 70) {
      nextState.popularidade.classes.classe_de = Math.max(0, Number((nextState.popularidade.classes.classe_de - 0.5).toFixed(1)));
    }
  }

  if (countC > 0) {
    const avgC = sumAtendimentoC / countC;
    if (avgC >= 82 && educacaoCov >= 90) {
      nextState.popularidade.classes.classe_c = Math.min(100, Number((nextState.popularidade.classes.classe_c + 0.4).toFixed(1)));
    } else if (avgC < 65 || educacaoCov < 70) {
      nextState.popularidade.classes.classe_c = Math.max(0, Number((nextState.popularidade.classes.classe_c - 0.4).toFixed(1)));
    }
  }

  if (countAB > 0) {
    const avgAB = sumAtendimentoAB / countAB;
    if (avgAB >= 85) {
      nextState.popularidade.classes.classe_ab = Math.min(100, Number((nextState.popularidade.classes.classe_ab + 0.3).toFixed(1)));
    } else if (avgAB < 65) {
      nextState.popularidade.classes.classe_ab = Math.max(0, Number((nextState.popularidade.classes.classe_ab - 0.3).toFixed(1)));
    }
  }

  // Inflation directly corrodes the popularity of all social classes due to loss of purchasing power
  const currentInflation = nextState.economia.inflation || 4.2;
  if (currentInflation > 4.5) {
    const severity = currentInflation - 4.5;
    // Poorer classes (D and E) are devastated by food/gas inflation
    nextState.popularidade.classes.classe_de = Math.max(0, Number((nextState.popularidade.classes.classe_de - severity * 0.45).toFixed(1)));
    // Middle class (C) is squeezed by cost of living increases
    nextState.popularidade.classes.classe_c = Math.max(0, Number((nextState.popularidade.classes.classe_c - severity * 0.35).toFixed(1)));
    // Upper class (A/B) loses confidence in macroeconomic stability
    nextState.popularidade.classes.classe_ab = Math.max(0, Number((nextState.popularidade.classes.classe_ab - severity * 0.15).toFixed(1)));
  } else if (currentInflation < 3.5) {
    // Well-controlled inflation boosts popularity!
    nextState.popularidade.classes.classe_de = Math.min(100, Number((nextState.popularidade.classes.classe_de + 0.3).toFixed(1)));
    nextState.popularidade.classes.classe_c = Math.min(100, Number((nextState.popularidade.classes.classe_c + 0.2).toFixed(1)));
  }

  nextState.economiaSegmentos = segments;
  return nextState;
}

/**
 * Applies a Government Action on a specific segment (consumes 1 Presidential Action).
 */
export function applyGovernmentActionOnSegment(
  prevState: GameState,
  segmentId: string,
  actionType: 'incentivo_fiscal' | 'credito_bndes' | 'subvencao' | 'investimento_estruturante' | 'importar_insumos' | 'estocar_reserva_12m' | 'estocar_reserva_24m' | 'estocar_reserva_36m',
  valorSubvencaoBi: number = 2.0
): { state: GameState; success: boolean; message: string } {
  // 1. Consume Presidential Action
  const actionName = 
    actionType === 'incentivo_fiscal' ? 'Isenção/Incentivo Fiscal' :
    actionType === 'credito_bndes' ? 'Crédito Subsidiado BNDES' :
    actionType === 'subvencao' ? 'Subvenção de Preço ao Consumidor' :
    actionType === 'importar_insumos' ? 'Importação Governamental de Insumos (Reservas USD)' :
    actionType === 'estocar_reserva_12m' ? 'Estoque Estratégico 12 Meses' :
    actionType === 'estocar_reserva_24m' ? 'Estoque Estratégico 24 Meses' :
    actionType === 'estocar_reserva_36m' ? 'Estoque Estratégico 36 Meses' :
    'Investimento Estruturante no Segmento';

  const actionRes = consumePresidentialAction(prevState, `${actionName} no Segmento Econômico`);
  if (!actionRes.success) {
    return { state: prevState, success: false, message: actionRes.message };
  }

  let next = actionRes.state;
  const segments = ensureEconomySegments(next);
  const segIndex = segments.findIndex(s => s.id === segmentId);

  if (segIndex === -1) {
    return { state: prevState, success: false, message: 'Segmento não encontrado.' };
  }

  const seg = segments[segIndex];
  let msg = '';

  if (actionType === 'incentivo_fiscal') {
    seg.incentivoFiscalAtivo = !seg.incentivoFiscalAtivo;
    msg = seg.incentivoFiscalAtivo
      ? `✅ Concedido incentivo fiscal ao segmento ${seg.nome}! Crescimento e eficiência fortalecidos.`
      : `ℹ️ Removido incentivo fiscal do segmento ${seg.nome}.`;
  } else if (actionType === 'credito_bndes') {
    seg.creditoBndesAtivo = true;
    seg.capacidadeMaxBi = Number((seg.capacidadeMaxBi + 25).toFixed(1));
    seg.producaoAnualBi = Number((seg.producaoAnualBi + 10).toFixed(1));
    msg = `✅ Linha de Crédito BNDES de R$ 25 Bi liberada para expandir a capacidade de ${seg.nome}!`;
  } else if (actionType === 'subvencao') {
    seg.subvencaoGovernoBi = (seg.subvencaoGovernoBi || 0) + valorSubvencaoBi;
    seg.indicePreco = Math.max(75, seg.indicePreco - 8);
    next.economia.orcamentoLivre = Math.max(0, next.economia.orcamentoLivre - valorSubvencaoBi);
    msg = `✅ Subvenção estatal de R$ ${valorSubvencaoBi} Bi aplicada em ${seg.nome}! Preço reduzido ao consumidor.`;
  } else if (actionType === 'investimento_estruturante') {
    seg.investimentoEstruturanteAtivo = true;
    seg.crescimentoMensal = Number((seg.crescimentoMensal + 0.4).toFixed(2));
    next.economia.orcamentoLivre = Math.max(0, next.economia.orcamentoLivre - 3.0);
    msg = `✅ Investimento público de R$ 3.0 Bi em infraestrutura e inovação aplicado no segmento ${seg.nome}!`;
  } else if (actionType === 'importar_insumos') {
    seg.insumosImportadosGoverno = !seg.insumosImportadosGoverno;
    msg = seg.insumosImportadosGoverno
      ? `✅ Importação de Insumos ativada para o segmento ${seg.nome}! O governo usará as reservas internacionais (USD) para garantir 100% de fornecimento de insumos.`
      : `ℹ️ Cancelada a importação governamental de insumos para o segmento ${seg.nome}.`;
  } else if (actionType === 'estocar_reserva_12m' || actionType === 'estocar_reserva_24m' || actionType === 'estocar_reserva_36m') {
    const targetMonths = actionType === 'estocar_reserva_12m' ? 12 : actionType === 'estocar_reserva_24m' ? 24 : 36;
    
    let providerDemand = 0;
    let supplyRatio = 1.0;
    const provider = segments.find(s => s.id === seg.insumoRequeridoId);
    if (provider) {
      const totalDemandMap: { [segmentId: string]: number } = {};
      segments.forEach(s => {
        const baseConsumerDemand = s.demandaNacionalBi || Math.round(s.producaoAnualBi * 0.7);
        totalDemandMap[s.id] = baseConsumerDemand;
      });
      segments.forEach(s => {
        if (s.insumoRequeridoId) {
          totalDemandMap[s.insumoRequeridoId] = (totalDemandMap[s.insumoRequeridoId] || 0) + s.demandaInsumoBi;
        }
      });

      providerDemand = totalDemandMap[provider.id] || provider.producaoAnualBi;
      supplyRatio = providerDemand > 0 ? provider.producaoAnualBi / providerDemand : 1.0;
    }

    const missingInputBi = seg.demandaInsumoBi * (1 - supplyRatio);
    const baseBottleneckBRL = Math.max(0.12, missingInputBi);
    const purchaseBRL = (baseBottleneckBRL / 12) * targetMonths;
    const costUSD = purchaseBRL / (next.economia.dolar || 5.35);

    const currentReserves = next.economia.reservaInternacional || 345.0;
    if (currentReserves < costUSD) {
      return {
        state: prevState,
        success: false,
        message: `❌ Reservas cambiais insuficientes para estocar insumos. Necessário US$ ${costUSD.toFixed(3)} Bi, mas o governo possui apenas US$ ${currentReserves.toFixed(2)} Bi.`
      };
    }

    next.economia.reservaInternacional = Number((currentReserves - costUSD).toFixed(3));
    seg.reservaInsumoEstocadaBRL = Number(((seg.reservaInsumoEstocadaBRL || 0) + purchaseBRL).toFixed(4));
    seg.reservaInsumoEstocadaMesesMax = (seg.reservaInsumoEstocadaMesesMax || 0) + targetMonths;

    msg = `✅ Estoque Estratégico Adquirido! O governo investiu US$ ${costUSD.toFixed(3)} Bi das Reservas Cambiais para estocar R$ ${purchaseBRL.toFixed(2)} Bi de insumos (${targetMonths} meses de consumo). O abastecimento de ${seg.nome} está assegurado!`;
  }

  next.economiaSegmentos = segments;
  return { state: next, success: true, message: msg };
}

/**
 * Applies a Presidential Decree / Policy decision regarding the Minimum Wage (consumes 1 Presidential Action).
 */
export function applyMinimumWageAction(
  prevState: GameState,
  actionType: 'alterar_valor' | 'alterar_politica',
  novoValorOuPolitica: number | PoliticaSalarioMinimo
): { state: GameState; success: boolean; message: string } {
  const actionLabel = actionType === 'alterar_valor' 
    ? 'Decreto de Fixação do Salário Mínimo' 
    : 'Diretriz de Política de Salário Mínimo';

  const actionRes = consumePresidentialAction(prevState, actionLabel);
  if (!actionRes.success) {
    return { state: prevState, success: false, message: actionRes.message };
  }

  let next = actionRes.state;
  ensureEconomySegments(next);

  const prevSM = next.economia.salarioMinimo || 1518;
  let msg = '';

  if (actionType === 'alterar_valor') {
    const newSM = Math.max(1200, Math.min(3000, Number(novoValorOuPolitica)));
    const diffPct = Number(((newSM / prevSM - 1) * 100).toFixed(1));
    next.economia.salarioMinimo = newSM;
    next.economia.reajusteSalarioMinimoPct = diffPct;

    // Recalculate fiscal cost (each R$ 1 adds ~R$ 0.38 Bi/year in social security & benefits)
    next.economia.custoPrevidenciaAnualBi = Number((Math.max(0, newSM - 1412) * 0.38).toFixed(1));
    next.economia.pressaoFolhaEmpresasPct = Number(((newSM / 1412 - 1) * 12).toFixed(1));

    // Purchasing Power & Popularity Effects
    if (diffPct > 4.0) {
      next.economia.poderCompraIndice = Math.min(160, Number(((next.economia.poderCompraIndice || 100) + (diffPct * 0.3)).toFixed(1)));
      next.popularidade.classes.classe_de = Math.min(100, Math.round(next.popularidade.classes.classe_de + (diffPct * 0.5)));
      next.popularidade.grupos.sindicatos = Math.min(100, Math.round(next.popularidade.grupos.sindicatos + (diffPct * 0.6)));
      next.popularidade.grupos.operarios = Math.min(100, Math.round(next.popularidade.grupos.operarios + (diffPct * 0.4)));

      // Employers might react if increase is very sharp
      if (diffPct > 8.0) {
        next.popularidade.grupos.empresarios = Math.max(0, Math.round(next.popularidade.grupos.empresarios - (diffPct * 0.3)));
        next.popularidade.grupos.mercado = Math.max(0, Math.round(next.popularidade.grupos.mercado - (diffPct * 0.25)));
      }
    } else if (diffPct < 0) {
      next.popularidade.classes.classe_de = Math.max(0, Math.round(next.popularidade.classes.classe_de - 10));
      next.popularidade.grupos.sindicatos = Math.max(0, Math.round(next.popularidade.grupos.sindicatos - 15));
    }

    msg = `📜 Medida Provisória Publicada: Salário Mínimo fixado em R$ ${newSM.toLocaleString('pt-BR')} (${diffPct >= 0 ? '+' : ''}${diffPct}%). As 5 classes sociais foram reajustadas.`;
  } else {
    const newPolicy = novoValorOuPolitica as PoliticaSalarioMinimo;
    next.economia.politicaSalarioMinimo = newPolicy;

    if (newPolicy === 'inflacao_pib') {
      msg = `⚖️ Política de Valorização Salarial (INPC + PIB) estabelecida como meta oficial do governo.`;
      next.popularidade.classes.classe_de = Math.min(100, next.popularidade.classes.classe_de + 3);
      next.popularidade.grupos.sindicatos = Math.min(100, next.popularidade.grupos.sindicatos + 4);
    } else if (newPolicy === 'aumento_real_forte') {
      msg = `🚀 Diretriz de Aumento Real Forte (+3.5% acima do PIB) adotada para acelerar a renda da base da pirâmide.`;
      next.popularidade.classes.classe_de = Math.min(100, next.popularidade.classes.classe_de + 6);
      next.popularidade.grupos.sindicatos = Math.min(100, next.popularidade.grupos.sindicatos + 8);
      next.popularidade.grupos.mercado = Math.max(0, next.popularidade.grupos.mercado - 4);
    } else if (newPolicy === 'apenas_inflacao') {
      msg = `🛡️ Política de Reposição da Inflação (INPC) fixada para priorizar o equilíbrio fiscal da Previdência.`;
      next.popularidade.grupos.mercado = Math.min(100, next.popularidade.grupos.mercado + 3);
    } else if (newPolicy === 'congelado') {
      msg = `⚠️ Congelamento Nominal do Salário Mínimo decretado em nome da austeridade fiscal. Forte reação sindical prevista.`;
      next.popularidade.classes.classe_de = Math.max(0, next.popularidade.classes.classe_de - 8);
      next.popularidade.grupos.sindicatos = Math.max(0, next.popularidade.grupos.sindicatos - 12);
      next.popularidade.grupos.mercado = Math.min(100, next.popularidade.grupos.mercado + 6);
    }
  }

  // Update dynamic social classes
  next.economia.classesSociais = calculateSocialClassesForSM(
    next.economia.salarioMinimo || 1518,
    next.economia.classesSociais
  );

  return { state: next, success: true, message: msg };
}
