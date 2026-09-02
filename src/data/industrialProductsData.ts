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
  // 1. ALIMENTOS, AGROINDÚSTRIA & BEBIDAS
  // ==========================================
  {
    id: 'prod_s04',
    nome: 'Alimentos Processados, Óleos & Laticínios',
    categoria: 'Alimentos & Agroindústria',
    icone: '🥫',
    segmentoId: 's04', // Indústria de Alimentos Processados (Insumo: p02 Carne Bovina & Leite Cru)
    unidade: 'cesta de alimentos processados (mês)',
    precoBaseUnitario: 210.00,
    consumoMensalPorClasse: {
      classe_e: 1.0,  // R$ 210,00 (alimentos básicos enlatados, óleo de soja, leite UHT)
      classe_d: 1.5,  // R$ 315,00
      classe_c: 2.4,  // R$ 504,00 (queijos, manteiga, embutidos e conservas)
      classe_b: 3.2,  // R$ 672,00 (laticínios especiais, azeites e iogurtes)
      classe_a: 4.0   // R$ 840,00
    },
    descricao: 'Transformação industrial de carne, leite e grãos em itens de prateleira (óleos, queijos, enlatados e massas). Depende da Pecuária Bovina (p02).',
    impactoPoderCompra: 'Principal peso da cesta de supermercado. Se a pecuária ou os grãos sofrem choque, a comida no mercado sobe de imediato.'
  },
  {
    id: 'prod_p02',
    nome: 'Carne Bovina & Leite Cru',
    categoria: 'Alimentos & Agroindústria',
    icone: '🥩',
    segmentoId: 'p02', // Pecuária Bovina & Laticínios (Insumo: p01 Grãos de Soja & Farelo)
    unidade: 'kg de carne / litros de leite fresco',
    precoBaseUnitario: 38.00,
    consumoMensalPorClasse: {
      classe_e: 1.5,  // R$ 57,00 (leite cru / miúdos / carne moída eventual)
      classe_d: 4.5,  // R$ 171,00 (carne de segunda e leite para as crianças)
      classe_c: 12.0, // R$ 456,00 (carne bovina diária e leite da família)
      classe_b: 22.0, // R$ 836,00 (cortes selecionados e queijos finos)
      classe_a: 38.0  // R$ 1.444,00 (cortes nobres, picanha, angus e queijos artesanais)
    },
    descricao: 'Produção pecuária nacional de bovinos de corte e leite in natura. Depende da Soja & Grãos (p01) para ração e pastagens.',
    impactoPoderCompra: 'O consumo de carne bovina é o principal termômetro de poder de compra percebido pelo eleitorado da Classe C e D.'
  },
  {
    id: 'prod_p09',
    nome: 'Carne de Frango, Suína & Ovos',
    categoria: 'Alimentos & Agroindústria',
    icone: '🍗',
    segmentoId: 'p09', // Avicultura & Suinocultura (Insumo: p03 Milho em Grão & Ração)
    unidade: 'kg equivalente de proteína avícola/suína',
    precoBaseUnitario: 14.50,
    consumoMensalPorClasse: {
      classe_e: 12.0, // R$ 174,00 (principal proteína de subsistência das famílias pobres)
      classe_d: 16.0, // R$ 232,00
      classe_c: 14.0, // R$ 203,00
      classe_b: 8.0,  // R$ 116,00
      classe_a: 4.0   // R$ 58,00
    },
    descricao: 'Avicultura e suinocultura de corte. Depende diretamente do Milho e Cereais (p03) para ração animal.',
    impactoPoderCompra: 'Proteína essencial da população de baixa renda; se o milho encarece, o preço do frango e do ovo dispara nas feiras.'
  },
  {
    id: 'prod_p03',
    nome: 'Milho, Trigo, Farinhas & Cereais',
    categoria: 'Alimentos & Agroindústria',
    icone: '🌽',
    segmentoId: 'p03', // Milho & Cereais de Inverno (Insumo: s09 Fertilizantes NPK)
    unidade: 'fardo de grãos e farinhas (10kg)',
    precoBaseUnitario: 32.00,
    consumoMensalPorClasse: {
      classe_e: 2.5, // R$ 80,00 (fubá, cuscuz, farinhas e pão popular)
      classe_d: 2.0, // R$ 64,00
      classe_c: 1.2, // R$ 38,40
      classe_b: 0.6, // R$ 19,20
      classe_a: 0.3  // R$ 9,60
    },
    descricao: 'Cultivo de milho, trigo e cereais para consumo direto e fabricação de pães e massas. Depende de Fertilizantes Químicos (s09).',
    impactoPoderCompra: 'Alimento básico de segurança calórica popular no Nordeste, Norte e periferias.'
  },
  {
    id: 'prod_p10',
    nome: 'Frutas Frescas, Legumes & Laranja',
    categoria: 'Alimentos & Agroindústria',
    icone: '🍎',
    segmentoId: 'p10', // Hortifrúti & Fruticultura Irrigada (Insumo: p19 Calcário Agrícola)
    unidade: 'cesta semanal de frutas e legumes (kg)',
    precoBaseUnitario: 8.50,
    consumoMensalPorClasse: {
      classe_e: 6.0,  // R$ 51,00 (legumes básicos da feira livre)
      classe_d: 12.0, // R$ 102,00
      classe_c: 24.0, // R$ 204,00
      classe_b: 40.0, // R$ 340,00
      classe_a: 60.0  // R$ 510,00 (frutas nobres, orgânicas e importadas)
    },
    descricao: 'Fruticultura irrigada do Vale do São Francisco e cinturões hortifrúti. Depende do Calcário Agrícola (p19).',
    impactoPoderCompra: 'Garante nutrição de micronutrientes e vitaminas às famílias; abastece feirantes e quitandas.'
  },
  {
    id: 'prod_p15',
    nome: 'Hortaliças e Verduras Orgânicas',
    categoria: 'Alimentos & Agroindústria',
    icone: '🥬',
    segmentoId: 'p15', // Olericultura & Cinturões Verdes (Insumo: s05 Energia Elétrica)
    unidade: 'maço / cestas de folhas verdes',
    precoBaseUnitario: 5.00,
    consumoMensalPorClasse: {
      classe_e: 4.0,  // R$ 20,00
      classe_d: 8.0,  // R$ 40,00
      classe_c: 18.0, // R$ 90,00
      classe_b: 30.0, // R$ 150,00
      classe_a: 45.0  // R$ 225,00 (hortaliças orgânicas hidropônicas)
    },
    descricao: 'Produção diária de folhas verdes nos cinturões agrícolas metropolitanos. Depende de Energia Elétrica (s05) para irrigação.',
    impactoPoderCompra: 'Abastece feiras municipais e restaurantes com verduras frescas todos os dias.'
  },
  {
    id: 'prod_p11',
    nome: 'Peixes de Cativeiro (Tilápia) & Pescados',
    categoria: 'Alimentos & Agroindústria',
    icone: '🐟',
    segmentoId: 'p11', // Piscicultura & Aquicultura (Insumo: p03 Milho em Grão & Ração)
    unidade: 'kg de peixe fresco/limpo',
    precoBaseUnitario: 22.00,
    consumoMensalPorClasse: {
      classe_e: 0.5, // R$ 11,00
      classe_d: 1.5, // R$ 33,00
      classe_c: 4.0, // R$ 88,00 (tilápia e peixes regionais)
      classe_b: 8.0, // R$ 176,00 (salmão, tilápia e camarão)
      classe_a: 16.0 // R$ 352,00 (frutos do mar nobres e pescados especiais)
    },
    descricao: 'Criação sustentável de peixes em tanques-rede e viveiros. Depende de Ração de Milho/Soja (p03).',
    impactoPoderCompra: 'Proteína saudável alternativa com forte crescimento no cardápio da classe média.'
  },
  {
    id: 'prod_p06',
    nome: 'Café Torrado, Moído & Cacau',
    categoria: 'Alimentos & Agroindústria',
    icone: '☕',
    segmentoId: 'p06', // Cafeicultura & Culturas Especiais (Insumo: s09 Fertilizantes)
    unidade: 'pacote de café tradicional/especial (500g)',
    precoBaseUnitario: 18.50,
    consumoMensalPorClasse: {
      classe_e: 1.5, // R$ 27,75 (café matinal essencial para a jornada de trabalho)
      classe_d: 2.5, // R$ 46,25
      classe_c: 4.0, // R$ 74,00
      classe_b: 6.0, // R$ 111,00 (cafés gourmet e chocolates finos)
      classe_a: 10.0 // R$ 185,00 (cafés especiais premiados e grãos 100% arábica)
    },
    descricao: 'Cultivo e torrefação de café arábica/conilon e amêndoas de cacau. Depende de Fertilizantes Químicos (s09).',
    impactoPoderCompra: 'Hábito diário do brasileiro; qualquer variação no preço do café gera descontentamento imediato no café da manhã.'
  },
  {
    id: 'prod_s13',
    nome: 'Cervejas, Refrigerantes & Sucos',
    categoria: 'Alimentos & Agroindústria',
    icone: '🍺',
    segmentoId: 's13', // Indústria de Bebidas & Cervejarias (Insumo: p03 Milho & Malte)
    unidade: 'fardo de bebidas (12 unidades)',
    precoBaseUnitario: 36.00,
    consumoMensalPorClasse: {
      classe_e: 0.5, // R$ 18,00
      classe_d: 1.5, // R$ 54,00 (refrigerante familiar e cerveja popular de fim de semana)
      classe_c: 3.5, // R$ 126,00 (cervejas comerciais, sucos e refrigerantes)
      classe_b: 6.0, // R$ 216,00 (cervejas puro malte e artesanais)
      classe_a: 10.0 // R$ 360,00 (cervejas especiais importadas e vinhos finos)
    },
    descricao: 'Fabricação de cervejas, refrigerantes e néctares de frutas. Depende de Cereais/Malte (p03) e Água Tratada.',
    impactoPoderCompra: 'Lazer e confraternização popular; forte gerador de empregos no comércio e bares.'
  },
  {
    id: 'prod_t01',
    nome: 'Alimentos & Ingredientes do Varejo',
    categoria: 'Alimentos & Agroindústria',
    icone: '🛒',
    segmentoId: 't01', // Varejo & Supermercados de Bairro (Insumo: s04 Alimentos Processados)
    unidade: 'taxa de serviço e compras no varejo de proximidade',
    precoBaseUnitario: 75.00,
    consumoMensalPorClasse: {
      classe_e: 1.0, // R$ 75,00 (compras no mercadinho de bairro)
      classe_d: 1.8, // R$ 135,00
      classe_c: 3.5, // R$ 262,50 (supermercados de atacarejo)
      classe_b: 5.5, // R$ 412,50 (supermercados premium)
      classe_a: 8.0  // R$ 600,00 (empórios gourmet)
    },
    descricao: 'Rede capilar de distribuição de mercadorias e alimentos nos bairros e periferias. Depende dos Alimentos Processados (s04).',
    impactoPoderCompra: 'Garante o abastecimento das despensas e o acesso a pequenos volumes de consumo diário.'
  },
  {
    id: 'prod_t10',
    nome: 'Refeições Fora do Lar & Delivery',
    categoria: 'Alimentos & Agroindústria',
    icone: '🍽️',
    segmentoId: 't10', // Gastronomia, Bares & Restaurantes (Insumo: t01 Alimentos do Varejo)
    unidade: 'refeição média (prato feito / self-service / delivery)',
    precoBaseUnitario: 28.00,
    consumoMensalPorClasse: {
      classe_e: 1.0,  // R$ 28,00 (PF barato no dia de trabalho corrido)
      classe_d: 3.0,  // R$ 84,00
      classe_c: 10.0, // R$ 280,00 (almoço comercial no trabalho e delivery eventual)
      classe_b: 28.0, // R$ 784,00 (restaurantes a la carte e pedidos delivery frequentes)
      classe_a: 65.0  // R$ 1.820,00 (alta gastronomia, bistrôs e jantares de negócios)
    },
    descricao: 'Serviços de alimentação fora de casa, restaurantes comerciais e entregas. Depende do Varejo de Alimentos (t01).',
    impactoPoderCompra: 'Maior empregador do setor de serviços; reflete a vitalidade do consumo e o dinamismo urbano.'
  },

  // ==========================================
  // 2. ENERGIA, COMBUSTÍVEIS & SANEAMENTO
  // ==========================================
  {
    id: 'prod_s01',
    nome: 'Gás de Cozinha (GLP), Gasolina & Combustíveis',
    categoria: 'Combustíveis & Energia',
    icone: '⛽',
    segmentoId: 's01', // Refino de Petróleo & Combustíveis (Insumo: p04 Petróleo Bruto)
    unidade: 'botijão 13kg / litros de combustível',
    precoBaseUnitario: 108.00,
    consumoMensalPorClasse: {
      classe_e: 1.0, // R$ 108,00 (1 botijão de gás de cozinha 13kg essencial)
      classe_d: 1.5, // R$ 162,00 (gás + combustível de moto)
      classe_c: 3.8, // R$ 410,40 (gás + gasolina para carro popular)
      classe_b: 7.0, // R$ 756,00 (combustível para sedans e SUVs)
      classe_a: 12.0 // R$ 1.296,00 (alta quilometragem e múltiplos veículos)
    },
    descricao: 'Refino de petróleo em GLP (gás de cozinha), gasolina automotiva e diesel. Depende do Petróleo Bruto Pré-Sal (p04).',
    impactoPoderCompra: 'Gasto compulsório. Alta no petróleo encarece o botijão de gás dos pobres e o frete de todos os alimentos.'
  },
  {
    id: 'prod_s05',
    nome: 'Energia Elétrica Residencial (MWh)',
    categoria: 'Combustíveis & Energia',
    icone: '⚡',
    segmentoId: 's05', // Geração de Energia Elétrica (Insumo: s01 Combustíveis / Gás / Térmicas)
    unidade: 'conta de luz mensal (100 kWh padrão)',
    precoBaseUnitario: 85.00,
    consumoMensalPorClasse: {
      classe_e: 0.7,  // R$ 59,50 (tarifa social de energia de baixa renda)
      classe_d: 1.6,  // R$ 136,00 (consumo doméstico essencial: geladeira e luz)
      classe_c: 3.5,  // R$ 297,50 (eletrodomésticos, TV e ventilador)
      classe_b: 7.5,  // R$ 637,50 (ar-condicionado em vários cômodos)
      classe_a: 18.0  // R$ 1.530,00 (mansões climatizadas, aquecimento e piscina)
    },
    descricao: 'Geração e transmissão de energia elétrica para residências e comércio. Depende de Combustíveis (s01) para térmicas de backup.',
    impactoPoderCompra: 'Bandeiras tarifárias pesam fortemente no orçamento popular; indispensável para a vida moderna.'
  },
  {
    id: 'prod_t11',
    nome: 'Água Potável & Tratamento de Esgoto',
    categoria: 'Combustíveis & Energia',
    icone: '🚰',
    segmentoId: 't11', // Saneamento Básico & Água Tratada (Insumo: s09 Produtos Químicos para Tratamento)
    unidade: 'tarifa mensal de saneamento residencial',
    precoBaseUnitario: 58.00,
    consumoMensalPorClasse: {
      classe_e: 0.6, // R$ 34,80 (tarifa social de água)
      classe_d: 1.2, // R$ 69,60
      classe_c: 2.5, // R$ 145,00
      classe_b: 4.5, // R$ 261,00
      classe_a: 8.0  // R$ 464,00
    },
    descricao: 'Captação, tratamento químico e distribuição de água tratada e coleta de esgoto. Depende de Produtos Químicos (s09).',
    impactoPoderCompra: 'Reduz gastos com saúde pública e internações infantis; dignidade sanitária básica.'
  },

  // ==========================================
  // 3. MOBILIDADE, TRANSPORTE & VEÍCULOS
  // ==========================================
  {
    id: 'prod_t04',
    nome: 'Passagens de Ônibus, Metrô & VLT',
    categoria: 'Mobilidade & Automotivo',
    icone: '🚌',
    segmentoId: 't04', // Transporte Público Urbano (Insumo: s01 Óleo Diesel & Combustíveis)
    unidade: 'tarifa de transporte público (ida e volta)',
    precoBaseUnitario: 5.20,
    consumoMensalPorClasse: {
      classe_e: 44.0, // R$ 228,80 (deslocamento diário de 2 viagens/dia para trabalho/bicos)
      classe_d: 48.0, // R$ 249,60
      classe_c: 20.0, // R$ 104,00 (uso misto de transporte público e moto/carro)
      classe_b: 2.0,  // R$ 10,40
      classe_a: 0.0   // 0.0 (Utiliza exclusivamente veículos particulares ou transporte aéreo)
    },
    descricao: 'Transporte público coletivo urbano de passageiros. Depende do Óleo Diesel (s01) refinado.',
    impactoPoderCompra: 'Segundo maior gasto das famílias periféricas. Aumentos na tarifa deflagram protestos e reduzem renda líquida.'
  },
  {
    id: 'prod_s03',
    nome: 'Automóveis, Caminhões, Motos & Peças',
    categoria: 'Mobilidade & Automotivo',
    icone: '🚗',
    segmentoId: 's03', // Indústria Automobilística & Veículos (Insumo: s02 Aço Laminado)
    unidade: 'parcela mensal do financiamento de veículo / moto',
    precoBaseUnitario: 380.00,
    consumoMensalPorClasse: {
      classe_e: 0.0,  // 0.0
      classe_d: 0.6,  // R$ 228,00 (financiamento de moto 125/150cc para entregas/trabalho)
      classe_c: 1.8,  // R$ 684,00 (financiamento de carro popular 1.0 ou moto)
      classe_b: 4.5,  // R$ 1.710,00 (sedans médios, SUVs compactos)
      classe_a: 12.0  // R$ 4.560,00 (veículos premium, SUVs importados e blindados)
    },
    descricao: 'Montagem de veículos leves, utilitários e motocicletas. Depende do Aço Siderúrgico (s02).',
    impactoPoderCompra: 'Conquista da autonomia de mobilidade e instrumento de trabalho para entregadores de aplicativo.'
  },
  {
    id: 'prod_t20',
    nome: 'Manutenção, Revisão & Peças de Veículos',
    categoria: 'Mobilidade & Automotivo',
    icone: '🔧',
    segmentoId: 't20', // Oficinas Automotivas & Mecânica (Insumo: s03 Indústria Automobilística)
    unidade: 'serviço mecânico e autopeças',
    precoBaseUnitario: 120.00,
    consumoMensalPorClasse: {
      classe_e: 0.1, // R$ 12,00 (manutenção de bicicleta / transporte simples)
      classe_d: 0.6, // R$ 72,00 (revisão de moto / troca de óleo)
      classe_c: 1.8, // R$ 216,00 (oficina mecânica do carro familiar)
      classe_b: 3.5, // R$ 420,00
      classe_a: 8.0  // R$ 960,00 (revisão concessionária autorizada)
    },
    descricao: 'Serviços de reparação mecânica, funilaria e substituição de peças. Depende de Autopeças (s03).',
    impactoPoderCompra: 'Mantém a frota de trabalho circulando com segurança e sem quebras.'
  },
  {
    id: 'prod_t08',
    nome: 'Passagens Aéreas, Diárias & Turismo',
    categoria: 'Mobilidade & Automotivo',
    icone: '✈️',
    segmentoId: 't08', // Turismo, Aviação Comercial & Hotelaria (Insumo: s01 Querosene QAV)
    unidade: 'cota de viagem aérea e hospedagem',
    precoBaseUnitario: 450.00,
    consumoMensalPorClasse: {
      classe_e: 0.0,
      classe_d: 0.0,
      classe_c: 0.2, // R$ 90,00 (viagem de férias parcelada em 12x)
      classe_b: 1.8, // R$ 810,00 (viagens nacionais regulares de turismo e lazer)
      classe_a: 6.5  // R$ 2.925,00 (viagens internacionais, classe executiva e resorts)
    },
    descricao: 'Aviação comercial de passageiros e rede hoteleira nacional. Depende do Combustível de Aviação QAV (s01).',
    impactoPoderCompra: 'Mercado de lazer e turismo; muito sensível ao dólar e ao preço internacional dos combustíveis.'
  },

  // ==========================================
  // 4. SAÚDE, FÁRMACOS & HIGIENE
  // ==========================================
  {
    id: 'prod_s07',
    nome: 'Medicamentos, Vacinas & Equipamentos',
    categoria: 'Saúde & Fármacos',
    icone: '💊',
    segmentoId: 's07', // Indústria Farmacêutica & Medicamentos (Insumo: s09 Produtos Químicos & IFAs)
    unidade: 'cesta de medicamentos de uso contínuo / farmácia',
    precoBaseUnitario: 48.00,
    consumoMensalPorClasse: {
      classe_e: 1.2, // R$ 57,60 (medicamentos genéricos e Farmácia Popular)
      classe_d: 2.2, // R$ 105,60
      classe_c: 4.5, // R$ 216,00 (analgésicos, antialérgicos e remédios de controle)
      classe_b: 7.5, // R$ 360,00
      classe_a: 14.0 // R$ 672,00 (suplementação avançada e remédios de referência)
    },
    descricao: 'Produção farmacêutica de genéricos, vacinas e remédios de prescrição. Depende de Insumos Químicos e IFAs (s09).',
    impactoPoderCompra: 'Gasto inadiável para aposentados e doentes crônicos. A falta de IFAs nacionais encarece os remédios do SUS.'
  },
  {
    id: 'prod_t06',
    nome: 'Consultas, Exames & Cirurgias Privadas',
    categoria: 'Saúde & Fármacos',
    icone: '🏥',
    segmentoId: 't06', // Saúde Privada, Planos & Hospitais (Insumo: s07 Medicamentos & Hospitalares)
    unidade: 'mensalidade de plano de saúde / coparticipação',
    precoBaseUnitario: 320.00,
    consumoMensalPorClasse: {
      classe_e: 0.0,  // 0.0 (Dependência total do Sistema Único de Saúde - SUS)
      classe_d: 0.3,  // R$ 96,00 (consultas populares avulsas em clínicas sociais)
      classe_c: 1.5,  // R$ 480,00 (plano de saúde ambulatorial individual ou da empresa)
      classe_b: 4.2,  // R$ 1.344,00 (plano hospitalar completo familiar com cobertura total)
      classe_a: 11.0  // R$ 3.520,00 (planos de saúde premium em hospitais de excelência)
    },
    descricao: 'Rede privada de hospitais, clínicas e operadoras de convênio médico. Depende de Fármacos e Hospitalares (s07).',
    impactoPoderCompra: 'A adesão ao plano de saúde é o maior sonho de segurança da classe trabalhadora para proteger a família.'
  },
  {
    id: 'prod_s08',
    nome: 'Celulose, Papel & Embalagens',
    categoria: 'Higiene & Papel',
    icone: '📦',
    segmentoId: 's08', // Indústria de Celulose & Papel (Insumo: p08 Madeira em Toras & Eucalipto)
    unidade: 'pacote familiar de higiene e embalagens',
    precoBaseUnitario: 35.00,
    consumoMensalPorClasse: {
      classe_e: 0.9, // R$ 31,50 (papel higiênico folha simples e produtos de higiene)
      classe_d: 1.8, // R$ 63,00
      classe_c: 3.5, // R$ 122,50 (papel folha dupla, guardanapos e fraldas infantis)
      classe_b: 6.0, // R$ 210,00
      classe_a: 10.0 // R$ 350,00
    },
    descricao: 'Processamento de celulose de eucalipto em papéis descartáveis e caixas. Depende da Silvicultura (p08).',
    impactoPoderCompra: 'Artigo essencial de higiene doméstica consumido continuamente por todos os lares.'
  },

  // ==========================================
  // 5. VESTUÁRIO, CALÇADOS & CONFORTO
  // ==========================================
  {
    id: 'prod_s11',
    nome: 'Roupas, Calçados & Tecidos',
    categoria: 'Vestuário & Calçados',
    icone: '👕',
    segmentoId: 's11', // Têxtil, Vestuário & Calçados (Insumo: p16 Pluma de Algodão)
    unidade: 'cesta mensal de vestuário e calçados',
    precoBaseUnitario: 65.00,
    consumoMensalPorClasse: {
      classe_e: 0.6, // R$ 39,00 (roupas básicas em feiras populares e consertos)
      classe_d: 1.4, // R$ 91,00 (calçados e uniformes escolares dos filhos)
      classe_c: 3.5, // R$ 227,50 (vestuário de trabalho, shopping popular e tênis)
      classe_b: 8.0, // R$ 520,00 (marcas de shopping center e moda esportiva)
      classe_a: 22.0 // R$ 1.430,00 (alta costura, alfaiataria e sapatos artesanais)
    },
    descricao: 'Confecção têxtil de vestuário, calçados esportivos e tecidos. Depende do Algodão em Pluma (p16).',
    impactoPoderCompra: 'Gera milhões de empregos em polos de confecção no interior e veste a população com dignidade.'
  },

  // ==========================================
  // 6. BENS DE CONSUMO, ELETROS & TECNOLOGIA
  // ==========================================
  {
    id: 'prod_s15',
    nome: 'Smartphones, TVs, Geladeiras & Eletros',
    categoria: 'Bens de Consumo & Eletros',
    icone: '📺',
    segmentoId: 's15', // Eletrônicos & Eletrodomésticos ZFM (Insumo: s18 Embalagens PET & Plásticos)
    unidade: 'parcela mensal no carnê/cartão de eletrodomésticos',
    precoBaseUnitario: 125.00,
    consumoMensalPorClasse: {
      classe_e: 0.3, // R$ 37,50 (manutenção de eletros usados ou ventilador em 12x)
      classe_d: 1.1, // R$ 137,50 (fogão 4 bocas, tanquinho ou celular de entrada no carnê de 24x)
      classe_c: 2.8, // R$ 350,00 (geladeira duplex frost free, smart TV 50" e lavadora automática)
      classe_b: 5.5, // R$ 687,50 (eletros modernos inverter, climatizadores e TVs 4K)
      classe_a: 12.0 // R$ 1.500,00 (linha de eletros gourmet importados e smart homes)
    },
    descricao: 'Montagem de televisores, eletrodomésticos de linha branca e smartphones no Polo Industrial de Manaus. Depende de Peças Plásticas (s18).',
    impactoPoderCompra: 'O acesso à geladeira duplex, fogão moderno e TV no carnê é o grande símbolo da conquista da Classe C.'
  },
  {
    id: 'prod_t05',
    nome: 'Softwares, Plataformas EAD & Sistemas IA',
    categoria: 'Bens de Consumo & Eletros',
    icone: '💻',
    segmentoId: 't05', // TI, Software, Cloud & IA (Insumo: s15 Hardware & Servidores)
    unidade: 'assinatura mensal de softwares, streaming e serviços em nuvem',
    precoBaseUnitario: 55.00,
    consumoMensalPorClasse: {
      classe_e: 0.2, // R$ 11,00 (serviço digital básico compartilhado)
      classe_d: 0.8, // R$ 44,00 (assinaturas de streaming de vídeo e música)
      classe_c: 2.2, // R$ 121,00 (streaming, armazenamento na nuvem e aplicativos)
      classe_b: 6.0, // R$ 330,00 (softwares profissionais de produtividade e cursos online)
      classe_a: 18.0 // R$ 990,00 (ecossistemas de IA, softwares avançados e nuvem corporativa)
    },
    descricao: 'Desenvolvimento de programas de computador, inteligência artificial e plataformas de educação digital. Depende de Hardware (s15).',
    impactoPoderCompra: 'Digitalização da rotina, capacitação profissional e entretenimento digital sob demanda.'
  },
  {
    id: 'prod_t09',
    nome: 'Banda Larga, Internet Fibra & Celular 5G',
    categoria: 'Bens de Consumo & Eletros',
    icone: '📡',
    segmentoId: 't09', // Telecomunicações, 5G & Fibra Óptica (Insumo: t05 Sistemas de TI)
    unidade: 'plano de internet banda larga / celular pós ou controle',
    precoBaseUnitario: 75.00,
    consumoMensalPorClasse: {
      classe_e: 0.5, // R$ 37,50 (recarga pré-paga básica de celular para WhatsApp)
      classe_d: 1.2, // R$ 90,00 (plano de celular controle e internet compartilhada)
      classe_c: 2.2, // R$ 165,00 (internet fibra óptica 300Mb + celular da família)
      classe_b: 4.5, // R$ 337,50 (internet de altíssima velocidade e planos pós-pagos)
      classe_a: 8.0  // R$ 600,00 (links dedicados de fibra e conectividade total)
    },
    descricao: 'Conexão por fibra óptica, redes móveis 4G/5G e infraestrutura de dados. Depende de Softwares e TI (t05).',
    impactoPoderCompra: 'Indispensável para o trabalho remoto, estudos e transações bancárias instantâneas (PIX).'
  },

  // ==========================================
  // 7. HABITAÇÃO & MATERIAIS DE CONSTRUÇÃO
  // ==========================================
  {
    id: 'prod_s10',
    nome: 'Cimento, Concreto & Cerâmica de Reforma',
    categoria: 'Materiais de Construção & Moradia',
    icone: '🧱',
    segmentoId: 's10', // Cimento, Cerâmica & Vidros (Insumo: p19 Calcário Agrícola)
    unidade: 'saco de cimento / metros de piso cerâmico',
    precoBaseUnitario: 35.00,
    consumoMensalPorClasse: {
      classe_e: 0.4, // R$ 14,00 (pequenos consertos e manutenções)
      classe_d: 2.5, // R$ 87,50 (autoconstrução progressiva: laje e novo cômodo)
      classe_c: 5.0, // R$ 175,00 (reforma da casa própria, piso cerâmico e pintura)
      classe_b: 2.0, // R$ 70,00
      classe_a: 0.0  // 0.0 (Utiliza construtoras especializadas em alto padrão)
    },
    descricao: 'Fabricação de cimento portland, pisos cerâmicos e vidros planos. Depende de Calcário e Minerais (p19).',
    impactoPoderCompra: 'Permite a autoconstrução e ampliação de casas populares na periferia com materiais duráveis.'
  },
  {
    id: 'prod_s06',
    nome: 'Moradia, Habitação (MCMV) & Reformas',
    categoria: 'Materiais de Construção & Moradia',
    icone: '🏗️',
    segmentoId: 's06', // Construção Civil & Obras (Insumo: s10 Cimento, Concreto & Cerâmica)
    unidade: 'prestação da casa própria / financiamento habitacional',
    precoBaseUnitario: 380.00,
    consumoMensalPorClasse: {
      classe_e: 0.3, // R$ 114,00 (prestação subsidiada do Minha Casa Minha Vida Faixa 1)
      classe_d: 0.9, // R$ 342,00 (financiamento habitacional popular)
      classe_c: 2.5, // R$ 950,00 (prestação de apartamento/casa de classe média)
      classe_b: 6.0, // R$ 2.280,00 (financiamento de imóveis de padrão intermediário-alto)
      classe_a: 15.0 // R$ 5.700,00 (mansões em condomínios fechados e investimentos)
    },
    descricao: 'Construção de edifícios residenciais e infraestrutura habitacional. Depende de Cimento e Concreto (s10).',
    impactoPoderCompra: 'Conquista da moradia própria e valorização patrimonial das famílias ao longo das décadas.'
  },
  {
    id: 'prod_t14',
    nome: 'Venda & Locação de Imóveis (Aluguel)',
    categoria: 'Materiais de Construção & Moradia',
    icone: '🏢',
    segmentoId: 't14', // Mercado Imobiliário & Corretores (Insumo: s06 Construção Civil)
    unidade: 'taxa de aluguel residencial e corretagem imobiliária',
    precoBaseUnitario: 420.00,
    consumoMensalPorClasse: {
      classe_e: 0.8, // R$ 336,00 (aluguel de cômodos em áreas periféricas)
      classe_d: 1.5, // R$ 630,00 (aluguel de casa simples)
      classe_c: 2.8, // R$ 1.176,00 (aluguel de apartamento de 2 quartos)
      classe_b: 4.5, // R$ 1.890,00 (aluguel em bairros nobres)
      classe_a: 8.0  // R$ 3.360,00 (aluguel de coberturas e residências de alto padrão)
    },
    descricao: 'Intermediação e administração de locações residenciais. Depende do Estoque Imobiliário Construído (s06).',
    impactoPoderCompra: 'O custo do aluguel consome grande parcela do salário de quem ainda não tem casa própria.'
  },

  // ==========================================
  // 8. SERVIÇOS, EDUCAÇÃO & FINANÇAS
  // ==========================================
  {
    id: 'prod_t07',
    nome: 'Aulas, Cursos & Universidades Privadas',
    categoria: 'Serviços, Educação & Finanças',
    icone: '🎓',
    segmentoId: 't07', // Educação Privada & Universidades (Insumo: t05 Plataformas EAD & TI)
    unidade: 'mensalidade de curso / faculdade / colégio',
    precoBaseUnitario: 350.00,
    consumoMensalPorClasse: {
      classe_e: 0.0,  // 0.0 (Rede pública de ensino)
      classe_d: 0.3,  // R$ 105,00 (curso profissionalizante / supletivo EAD)
      classe_c: 1.4,  // R$ 490,00 (faculdade privada noturna ou colégio particular para 1 filho)
      classe_b: 4.5,  // R$ 1.575,00 (escolas particulares bilíngues e universidades tradicionais)
      classe_a: 12.0  // R$ 4.200,00 (colégios internacionais e graduações de elite)
    },
    descricao: 'Ensino superior, cursos técnicos e escolas particulares. Depende de Softwares e Plataformas EAD (t05).',
    impactoPoderCompra: 'O principal motor de ascensão e mobilidade social entre gerações na sociedade brasileira.'
  },
  {
    id: 'prod_t02',
    nome: 'Empréstimos, Crédito Popular & PIX',
    categoria: 'Serviços, Educação & Finanças',
    icone: '🏦',
    segmentoId: 't02', // Bancos, Crédito & Sistema PIX (Insumo: t05 Sistemas de TI)
    unidade: 'tarifas de serviço financeiro e juros de crédito parcelado',
    precoBaseUnitario: 60.00,
    consumoMensalPorClasse: {
      classe_e: 0.4, // R$ 24,00 (microcrédito e saques de benefícios)
      classe_d: 1.0, // R$ 60,00 (juros de cheque especial ou empréstimo pessoal)
      classe_c: 2.5, // R$ 150,00 (anuidade de cartão de crédito e juros de parcelamento)
      classe_b: 5.0, // R$ 300,00 (gestão de patrimônio e investimentos)
      classe_a: 10.0 // R$ 600,00 (private banking e consultoria de investimentos)
    },
    descricao: 'Serviços bancários, crédito pessoal, financiamentos e transferências PIX. Depende de Sistemas de TI (t05).',
    impactoPoderCompra: 'A taxa SELIC e os juros bancários determinam o custo do crédito para consumo e investimento familiar.'
  },
  {
    id: 'prod_t15',
    nome: 'Cortes de Cabelo, Estética & Cuidados',
    categoria: 'Serviços, Educação & Finanças',
    icone: '✂️',
    segmentoId: 't15', // Salões de Beleza, Estética & Barão (Insumo: s09 Produtos Químicos & Cosméticos)
    unidade: 'serviço de corte de cabelo / cuidados de beleza',
    precoBaseUnitario: 35.00,
    consumoMensalPorClasse: {
      classe_e: 0.8, // R$ 28,00 (corte de cabelo simples no barbeiro do bairro)
      classe_d: 1.5, // R$ 52,50
      classe_c: 3.2, // R$ 112,00 (barbearia e salão de beleza familiar)
      classe_b: 7.0, // R$ 245,00 (tratamentos estéticos e salões especializados)
      classe_a: 16.0 // R$ 560,00 (spas, estética avançada e estilistas renomados)
    },
    descricao: 'Serviços pessoais de estética, barbearia e higiene capilar. Depende de Cosméticos e Químicos (s09).',
    impactoPoderCompra: 'Autoestima, higiene e fonte fundamental de renda para milhões de microempreendedores individuais (MEIs).'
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
  } = 33.0,
  monthlyInflationPct: number = 0.35,
  cumulativePriceIndex?: number
): CalculatedProductPrice {
  const segment = segments.find(s => s.id === product.segmentoId);
  const priceIndex = segment ? segment.indicePreco : 100;
  
  // Upstream supply chain linkage:
  // If the segment requires an input (e.g. s04 requires p02, or t04 requires s01)
  // we check the upstream segment's price index and input supply satisfaction!
  let upstreamInputImpact = 1.0;
  let upstreamPriceIndex = 100;
  let upstreamSegment: EconomySegment | undefined = undefined;

  if (segment && segment.insumoRequeridoId) {
    upstreamSegment = segments.find(s => s.id === segment.insumoRequeridoId);
    if (upstreamSegment) {
      upstreamPriceIndex = upstreamSegment.indicePreco;
      const upstreamRatio = upstreamPriceIndex / 100;
      // If domestic input supply is below 100%, importing adds cost pressure
      const inputShortagePenalty = upstreamSegment.suprimentoInsumoPct < 100 
        ? ((100 - upstreamSegment.suprimentoInsumoPct) * 0.0025) 
        : 0;
      upstreamInputImpact = 1 + ((upstreamRatio - 1) * 0.35) + inputShortagePenalty;
    }
  }

  // Industrial price index multiplier compounded with upstream supply input cost
  const indMultiplier = (priceIndex / 100) * upstreamInputImpact;

  // Helper to identify Cesta Básica Nacional items
  const isEssentialProduct = (name: string): boolean => {
    const essentials = [
      'Alimentos', 'Carne', 'Leite', 'Frango', 'Ovos', 'Milho', 'Trigo', 'Farinha', 'Cereais',
      'Frutas', 'Legumes', 'Hortaliça', 'Verdura', 'Peix', 'Pescad', 'Água', 'Esgoto',
      'Ônibus', 'Metrô', 'VLT', 'Medicamentos', 'Vacina'
    ];
    return essentials.some(keyword => name.toLowerCase().includes(keyword.toLowerCase()));
  };

  // Tax factor calculation based on flat or separated taxes
  let taxMultiplier = 1.0;
  if (typeof taxRateOrState === 'number') {
    taxMultiplier = 1 + ((taxRateOrState - 33.0) * 0.0045);
  } else {
    const impConsumo = taxRateOrState.impostoConsumo ?? 15.0;
    const impIndustria = taxRateOrState.impostoIndustria ?? 10.0;
    const impUnicoAtivo = !!taxRateOrState.impostoUnicoAtivo;

    if (impUnicoAtivo) {
      if (isEssentialProduct(product.nome)) {
        // Cesta Básica Nacional has zero VAT (Alíquota Zero). A massive -15% reduction in retail price!
        taxMultiplier = 0.85;
      } else {
        // Unified tax dual VAT rate
        taxMultiplier = 1 + ((taxRateOrState.aliquotaImposto - 25.0) * 0.0040);
      }
    } else {
      // Complex traditional tax: Consumption (impostoConsumo) & Industry (impostoIndustria)
      const baseTaxPressure = (impConsumo * 0.75) + (impIndustria * 0.65);
      // Neutral baseline point: 15% Consumption & 10% Industry -> 17.75
      taxMultiplier = 1 + ((baseTaxPressure - 17.75) * 0.005);
    }
  }

  // Inflation compound: if cumulative price index is provided, use it directly, otherwise compute simple monthly compound
  const infMultiplier = cumulativePriceIndex !== undefined ? cumulativePriceIndex : (1 + (monthlyInflationPct / 100));

  // Direct government subsidy effect if any exists on the segment or its upstream input
  let subsidyDiscount = 0;
  if (segment && segment.subvencaoGovernoBi && segment.subvencaoGovernoBi > 0) {
    subsidyDiscount = Math.min(0.25, (segment.subvencaoGovernoBi / (segment.producaoAnualBi || 100)) * 1.5);
  }
  if (upstreamSegment && upstreamSegment.subvencaoGovernoBi && upstreamSegment.subvencaoGovernoBi > 0) {
    // Upstream subsidy transfers benefit down the chain
    const upstreamDiscount = Math.min(0.12, (upstreamSegment.subvencaoGovernoBi / (upstreamSegment.producaoAnualBi || 100)) * 0.6);
    subsidyDiscount = Math.min(0.30, subsidyDiscount + upstreamDiscount);
  }

  // Final real unit price
  const precoCalculado = product.precoBaseUnitario * indMultiplier * taxMultiplier * infMultiplier * (1 - subsidyDiscount);
  const precoAtualUnitario = Math.max(1, Number(precoCalculado.toFixed(2)));
  const variacaoPct = Number((((precoAtualUnitario - product.precoBaseUnitario) / product.precoBaseUnitario) * 100).toFixed(1));

  // Monthly spending by class
  const gastosMensaisPorClasse = {
    classe_e: Math.round(precoAtualUnitario * product.consumoMensalPorClasse.classe_e),
    classe_d: Math.round(precoAtualUnitario * product.consumoMensalPorClasse.classe_d),
    classe_c: Math.round(precoAtualUnitario * product.consumoMensalPorClasse.classe_c),
    classe_b: Math.round(precoAtualUnitario * product.consumoMensalPorClasse.classe_b),
    classe_a: Math.round(precoAtualUnitario * product.consumoMensalPorClasse.classe_a),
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
