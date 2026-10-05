import { IndustrialConsumerProduct, EconomySegment } from '../types';

/**
 * List of Consumer Goods & Services directly produced by the productive segments
 * of the national economy in the game.
 * 
 * Every product maps strictly 1-to-1 to a productive segment (segmentoId)
 * and reflects the exact output (produtoGerado) produced in that industry/service.
 * Upstream supply dependencies directly influence availability and final pricing.
 */
export const INDUSTRIAL_CONSUMER_PRODUCTS: IndustrialConsumerProduct[] = [
  // ==========================================
  // 1. ALIMENTOS PROCESSADOS (Fábricas Alimentícias)
  // Consumo Final: População
  // ==========================================
  {
    id: 'prod_alimentos_processados',
    nome: 'Alimentos processados',
    categoria: 'Alimentos & Agroindústria',
    icone: '🥫',
    segmentoId: 'fabricas_alimenticias',
    unidade: 'cesta de alimentos processados (mês)',
    precoBaseUnitario: 220.00,
    perfilConsumo: { classeE: 0.35, classeD: 0.35, classeC: 0.20, classeB: 0.07, classeA: 0.03 },
    consumoMensalPorClasse: {
      classe_e: 3.5,
      classe_d: 3.5,
      classe_c: 2.0,
      classe_b: 0.7,
      classe_a: 0.3
    },
    descricao: 'Transformação industrial de grãos e açúcar em itens de mercearia e despensa.',
    impactoPoderCompra: 'Principal peso da cesta de supermercado. O custo da comida afeta fortemente as classes E e D.'
  },

  // ==========================================
  // 2. EDUCAÇÃO (Escolas)
  // Consumo Final: População
  // ==========================================
  {
    id: 'prod_educacao',
    nome: 'Educação',
    categoria: 'Serviços, Educação & Finanças',
    icone: '🎓',
    segmentoId: 'escolas',
    unidade: 'mensalidade / matrícula e material escolar',
    precoBaseUnitario: 320.00,
    perfilConsumo: { classeE: 0.30, classeD: 0.30, classeC: 0.25, classeB: 0.10, classeA: 0.05 },
    consumoMensalPorClasse: {
      classe_e: 3.0,
      classe_d: 3.0,
      classe_c: 2.5,
      classe_b: 1.0,
      classe_a: 0.5
    },
    descricao: 'Serviços de ensino básico, técnico e qualificação escolar.',
    impactoPoderCompra: 'Gera formação e mobilidade social; alta no custo afeta o acesso das famílias vulneráveis.'
  },

  // ==========================================
  // 3. SAÚDE (Hospitais)
  // Consumo Final: População
  // ==========================================
  {
    id: 'prod_saude',
    nome: 'Saúde',
    categoria: 'Saúde & Fármacos',
    icone: '🏥',
    segmentoId: 'hospitais',
    unidade: 'atendimento médico, consultas e cobertura hospitalar',
    precoBaseUnitario: 300.00,
    perfilConsumo: { classeE: 0.30, classeD: 0.30, classeC: 0.25, classeB: 0.10, classeA: 0.05 },
    consumoMensalPorClasse: {
      classe_e: 3.0,
      classe_d: 3.0,
      classe_c: 2.5,
      classe_b: 1.0,
      classe_a: 0.5
    },
    descricao: 'Atendimento hospitalar, leitos e exames médicos.',
    impactoPoderCompra: 'Serviço essencial à vida. A escassez hospitalar devasta a aprovação popular.'
  },

  // ==========================================
  // 4. ROUPAS (Confecções)
  // Consumo Final: População
  // ==========================================
  {
    id: 'prod_roupas',
    nome: 'Roupas',
    categoria: 'Vestuário & Calçados',
    icone: '👕',
    segmentoId: 'confeccoes',
    unidade: 'peças de vestuário e calçados populares',
    precoBaseUnitario: 65.00,
    perfilConsumo: { classeE: 0.30, classeD: 0.35, classeC: 0.20, classeB: 0.10, classeA: 0.05 },
    consumoMensalPorClasse: {
      classe_e: 3.0,
      classe_d: 3.5,
      classe_c: 2.0,
      classe_b: 1.0,
      classe_a: 0.5
    },
    descricao: 'Corte e costura de vestuário popular e tecidos a partir de algodão.',
    impactoPoderCompra: 'Item essencial de consumo básico para o dia a dia das famílias.'
  },

  // ==========================================
  // 5. TRANSPORTE (Estradas)
  // Consumo Final: População
  // ==========================================
  {
    id: 'prod_transporte',
    nome: 'Transporte',
    categoria: 'Mobilidade & Automotivo',
    icone: '🚌',
    segmentoId: 'estradas',
    unidade: 'tarifa de transporte público e logística diária',
    precoBaseUnitario: 5.50,
    perfilConsumo: { classeE: 0.30, classeD: 0.35, classeC: 0.20, classeB: 0.10, classeA: 0.05 },
    consumoMensalPorClasse: {
      classe_e: 44.0,
      classe_d: 48.0,
      classe_c: 25.0,
      classe_b: 12.0,
      classe_a: 5.0
    },
    descricao: 'Malha viária, estradas e transporte coletivo de passageiros.',
    impactoPoderCompra: 'Impacta o deslocamento diário da força de trabalho para os empregos.'
  },

  // ==========================================
  // 6. ÁLCOOL (Refinarias de Cana)
  // Consumo Final: Pessoas
  // ==========================================
  {
    id: 'prod_alcool',
    nome: 'Álcool',
    categoria: 'Combustíveis & Energia',
    icone: '🧪',
    segmentoId: 'refinarias_de_cana',
    unidade: 'litros de etanol / biocombustível',
    precoBaseUnitario: 3.80,
    perfilConsumo: { classeE: 0.25, classeD: 0.35, classeC: 0.25, classeB: 0.10, classeA: 0.05 },
    consumoMensalPorClasse: {
      classe_e: 12.0,
      classe_d: 20.0,
      classe_c: 18.0,
      classe_b: 8.0,
      classe_a: 4.0
    },
    descricao: 'Etanol hidratado veicular e álcool industrial produzido a partir de cana.',
    impactoPoderCompra: 'Opção de combustível renovável para veículos flex e pequenas frotas.'
  },

  // ==========================================
  // 7. MOBÍLIA (Carpintarias)
  // Consumo Final: Pessoas
  // ==========================================
  {
    id: 'prod_mobilia',
    nome: 'Mobília',
    categoria: 'Materiais de Construção & Moradia',
    icone: '🪑',
    segmentoId: 'carpintarias',
    unidade: 'móvel residencial / marcenaria',
    precoBaseUnitario: 180.00,
    perfilConsumo: { classeE: 0.10, classeD: 0.30, classeC: 0.40, classeB: 0.15, classeA: 0.05 },
    consumoMensalPorClasse: {
      classe_e: 0.3,
      classe_d: 0.9,
      classe_c: 1.4,
      classe_b: 0.8,
      classe_a: 0.4
    },
    descricao: 'Fabricação de móveis, cadeiras, mesas e armários a partir de madeira trabalhada.',
    impactoPoderCompra: 'Conforto do lar e estruturação dos domicílios da classe média e trabalhadora.'
  },

  // ==========================================
  // 8. BEBIDAS (Alambiques)
  // Consumo Final: Pessoas
  // ==========================================
  {
    id: 'prod_bebidas',
    nome: 'Bebidas',
    categoria: 'Alimentos & Agroindústria',
    icone: '🍾',
    segmentoId: 'alambiques',
    unidade: 'garrafa de bebida / destilado / refrigerante',
    precoBaseUnitario: 15.00,
    perfilConsumo: { classeE: 0.15, classeD: 0.30, classeC: 0.35, classeB: 0.15, classeA: 0.05 },
    consumoMensalPorClasse: {
      classe_e: 2.0,
      classe_d: 4.0,
      classe_c: 5.0,
      classe_b: 2.5,
      classe_a: 1.0
    },
    descricao: 'Destilados, cachaças, sucos e bebidas elaboradas em alambiques.',
    impactoPoderCompra: 'Consumo de sociabilidade e confraternização popular.'
  },

  // ==========================================
  // 9. ELETRÔNICOS (Fábricas de T.I)
  // Consumo Final: Pessoas
  // ==========================================
  {
    id: 'prod_eletronicos',
    nome: 'Eletrônicos',
    categoria: 'Bens de Consumo & Eletros',
    icone: '💻',
    segmentoId: 'fabricas_de_ti',
    unidade: 'parcela de dispositivo eletrônico / TI',
    precoBaseUnitario: 240.00,
    perfilConsumo: { classeE: 0.05, classeD: 0.20, classeC: 0.45, classeB: 0.20, classeA: 0.10 },
    consumoMensalPorClasse: {
      classe_e: 0.2,
      classe_d: 0.8,
      classe_c: 1.8,
      classe_b: 1.0,
      classe_a: 0.6
    },
    descricao: 'Smartphones, computadores, circuitos e dispositivos digitais de TI.',
    impactoPoderCompra: 'Acesso à tecnologia, conexão digital e produtividade do trabalhador.'
  },

  // ==========================================
  // 10. VEÍCULOS (Fábricas Automotivas)
  // Consumo Final: Pessoas
  // ==========================================
  {
    id: 'prod_veiculos',
    nome: 'Veículos',
    categoria: 'Mobilidade & Automotivo',
    icone: '🚗',
    segmentoId: 'fabricas_automotivas',
    unidade: 'parcela mensal de automóvel / utilitário',
    precoBaseUnitario: 650.00,
    perfilConsumo: { classeE: 0.02, classeD: 0.13, classeC: 0.50, classeB: 0.25, classeA: 0.10 },
    consumoMensalPorClasse: {
      classe_e: 0.05,
      classe_d: 0.3,
      classe_c: 1.2,
      classe_b: 0.8,
      classe_a: 0.4
    },
    descricao: 'Automóveis, motocicletas e veículos automotores.',
    impactoPoderCompra: 'Sonho de consumo da classe média e autonomia de transporte.'
  },

  // ==========================================
  // 11. LAZER (Teatros/Cinemas)
  // Consumo Final: Pessoas
  // ==========================================
  {
    id: 'prod_lazer',
    nome: 'Lazer',
    categoria: 'Lazer & Cultura',
    icone: '🎭',
    segmentoId: 'teatros_cinemas',
    unidade: 'ingressos de cinema, teatro e eventos culturais',
    precoBaseUnitario: 45.00,
    perfilConsumo: { classeE: 0.05, classeD: 0.20, classeC: 0.45, classeB: 0.20, classeA: 0.10 },
    consumoMensalPorClasse: {
      classe_e: 0.4,
      classe_d: 1.5,
      classe_c: 3.5,
      classe_b: 2.0,
      classe_a: 1.2
    },
    descricao: 'Espaços culturais, espetáculos, cinema e entretenimento urbano.',
    impactoPoderCompra: 'Qualidade de vida, bem-estar e entretenimento da população.'
  },

  // ==========================================
  // 12. ROUPAS DE LUXO (Confecções de Luxo)
  // Consumo Final: Pessoas
  // ==========================================
  {
    id: 'prod_roupas_luxo',
    nome: 'Roupas de Luxo',
    categoria: 'Vestuário & Calçados',
    icone: '💎',
    segmentoId: 'confeccoes_de_luxo',
    unidade: 'peça de vestuário nobre e calçado de couro fino',
    precoBaseUnitario: 850.00,
    perfilConsumo: { classeE: 0.00, classeD: 0.02, classeC: 0.08, classeB: 0.30, classeA: 0.60 },
    consumoMensalPorClasse: {
      classe_e: 0.0,
      classe_d: 0.03,
      classe_c: 0.15,
      classe_b: 0.7,
      classe_a: 1.8
    },
    descricao: 'Alta costura, alfaiataria nobre e calçados finos de couro.',
    impactoPoderCompra: 'Consumo de prestígio e alto padrão exclusivo das classes A e B.'
  },

  // ==========================================
  // 13. TRANSAÇÕES (Bancos)
  // Consumo Final: Todos
  // ==========================================
  {
    id: 'prod_transacoes',
    nome: 'Transações',
    categoria: 'Serviços, Educação & Finanças',
    icone: '🏦',
    segmentoId: 'bancos',
    unidade: 'tarifas financeiras, crédito e transações bancárias',
    precoBaseUnitario: 50.00,
    perfilConsumo: { classeE: 0.10, classeD: 0.20, classeC: 0.35, classeB: 0.20, classeA: 0.15 },
    consumoMensalPorClasse: {
      classe_e: 1.0,
      classe_d: 2.0,
      classe_c: 3.5,
      classe_b: 2.5,
      classe_a: 2.0
    },
    descricao: 'Intermediação financeira, concessão de crédito e serviços de pagamento.',
    impactoPoderCompra: 'Acesso ao sistema bancário e taxas de juros no consumo das famílias.'
  },

  // ==========================================
  // 14. MERCADO (Centro da Cidade)
  // Consumo Final: Todos
  // ==========================================
  {
    id: 'prod_mercado',
    nome: 'Mercado',
    categoria: 'Comércio & Serviços Urbanos',
    icone: '🏙️',
    segmentoId: 'centro_da_cidade',
    unidade: 'taxa de serviços urbanos, feiras e comércio local',
    precoBaseUnitario: 60.00,
    perfilConsumo: { classeE: 0.20, classeD: 0.30, classeC: 0.30, classeB: 0.12, classeA: 0.08 },
    consumoMensalPorClasse: {
      classe_e: 2.0,
      classe_d: 3.0,
      classe_c: 3.0,
      classe_b: 1.5,
      classe_a: 1.0
    },
    descricao: 'Comércio central, feiras livres, serviços urbanos e convivência municipal.',
    impactoPoderCompra: 'Dinamismo do comércio de bairro e suprimento diário da vizinhança.'
  },

  // ==========================================
  // 15. DROGAS (Laboratórios)
  // Consumo Final: População
  // ==========================================
  {
    id: 'prod_drogas',
    nome: 'Drogas',
    categoria: 'Saúde & Fármacos',
    icone: '🔬',
    segmentoId: 'laboratorios',
    unidade: 'medicamentos manipulados, fármacos e princípios ativos',
    precoBaseUnitario: 40.00,
    perfilConsumo: { classeE: 0.25, classeD: 0.30, classeC: 0.25, classeB: 0.12, classeA: 0.08 },
    consumoMensalPorClasse: {
      classe_e: 2.5,
      classe_d: 3.0,
      classe_c: 2.5,
      classe_b: 1.5,
      classe_a: 1.0
    },
    descricao: 'Síntese química de princípios ativos, fórmulas farmacêuticas e remédios de farmácia popular.',
    impactoPoderCompra: 'Acesso a remédios essenciais e prevenção de doenças populares.'
  }
];

