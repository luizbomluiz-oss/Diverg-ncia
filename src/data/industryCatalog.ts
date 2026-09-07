import { IndustryBuilding, IndustryCategory } from '../types';
export type { IndustryBuilding, IndustryCategory };

/**
 * Tabela de custos de investimento proporcional ao tempo de construção (em R$).
 * 2 meses = R$ 500.000.000 (R$ 500M)
 * 4 meses = R$ 1.500.000.000 (R$ 1.5B)
 * 6 meses = R$ 3.000.000.000 (R$ 3.0B)
 */
export const INDUSTRY_CONSTRUCTION_COSTS: Record<number, { custo: number; custoBi: number; formatado: string }> = {
  2: { custo: 500_000_000, custoBi: 0.5, formatado: 'R$ 500 Mi' },
  4: { custo: 1_500_000_000, custoBi: 1.5, formatado: 'R$ 1,5 Bi' },
  6: { custo: 3_000_000_000, custoBi: 3.0, formatado: 'R$ 3,0 Bi' }
};

export const INDUSTRY_CATEGORIES_INFO: Record<IndustryCategory, { nome: string; descricao: string; icone: string }> = {
  servicos_sociais: {
    nome: 'Serviços Públicos & Sociais',
    descricao: 'Infraestrutura essencial para saúde, educação e bem-estar cívico da população.',
    icone: '🏛️'
  },
  primario_extrativo: {
    nome: 'Setor Primário & Extrativo',
    descricao: 'Extração mineral, exploração florestal e lavouras que alimentam as cadeias produtivas.',
    icone: '🚜'
  },
  industria_base: {
    nome: 'Indústria de Base & Intermediários',
    descricao: 'Siderurgia, química pesada, máquinas-ferramenta e refino de insumos estratégicos.',
    icone: '🏭'
  },
  transformacao_bens_finais: {
    nome: 'Transformação & Bens de Consumo Final',
    descricao: 'Fábricas de produtos manufaturados voltados ao abastecimento do mercado interno e exportação.',
    icone: '📦'
  },
  infraestrutura_financas: {
    nome: 'Infraestrutura, Logística & Finanças',
    descricao: 'Malhas de transporte, geração energética, intermediação bancária e liquidez econômica.',
    icone: '⚡'
  }
};

/**
 * Catálogo dos 37 tipos de construções industriais, de infraestrutura e serviços.
 * Extraído diretamente da modelagem da matriz de cadeias produtivas nacionais.
 */
export const INDUSTRY_CATALOG: IndustryBuilding[] = [
  // ==========================================================================
  // 1. SERVIÇOS PÚBLICOS / SOCIAIS (3 TIPOS)
  // ==========================================================================
  {
    id: 'escolas',
    nome: 'Escolas',
    categoria: 'servicos_sociais',
    produtoFinal: 'Educação',
    insumos: ['Papel', 'Mobília'],
    tempoConstrucao: 6,
    custoInicial: 3_000_000_000,
    custoInicialBi: 3.0,
    custoInicialFormatado: 'R$ 3,0 Bi',
    consumoFinal: true,
    perfilConsumo: { classeE: 0.30, classeD: 0.30, classeC: 0.25, classeB: 0.10, classeA: 0.05 },
    multiplicadores: {
      pib: 1.4,
      empregos: 1.8,
      arrecadacao: 1.1,
      produtividade: 1.6
    },
    icone: '🏫',
    descricao: 'Rede escolar e centros de ensino básico e técnico para qualificação da força de trabalho.'
  },
  {
    id: 'hospitais',
    nome: 'Hospitais',
    categoria: 'servicos_sociais',
    produtoFinal: 'Saúde',
    insumos: ['Medicamentos', 'Eletrônicos'],
    tempoConstrucao: 6,
    custoInicial: 3_000_000_000,
    custoInicialBi: 3.0,
    custoInicialFormatado: 'R$ 3,0 Bi',
    consumoFinal: true,
    perfilConsumo: { classeE: 0.30, classeD: 0.30, classeC: 0.25, classeB: 0.10, classeA: 0.05 },
    multiplicadores: {
      pib: 1.5,
      empregos: 1.7,
      arrecadacao: 1.1,
      produtividade: 1.5
    },
    icone: '🏥',
    descricao: 'Complexos hospitalares e unidades de terapia intensiva para atendimento médico à população.'
  },
  {
    id: 'centro_da_cidade',
    nome: 'Centro da Cidade',
    categoria: 'servicos_sociais',
    produtoFinal: 'Mercado',
    insumos: ['Energia', 'Transporte'],
    tempoConstrucao: 2,
    custoInicial: 500_000_000,
    custoInicialBi: 0.5,
    custoInicialFormatado: 'R$ 500 Mi',
    consumoFinal: true,
    perfilConsumo: { classeE: 0.20, classeD: 0.30, classeC: 0.30, classeB: 0.12, classeA: 0.08 },
    multiplicadores: {
      pib: 1.2,
      empregos: 1.4,
      arrecadacao: 1.3,
      produtividade: 1.2
    },
    icone: '🏙️',
    descricao: 'Áreas centrais urbanas com comércio local, serviços públicos administrativos e convivência.'
  },

  // ==========================================================================
  // 2. SETOR PRIMÁRIO / EXTRATIVO (8 TIPOS)
  // ==========================================================================
  {
    id: 'fazendas_de_graos',
    nome: 'Fazendas de Grãos',
    categoria: 'primario_extrativo',
    produtoFinal: 'Grãos',
    insumos: ['Fertilizantes'],
    tempoConstrucao: 2,
    custoInicial: 500_000_000,
    custoInicialBi: 0.5,
    custoInicialFormatado: 'R$ 500 Mi',
    consumoFinal: false,
    multiplicadores: {
      pib: 1.3,
      empregos: 1.2,
      arrecadacao: 1.2,
      produtividade: 1.4
    },
    icone: '🌾',
    descricao: 'Cultivo intensivo de soja, milho e cereais para consumo agroindustrial e exportação.'
  },
  {
    id: 'fazendas_pecuarias',
    nome: 'Fazendas Pecuárias',
    categoria: 'primario_extrativo',
    produtoFinal: 'Gado',
    insumos: ['Grãos'],
    tempoConstrucao: 4,
    custoInicial: 1_500_000_000,
    custoInicialBi: 1.5,
    custoInicialFormatado: 'R$ 1,5 Bi',
    consumoFinal: false,
    multiplicadores: {
      pib: 1.35,
      empregos: 1.3,
      arrecadacao: 1.25,
      produtividade: 1.3
    },
    icone: '🐄',
    descricao: 'Criação de rebanhos bovinos de corte e bacias leiteiras abastecidas por ração vegetal.'
  },
  {
    id: 'campos_de_algodao',
    nome: 'Campos de Algodão',
    categoria: 'primario_extrativo',
    produtoFinal: 'Algodão',
    insumos: ['Fertilizantes'],
    tempoConstrucao: 2,
    custoInicial: 500_000_000,
    custoInicialBi: 0.5,
    custoInicialFormatado: 'R$ 500 Mi',
    consumoFinal: false,
    multiplicadores: {
      pib: 1.2,
      empregos: 1.2,
      arrecadacao: 1.15,
      produtividade: 1.25
    },
    icone: '🌱',
    descricao: 'Lavouras algodoeiras de fibra longa destinadas à indústria têxtil e vestuário.'
  },
  {
    id: 'campos_de_cana',
    nome: 'Campos de Cana',
    categoria: 'primario_extrativo',
    produtoFinal: 'Cana-de-Açúcar',
    insumos: ['Fertilizantes'],
    tempoConstrucao: 2,
    custoInicial: 500_000_000,
    custoInicialBi: 0.5,
    custoInicialFormatado: 'R$ 500 Mi',
    consumoFinal: false,
    multiplicadores: {
      pib: 1.25,
      empregos: 1.3,
      arrecadacao: 1.2,
      produtividade: 1.3
    },
    icone: '🎋',
    descricao: 'Canaviais de alta produtividade para processamento em usinas de açúcar e biocombustíveis.'
  },
  {
    id: 'campos_madeireiros',
    nome: 'Campos Madeireiros',
    categoria: 'primario_extrativo',
    produtoFinal: 'Madeira',
    insumos: ['Ferramentas'],
    tempoConstrucao: 2,
    custoInicial: 500_000_000,
    custoInicialBi: 0.5,
    custoInicialFormatado: 'R$ 500 Mi',
    consumoFinal: false,
    multiplicadores: {
      pib: 1.15,
      empregos: 1.25,
      arrecadacao: 1.1,
      produtividade: 1.2
    },
    icone: '🪵',
    descricao: 'Manejamento florestal e corte de madeira para construção civil, celulose e carpintarias.'
  },
  {
    id: 'minas_de_carvao',
    nome: 'Minas de Carvão',
    categoria: 'primario_extrativo',
    produtoFinal: 'Carvão',
    insumos: ['Ferramentas', 'Explosivos'],
    tempoConstrucao: 2,
    custoInicial: 500_000_000,
    custoInicialBi: 0.5,
    custoInicialFormatado: 'R$ 500 Mi',
    consumoFinal: false,
    multiplicadores: {
      pib: 1.3,
      empregos: 1.35,
      arrecadacao: 1.25,
      produtividade: 1.2
    },
    icone: '⛏️',
    descricao: 'Jazidas carboníferas minerais para abastecimento de fornos siderúrgicos e termoelétricas.'
  },
  {
    id: 'minas_de_ferro',
    nome: 'Minas de Ferro',
    categoria: 'primario_extrativo',
    produtoFinal: 'Ferro',
    insumos: ['Ferramentas', 'Explosivos'],
    tempoConstrucao: 4,
    custoInicial: 1_500_000_000,
    custoInicialBi: 1.5,
    custoInicialFormatado: 'R$ 1,5 Bi',
    consumoFinal: false,
    multiplicadores: {
      pib: 1.5,
      empregos: 1.4,
      arrecadacao: 1.45,
      produtividade: 1.35
    },
    icone: '⛰️',
    descricao: 'Mineração a céu aberto de minério de ferro de alto teor para a cadeia do aço.'
  },
  {
    id: 'campos_de_petroleo',
    nome: 'Campos de Petróleo',
    categoria: 'primario_extrativo',
    produtoFinal: 'Petróleo',
    insumos: ['Maquinário', 'Ferramentas'],
    tempoConstrucao: 2,
    custoInicial: 500_000_000,
    custoInicialBi: 0.5,
    custoInicialFormatado: 'R$ 500 Mi',
    consumoFinal: false,
    multiplicadores: {
      pib: 1.6,
      empregos: 1.2,
      arrecadacao: 1.6,
      produtividade: 1.4
    },
    icone: '🛢️',
    descricao: 'Poços e bacias de extração de óleo bruto onshore e offshore para suprir refinarias e petroquímica.'
  },

  // ==========================================================================
  // 3. INDÚSTRIA DE BASE / INTERMEDIÁRIOS (11 TIPOS)
  // ==========================================================================
  {
    id: 'centros_metalurgicos',
    nome: 'Centros Metalúrgicos',
    categoria: 'industria_base',
    produtoFinal: 'Aço',
    insumos: ['Ferro', 'Carvão'],
    tempoConstrucao: 6,
    custoInicial: 3_000_000_000,
    custoInicialBi: 3.0,
    custoInicialFormatado: 'R$ 3,0 Bi',
    consumoFinal: false,
    multiplicadores: {
      pib: 1.7,
      empregos: 1.5,
      arrecadacao: 1.55,
      produtividade: 1.45
    },
    icone: '🏭',
    descricao: 'Altos-fornos e usinas siderúrgicas de ligas metálicas e aço laminado para a indústria pesada.'
  },
  {
    id: 'fabrica_de_motores',
    nome: 'Fábrica de Motores',
    categoria: 'industria_base',
    produtoFinal: 'Maquinário',
    insumos: ['Aço', 'Ferramentas'],
    tempoConstrucao: 6,
    custoInicial: 3_000_000_000,
    custoInicialBi: 3.0,
    custoInicialFormatado: 'R$ 3,0 Bi',
    consumoFinal: false,
    multiplicadores: {
      pib: 1.75,
      empregos: 1.6,
      arrecadacao: 1.6,
      produtividade: 1.5
    },
    icone: '⚙️',
    descricao: 'Fabricação de bens de capital, motores a combustão, turbinas e prensas industriais.'
  },
  {
    id: 'refinamento_de_petroleo',
    nome: 'Refinamento de Petróleo',
    categoria: 'industria_base',
    produtoFinal: 'Combustível',
    insumos: ['Petróleo'],
    tempoConstrucao: 6,
    custoInicial: 3_000_000_000,
    custoInicialBi: 3.0,
    custoInicialFormatado: 'R$ 3,0 Bi',
    consumoFinal: false,
    multiplicadores: {
      pib: 1.8,
      empregos: 1.3,
      arrecadacao: 1.7,
      produtividade: 1.5
    },
    icone: '⛽',
    descricao: 'Destilação fracionada e craqueamento de petróleo para obtenção de diesel, gasolina e querosene.'
  },
  {
    id: 'refinarias_de_cana',
    nome: 'Refinarias de Cana',
    categoria: 'industria_base',
    produtoFinal: 'Álcool',
    insumos: ['Cana-de-Açúcar'],
    tempoConstrucao: 2,
    custoInicial: 500_000_000,
    custoInicialBi: 0.5,
    custoInicialFormatado: 'R$ 500 Mi',
    consumoFinal: true,
    perfilConsumo: { classeE: 0.25, classeD: 0.35, classeC: 0.25, classeB: 0.10, classeA: 0.05 },
    multiplicadores: {
      pib: 1.3,
      empregos: 1.25,
      arrecadacao: 1.3,
      produtividade: 1.3
    },
    icone: '🧪',
    descricao: 'Destilarias sucroalcooleiras dedicadas ao etanol hidratado e anidro veicular e industrial.'
  },
  {
    id: 'engenhos',
    nome: 'Engenhos',
    categoria: 'industria_base',
    produtoFinal: 'Açúcar',
    insumos: ['Cana-de-Açúcar'],
    tempoConstrucao: 2,
    custoInicial: 500_000_000,
    custoInicialBi: 0.5,
    custoInicialFormatado: 'R$ 500 Mi',
    consumoFinal: false,
    multiplicadores: {
      pib: 1.25,
      empregos: 1.3,
      arrecadacao: 1.2,
      produtividade: 1.25
    },
    icone: '🍯',
    descricao: 'Moagem e cristalização de sacarose para produção de açúcar refinado e insumo alimentício.'
  },
  {
    id: 'fabricas_de_quimicos',
    nome: 'Fábricas de Químicos',
    categoria: 'industria_base',
    produtoFinal: 'Químicos',
    insumos: ['Petróleo', 'Carvão'],
    tempoConstrucao: 4,
    custoInicial: 1_500_000_000,
    custoInicialBi: 1.5,
    custoInicialFormatado: 'R$ 1,5 Bi',
    consumoFinal: false,
    multiplicadores: {
      pib: 1.5,
      empregos: 1.3,
      arrecadacao: 1.45,
      produtividade: 1.4
    },
    icone: '⚗️',
    descricao: 'Polos petroquímicos e síntese de polímeros, solventes, soda e ácidos industriais.'
  },
  {
    id: 'fabricas_de_fertilizantes',
    nome: 'Fábricas de Fertilizantes',
    categoria: 'industria_base',
    produtoFinal: 'Fertilizantes',
    insumos: ['Químicos'],
    tempoConstrucao: 2,
    custoInicial: 500_000_000,
    custoInicialBi: 0.5,
    custoInicialFormatado: 'R$ 500 Mi',
    consumoFinal: false,
    multiplicadores: {
      pib: 1.4,
      empregos: 1.25,
      arrecadacao: 1.3,
      produtividade: 1.45
    },
    icone: '🧴',
    descricao: 'Formulação de compostos NPK (nitrogênio, fósforo e potássio) para produtividade agrícola.'
  },
  {
    id: 'fabricas_de_ferramentas',
    nome: 'Fábricas de Ferramentas',
    categoria: 'industria_base',
    produtoFinal: 'Ferramentas',
    insumos: ['Aço', 'Madeira'],
    tempoConstrucao: 2,
    custoInicial: 500_000_000,
    custoInicialBi: 0.5,
    custoInicialFormatado: 'R$ 500 Mi',
    consumoFinal: false,
    multiplicadores: {
      pib: 1.35,
      empregos: 1.35,
      arrecadacao: 1.25,
      produtividade: 1.35
    },
    icone: '🔧',
    descricao: 'Produção de instrumental manual, matrizes, brocas e ferragens para oficinas e obras.'
  },
  {
    id: 'fabricas_de_celulose',
    nome: 'Fábricas de Celulose',
    categoria: 'industria_base',
    produtoFinal: 'Papel',
    insumos: ['Madeira', 'Químicos'],
    tempoConstrucao: 4,
    custoInicial: 1_500_000_000,
    custoInicialBi: 1.5,
    custoInicialFormatado: 'R$ 1,5 Bi',
    consumoFinal: false,
    multiplicadores: {
      pib: 1.45,
      empregos: 1.3,
      arrecadacao: 1.35,
      produtividade: 1.4
    },
    icone: '📜',
    descricao: 'Digestão química de fibras de eucalipto para celulose solúvel, papel imprensa e embalagens.'
  },
  {
    id: 'courarias',
    nome: 'Courarias',
    categoria: 'industria_base',
    produtoFinal: 'Couro',
    insumos: ['Gado', 'Químicos'],
    tempoConstrucao: 2,
    custoInicial: 500_000_000,
    custoInicialBi: 0.5,
    custoInicialFormatado: 'R$ 500 Mi',
    consumoFinal: false,
    multiplicadores: {
      pib: 1.25,
      empregos: 1.3,
      arrecadacao: 1.2,
      produtividade: 1.25
    },
    icone: '👞',
    descricao: 'Curtumes de beneficiamento de peles de gado com tanantes químicos para vestuário e estofamento.'
  },
  {
    id: 'carpintarias',
    nome: 'Carpintarias',
    categoria: 'industria_base',
    produtoFinal: 'Mobília',
    insumos: ['Madeira', 'Ferramentas'],
    tempoConstrucao: 4,
    custoInicial: 1_500_000_000,
    custoInicialBi: 1.5,
    custoInicialFormatado: 'R$ 1,5 Bi',
    consumoFinal: true,
    perfilConsumo: { classeE: 0.10, classeD: 0.30, classeC: 0.40, classeB: 0.15, classeA: 0.05 },
    multiplicadores: {
      pib: 1.35,
      empregos: 1.45,
      arrecadacao: 1.25,
      produtividade: 1.3
    },
    icone: '🪑',
    descricao: 'Marcenarias e indústria moveleira de mobília residencial, escolar e corporativa.'
  },

  // ==========================================================================
  // 4. INDÚSTRIA DE TRANSFORMAÇÃO E BENS FINAIS (10 TIPOS)
  // ==========================================================================
  {
    id: 'fabricas_alimenticias',
    nome: 'Fábricas Alimentícias',
    categoria: 'transformacao_bens_finais',
    produtoFinal: 'Alimentos processados',
    insumos: ['Grãos', 'Açúcar'],
    tempoConstrucao: 6,
    custoInicial: 3_000_000_000,
    custoInicialBi: 3.0,
    custoInicialFormatado: 'R$ 3,0 Bi',
    consumoFinal: true,
    perfilConsumo: { classeE: 0.35, classeD: 0.35, classeC: 0.20, classeB: 0.07, classeA: 0.03 },
    multiplicadores: {
      pib: 1.6,
      empregos: 1.7,
      arrecadacao: 1.5,
      produtividade: 1.45
    },
    icone: '🥫',
    descricao: 'Panificação, massas, biscoitos, óleos comestíveis e produtos processados de mercearia.'
  },
  {
    id: 'acougue',
    nome: 'Açougue',
    categoria: 'transformacao_bens_finais',
    produtoFinal: 'Carne',
    insumos: ['Gado'],
    tempoConstrucao: 4,
    custoInicial: 1_500_000_000,
    custoInicialBi: 1.5,
    custoInicialFormatado: 'R$ 1,5 Bi',
    consumoFinal: false,
    multiplicadores: {
      pib: 1.45,
      empregos: 1.5,
      arrecadacao: 1.35,
      produtividade: 1.35
    },
    icone: '🥩',
    descricao: 'Frigoríficos industriais e rede de desossa, embutidos e distribuição de carnes para o abastecimento.'
  },
  {
    id: 'confeccoes',
    nome: 'Confecções',
    categoria: 'transformacao_bens_finais',
    produtoFinal: 'Roupas',
    insumos: ['Algodão'],
    tempoConstrucao: 6,
    custoInicial: 3_000_000_000,
    custoInicialBi: 3.0,
    custoInicialFormatado: 'R$ 3,0 Bi',
    consumoFinal: true,
    perfilConsumo: { classeE: 0.30, classeD: 0.35, classeC: 0.20, classeB: 0.10, classeA: 0.05 },
    multiplicadores: {
      pib: 1.55,
      empregos: 1.85,
      arrecadacao: 1.45,
      produtividade: 1.4
    },
    icone: '👕',
    descricao: 'Polo têxtil e corte/costura de vestuário popular, uniformes e tecidos acabados.'
  },
  {
    id: 'confeccoes_de_luxo',
    nome: 'Confecções de Luxo',
    categoria: 'transformacao_bens_finais',
    produtoFinal: 'Roupas de Luxo',
    insumos: ['Couro', 'Roupas'],
    tempoConstrucao: 6,
    custoInicial: 3_000_000_000,
    custoInicialBi: 3.0,
    custoInicialFormatado: 'R$ 3,0 Bi',
    consumoFinal: true,
    perfilConsumo: { classeE: 0.00, classeD: 0.02, classeC: 0.08, classeB: 0.30, classeA: 0.60 },
    multiplicadores: {
      pib: 1.65,
      empregos: 1.4,
      arrecadacao: 1.7,
      produtividade: 1.5
    },
    icone: '💎',
    descricao: 'Alta costura, calçados nobres de couro e alfaiataria de alto valor agregado para classes A e B.'
  },
  {
    id: 'fabricas_automotivas',
    nome: 'Fábricas Automotivas',
    categoria: 'transformacao_bens_finais',
    produtoFinal: 'Veículos',
    insumos: ['Aço', 'Maquinário', 'Combustível'],
    tempoConstrucao: 4,
    custoInicial: 1_500_000_000,
    custoInicialBi: 1.5,
    custoInicialFormatado: 'R$ 1,5 Bi',
    consumoFinal: true,
    perfilConsumo: { classeE: 0.02, classeD: 0.13, classeC: 0.50, classeB: 0.25, classeA: 0.10 },
    multiplicadores: {
      pib: 1.85,
      empregos: 1.65,
      arrecadacao: 1.75,
      produtividade: 1.55
    },
    icone: '🚗',
    descricao: 'Linhas robotizadas de montagem de automóveis de passeio, ônibus e caminhões comerciais.'
  },
  {
    id: 'fabricas_de_ti',
    nome: 'Fábricas de T.I',
    categoria: 'transformacao_bens_finais',
    produtoFinal: 'Eletrônicos',
    insumos: ['Maquinário', 'Químicos'],
    tempoConstrucao: 4,
    custoInicial: 1_500_000_000,
    custoInicialBi: 1.5,
    custoInicialFormatado: 'R$ 1,5 Bi',
    consumoFinal: true,
    perfilConsumo: { classeE: 0.05, classeD: 0.20, classeC: 0.45, classeB: 0.20, classeA: 0.10 },
    multiplicadores: {
      pib: 1.9,
      empregos: 1.5,
      arrecadacao: 1.8,
      produtividade: 1.65
    },
    icone: '💻',
    descricao: 'Montagem de semicondutores, placas de circuito, smartphones e computadores portáteis.'
  },
  {
    id: 'drogarias',
    nome: 'Drogarias',
    categoria: 'transformacao_bens_finais',
    produtoFinal: 'Medicamentos',
    insumos: ['Químicos', 'Drogas'],
    tempoConstrucao: 6,
    custoInicial: 3_000_000_000,
    custoInicialBi: 3.0,
    custoInicialFormatado: 'R$ 3,0 Bi',
    consumoFinal: false,
    multiplicadores: {
      pib: 1.7,
      empregos: 1.5,
      arrecadacao: 1.6,
      produtividade: 1.5
    },
    icone: '💊',
    descricao: 'Indústria farmacêutica de genéricos, antibióticos e insumos médicos para a rede de saúde.'
  },
  {
    id: 'alambiques',
    nome: 'Alambiques',
    categoria: 'transformacao_bens_finais',
    produtoFinal: 'Bebidas',
    insumos: ['Álcool', 'Açúcar'],
    tempoConstrucao: 2,
    custoInicial: 500_000_000,
    custoInicialBi: 0.5,
    custoInicialFormatado: 'R$ 500 Mi',
    consumoFinal: true,
    perfilConsumo: { classeE: 0.15, classeD: 0.30, classeC: 0.35, classeB: 0.15, classeA: 0.05 },
    multiplicadores: {
      pib: 1.35,
      empregos: 1.3,
      arrecadacao: 1.5,
      produtividade: 1.3
    },
    icone: '🍾',
    descricao: 'Produção e engarrafamento de cachaças, cervejas, destilados e refrigerantes industriais.'
  },
  {
    id: 'fabrica_de_explosivos',
    nome: 'Fábrica de Explosivos',
    categoria: 'transformacao_bens_finais',
    produtoFinal: 'Explosivos',
    insumos: ['Químicos'],
    tempoConstrucao: 2,
    custoInicial: 500_000_000,
    custoInicialBi: 0.5,
    custoInicialFormatado: 'R$ 500 Mi',
    consumoFinal: false,
    multiplicadores: {
      pib: 1.4,
      empregos: 1.2,
      arrecadacao: 1.35,
      produtividade: 1.35
    },
    icone: '🧨',
    descricao: 'Compostos de detonação controlada para frentes de lavra mineral e obras de infraestrutura viária.'
  },
  {
    id: 'laboratorios',
    nome: 'Laboratórios',
    categoria: 'transformacao_bens_finais',
    produtoFinal: 'Drogas',
    insumos: ['Químicos'],
    tempoConstrucao: 2,
    custoInicial: 500_000_000,
    custoInicialBi: 0.5,
    custoInicialFormatado: 'R$ 500 Mi',
    consumoFinal: true,
    perfilConsumo: { classeE: 0.25, classeD: 0.30, classeC: 0.25, classeB: 0.12, classeA: 0.08 },
    multiplicadores: {
      pib: 1.5,
      empregos: 1.3,
      arrecadacao: 1.45,
      produtividade: 1.55
    },
    icone: '🔬',
    descricao: 'Síntese de insumos farmacêuticos ativos (IFAs), compostos manipulados e formulações de química fina.'
  },

  // ==========================================================================
  // 5. INFRAESTRUTURA E FINANÇAS (5 TIPOS)
  // ==========================================================================
  {
    id: 'usinas_de_energia',
    nome: 'Usinas de Energia',
    categoria: 'infraestrutura_financas',
    produtoFinal: 'Energia',
    insumos: ['Combustível', 'Carvão'],
    tempoConstrucao: 2,
    custoInicial: 500_000_000,
    custoInicialBi: 0.5,
    custoInicialFormatado: 'R$ 500 Mi',
    consumoFinal: false,
    multiplicadores: {
      pib: 1.8,
      empregos: 1.3,
      arrecadacao: 1.55,
      produtividade: 1.6
    },
    icone: '⚡',
    descricao: 'Centrais geradoras de eletricidade e redes de transmissão integradas ao Sistema Interligado Nacional.'
  },
  {
    id: 'estradas',
    nome: 'Estradas',
    categoria: 'infraestrutura_financas',
    produtoFinal: 'Transporte',
    insumos: ['Aço', 'Combustível'],
    tempoConstrucao: 4,
    custoInicial: 1_500_000_000,
    custoInicialBi: 1.5,
    custoInicialFormatado: 'R$ 1,5 Bi',
    consumoFinal: true,
    perfilConsumo: { classeE: 0.30, classeD: 0.35, classeC: 0.20, classeB: 0.10, classeA: 0.05 },
    multiplicadores: {
      pib: 1.7,
      empregos: 1.6,
      arrecadacao: 1.4,
      produtividade: 1.55
    },
    icone: '🛣️',
    descricao: 'Pavimentação de rodovias e anéis logísticos para escoamento do transporte rodoviário de cargas.'
  },
  {
    id: 'teatros_cinemas',
    nome: 'Teatros/Cinemas',
    categoria: 'infraestrutura_financas',
    produtoFinal: 'Lazer',
    insumos: ['Energia', 'Bebidas'],
    tempoConstrucao: 4,
    custoInicial: 1_500_000_000,
    custoInicialBi: 1.5,
    custoInicialFormatado: 'R$ 1,5 Bi',
    consumoFinal: true,
    perfilConsumo: { classeE: 0.05, classeD: 0.20, classeC: 0.45, classeB: 0.20, classeA: 0.10 },
    multiplicadores: {
      pib: 1.4,
      empregos: 1.45,
      arrecadacao: 1.4,
      produtividade: 1.25
    },
    icone: '🎭',
    descricao: 'Equipamentos culturais e espaços recreativos urbanos fomentando turismo e entretenimento.'
  },
  {
    id: 'bancos',
    nome: 'Bancos',
    categoria: 'infraestrutura_financas',
    produtoFinal: 'Transações',
    insumos: ['Papel', 'Eletrônicos'],
    tempoConstrucao: 2,
    custoInicial: 500_000_000,
    custoInicialBi: 0.5,
    custoInicialFormatado: 'R$ 500 Mi',
    consumoFinal: true,
    perfilConsumo: { classeE: 0.10, classeD: 0.20, classeC: 0.35, classeB: 0.20, classeA: 0.15 },
    multiplicadores: {
      pib: 1.75,
      empregos: 1.4,
      arrecadacao: 1.8,
      produtividade: 1.5
    },
    icone: '🏦',
    descricao: 'Agências bancárias, cooperativas de crédito e plataformas de liquidação financeira monetária.'
  },
  {
    id: 'casa_da_moeda',
    nome: 'Casa da Moeda',
    categoria: 'infraestrutura_financas',
    produtoFinal: 'Dinheiro',
    insumos: ['Papel', 'Aço'],
    tempoConstrucao: 2,
    custoInicial: 500_000_000,
    custoInicialBi: 0.5,
    custoInicialFormatado: 'R$ 500 Mi',
    consumoFinal: false,
    multiplicadores: {
      pib: 1.5,
      empregos: 1.2,
      arrecadacao: 1.9,
      produtividade: 1.3
    },
    icone: '🪙',
    descricao: 'Impressão soberana de papel-moeda, cunhagem de cédulas e títulos públicos da República.'
  }
];