export interface CalculatedProductPrice {
  product: IndustrialConsumerProduct;
  segment?: EconomySegment;
  upstreamSegment?: EconomySegment;
  precoAtualUnitario: number;
  variacaoPct: number;
  fatorPrecoIndustria: number;
  fatorPrecoInsumoUpstream: number;
  fatorImpostos: number;
  fatorInflacao: number;
  descontoSubvencao: number;
  gastosMensaisPorClasse: {
    classe_e: number;
    classe_d: number;
    classe_c: number;
    classe_b: number;
    classe_a: number;
  };
}

/**
 * Calculates dynamic real market prices for an industrial product based on
 * the manufacturer's segment price index, the upstream supply chain conditions,
 * union tax rate (or structured separate taxes), monthly inflation and government subsidies.
 * Also computes exact monthly spending per social class weighted by perfilConsumo.
 */
export function calculateIndustrialProductPrice(
  product: IndustrialConsumerProduct,
  segments: EconomySegment[],
  taxRateOrState: number | {
    aliquotaImposto: number;
    impostoConsumo?: number;
    impostoIndustria?: number;
    impostoRenda?: number;
    impostoUnicoAtivo?: boolean;
    customProdutosParametros?: Record<string, any>;
  } = 33.0,
  monthlyInflationPct: number = 0.35,
  cumulativePriceIndex?: number,
  customProductOverrides?: Record<string, any>
): CalculatedProductPrice {
  const overrides = customProductOverrides || (typeof taxRateOrState === 'object' && taxRateOrState?.customProdutosParametros ? taxRateOrState.customProdutosParametros : undefined);
  const customParam = overrides?.[product.id];

  const effectiveBasePrice = customParam?.precoBaseUnitario ?? product.precoBaseUnitario;

  const segment = segments.find(s => s.id === product.segmentoId);
  const priceIndex = segment ? segment.indicePreco : 100;
  
  let upstreamInputImpact = 1.0;
  let upstreamPriceIndex = 100;
  let upstreamSegment: EconomySegment | undefined = undefined;

  if (segment && segment.insumoRequeridoId) {
    upstreamSegment = segments.find(s => s.id === segment.insumoRequeridoId);
    if (upstreamSegment) {
      upstreamPriceIndex = upstreamSegment.indicePreco;
      const upstreamRatio = upstreamPriceIndex / 100;
      const inputShortagePenalty = upstreamSegment.suprimentoInsumoPct < 100 
        ? ((100 - upstreamSegment.suprimentoInsumoPct) * 0.0025) 
        : 0;
      upstreamInputImpact = 1 + ((upstreamRatio - 1) * 0.35) + inputShortagePenalty;
    }
  }

  const indMultiplier = (priceIndex / 100) * upstreamInputImpact;

  const isEssentialProduct = (name: string): boolean => {
    const essentials = [
      'Alimentos', 'Educação', 'Saúde', 'Roupas', 'Transporte', 'Drogas', 'Mercado'
    ];
    return essentials.some(keyword => name.toLowerCase().includes(keyword.toLowerCase()));
  };

  let taxMultiplier = 1.0;
  if (typeof taxRateOrState === 'number') {
    taxMultiplier = 1 + ((taxRateOrState - 33.0) * 0.0045);
  } else {
    const impConsumo = taxRateOrState.impostoConsumo ?? 15.0;
    const impIndustria = taxRateOrState.impostoIndustria ?? 10.0;
    const impUnicoAtivo = !!taxRateOrState.impostoUnicoAtivo;

    if (impUnicoAtivo) {
      if (isEssentialProduct(product.nome)) {
        taxMultiplier = 0.85;
      } else {
        taxMultiplier = 1 + ((taxRateOrState.aliquotaImposto - 25.0) * 0.0040);
      }
    } else {
      const baseTaxPressure = (impConsumo * 0.75) + (impIndustria * 0.65);
      taxMultiplier = 1 + ((baseTaxPressure - 17.75) * 0.005);
    }
  }

  const infMultiplier = cumulativePriceIndex !== undefined ? cumulativePriceIndex : (1 + (monthlyInflationPct / 100));

  let subsidyDiscount = 0;
  if (segment && segment.subvencaoGovernoBi && segment.subvencaoGovernoBi > 0) {
    subsidyDiscount = Math.min(0.25, (segment.subvencaoGovernoBi / (segment.producaoAnualBi || 100)) * 1.5);
  }
  if (upstreamSegment && upstreamSegment.subvencaoGovernoBi && upstreamSegment.subvencaoGovernoBi > 0) {
    const upstreamDiscount = Math.min(0.12, (upstreamSegment.subvencaoGovernoBi / (upstreamSegment.producaoAnualBi || 100)) * 0.6);
    subsidyDiscount = Math.min(0.30, subsidyDiscount + upstreamDiscount);
  }

  const precoCalculado = effectiveBasePrice * indMultiplier * taxMultiplier * infMultiplier * (1 - subsidyDiscount);
  const precoAtualUnitario = Math.max(1, Number(precoCalculado.toFixed(2)));
  const variacaoPct = Number((((precoAtualUnitario - effectiveBasePrice) / effectiveBasePrice) * 100).toFixed(1));

  // Determine monthly spending per class using perfilConsumo directly or fallback to consumoMensalPorClasse
  const perfil = customParam?.perfilConsumo || product.perfilConsumo;
  const consumo = customParam?.consumoMensalPorClasse || product.consumoMensalPorClasse;

  const gastosMensaisPorClasse = {
    classe_e: Math.round(precoAtualUnitario * (consumo ? consumo.classe_e : (perfil ? perfil.classeE * 10 : 1))),
    classe_d: Math.round(precoAtualUnitario * (consumo ? consumo.classe_d : (perfil ? perfil.classeD * 10 : 1))),
    classe_c: Math.round(precoAtualUnitario * (consumo ? consumo.classe_c : (perfil ? perfil.classeC * 10 : 1))),
    classe_b: Math.round(precoAtualUnitario * (consumo ? consumo.classe_b : (perfil ? perfil.classeB * 10 : 1))),
    classe_a: Math.round(precoAtualUnitario * (consumo ? consumo.classe_a : (perfil ? perfil.classeA * 10 : 1))),
  };

  return {
    product,
    segment,
    upstreamSegment,
    precoAtualUnitario,
    variacaoPct,
    fatorPrecoIndustria: priceIndex,
    fatorPrecoInsumoUpstream: upstreamPriceIndex,
    fatorImpostos: Number(((taxMultiplier - 1) * 100).toFixed(1)),
    fatorInflacao: monthlyInflationPct,
    descontoSubvencao: Number((subsidyDiscount * 100).toFixed(1)),
    gastosMensaisPorClasse
  };
}