/**
 * Mapeamento indexado em O(1) por id da construção.
 */
export const INDUSTRY_CATALOG_MAP: Record<string, IndustryBuilding> = INDUSTRY_CATALOG.reduce((acc, item) => {
  acc[item.id] = item;
  return acc;
}, {} as Record<string, IndustryBuilding>);

/**
 * Retorna uma construção pelo seu ID.
 */
export function getIndustryBuildingById(id: string): IndustryBuilding | undefined {
  return INDUSTRY_CATALOG_MAP[id];
}

/**
 * Retorna as construções de uma determinada categoria.
 */
export function getIndustryBuildingsByCategory(categoria: IndustryCategory): IndustryBuilding[] {
  return INDUSTRY_CATALOG.filter(b => b.categoria === categoria);
}

/**
 * Calcula o custo proporcional de construção com base no tempo de conclusão (em meses).
 */
export function calculateBuildingCost(tempoConstrucao: number): { custo: number; custoBi: number; formatado: string } {
  return INDUSTRY_CONSTRUCTION_COSTS[tempoConstrucao] || {
    custo: tempoConstrucao * 250_000_000,
    custoBi: (tempoConstrucao * 250_000_000) / 1_000_000_000,
    formatado: `R$ ${((tempoConstrucao * 250_000_000) / 1_000_000_000).toFixed(1)} Bi`
  };
}

export const industryCatalog = INDUSTRY_CATALOG;
export default INDUSTRY_CATALOG;