/**
 * Computes all calculated product prices for the current game state
 */
export function getAllCalculatedProducts(
  segments: EconomySegment[],
  taxRateOrState: number | {
    aliquotaImposto: number;
    impostoConsumo?: number;
    impostoIndustria?: number;
    impostoRenda?: number;
    impostoUnicoAtivo?: boolean;
  } = 33.0,
  monthlyInflationPct: number = 0.35,
  cumulativePriceIndex?: number
): CalculatedProductPrice[] {
  return INDUSTRIAL_CONSUMER_PRODUCTS.map(prod => 
    calculateIndustrialProductPrice(prod, segments, taxRateOrState, monthlyInflationPct, cumulativePriceIndex)
  );
}

/**
 * Calculates the exact dynamic total monthly basket cost for a given social class
 * based on all manufactured goods prices.
 */
export function calculateDynamicBasketFromProducts(
  classeId: 'classe_e' | 'classe_d' | 'classe_c' | 'classe_b' | 'classe_a',
  segments: EconomySegment[],
  taxRateOrState: number | {
    aliquotaImposto: number;
    impostoConsumo?: number;
    impostoIndustria?: number;
    impostoRenda?: number;
    impostoUnicoAtivo?: boolean;
  } = 33.0,
  monthlyInflationPct: number = 0.35
): number {
  const calculated = getAllCalculatedProducts(segments, taxRateOrState, monthlyInflationPct);
  return calculated.reduce((total, item) => total + item.gastosMensaisPorClasse[classeId], 0);
}
