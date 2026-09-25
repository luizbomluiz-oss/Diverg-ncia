import { IndustryBuilding, IndustryCategory } from '../types';
export type { IndustryBuilding, IndustryCategory };

/**
 * Nível máximo permitido para qualquer fábrica / instalação
 */
export const MAX_FACTORY_LEVEL = 20;

/**
 * Quantidade mensal de itens produzidos por nível (dobra a cada nível: x2 por nível, máx 20).
 * Nível 1 = 2 unidades/mês
 * Nível 2 = 4 unidades/mês
 * Nível 3 = 8 unidades/mês
 * Nível N = 2 * 2^(N - 1)
 */
export function calculateFactoryProductionByLevel(nivel: number = 1): number {
  const lvl = Math.max(1, Math.min(MAX_FACTORY_LEVEL, Math.round(nivel)));
  return Math.round(2 * Math.pow(2, lvl - 1));
}

/**
 * Consumo de insumos por nível (+50% por nível acima do Nível 1).
 * Nível 1 = 1.0x (100% dos insumos base)
 * Nível 2 = 1.5x (+50%)
 * Nível 3 = 2.0x (+100%)
 * Nível N = 1 + 0.5 * (N - 1)
 */
export function calculateFactoryInputConsumptionMultiplier(nivel: number = 1): number {
  const lvl = Math.max(1, Math.min(MAX_FACTORY_LEVEL, Math.round(nivel)));
  return Number((1 + 0.5 * (lvl - 1)).toFixed(2));
}

/**
 * Custo de construção e upgrade por nível (dobra a cada nível: x2 por nível).
 * Nível 1 = custoBase
 * Nível N = custoBase * 2^(N - 1)
 */
export function calculateFactoryCostByLevel(custoBaseBi: number, nivel: number = 1): number {
  const lvl = Math.max(1, Math.min(MAX_FACTORY_LEVEL, Math.round(nivel)));
  return Number((custoBaseBi * Math.pow(2, lvl - 1)).toFixed(2));
}

/**
 * Mão de obra e empregos gerados por nível de fábrica.
 */
export function calculateFactoryJobsByLevel(building?: IndustryBuilding | null, nivel: number = 1): {
  empregosDiretosMil: number;
  empregosIndiretosMil: number;
  totalEmpregosMil: number;
  totalEmpregosFormatado: string;
} {
  const lvl = Math.max(1, Math.min(MAX_FACTORY_LEVEL, Math.round(nivel)));
  const mult = building?.multiplicadores?.empregos || 1.25;
  const diretos = Math.round(mult * 280 * (1 + 0.65 * (lvl - 1)));
  const indiretos = Math.round(diretos * 1.75);
  const total = diretos + indiretos;

  return {
    empregosDiretosMil: diretos,
    empregosIndiretosMil: indiretos,
    totalEmpregosMil: total,
    totalEmpregosFormatado: total >= 1000 ? `${(total / 1000).toFixed(1)}M vagas` : `${total} mil vagas`
  };
}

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
 * Catálogo Oficial dos 37 tipos de construções industriais extraído diretamente da planilha de cadeias produtivas.
 */
export const INDUSTRY_CATALOG: IndustryBuilding[] = [
  // 1. SERVIÇOS PÚBLICOS / SOCIAIS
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
    multiplicadores: { pib: 1.4, empregos: 1.8, arrecadacao: 1.1, produtividade: 1.6 },
    icone: '🏫',
    descricao: 'Escolas e centros de ensino. Produz Educação exigindo Papel e Mobília.'
  },
  {
    id: 'hospitais',
    nome: 'Hospitais',
    categoria: 'servicos_sociais',
    produtoFinal: 'Saude',
    insumos: ['Medicamentos'],
    tempoConstrucao: 6,
    custoInicial: 3_000_000_000,
    custoInicialBi: 3.0,
    custoInicialFormatado: 'R$ 3,0 Bi',
    consumoFinal: true,
    perfilConsumo: { classeE: 0.30, classeD: 0.30, classeC: 0.25, classeB: 0.10, classeA: 0.05 },
    multiplicadores: { pib: 1.5, empregos: 1.7, arrecadacao: 1.1, produtividade: 1.5 },
    icone: '🏥',
    descricao: 'Complexos hospitalares e UTI. Produz Saude exigindo Medicamentos.'
  },
  {
    id: 'centro_da_cidade',
    nome: 'Centro da Cidade',
    categoria: 'servicos_sociais',
    produtoFinal: 'Mercado',
    insumos: ['Mobília', 'Transporte'],
    tempoConstrucao: 2,
    custoInicial: 500_000_000,
    custoInicialBi: 0.5,
    custoInicialFormatado: 'R$ 500 Mi',
    consumoFinal: true,
    perfilConsumo: { classeE: 0.20, classeD: 0.30, classeC: 0.30, classeB: 0.12, classeA: 0.08 },
    multiplicadores: { pib: 1.2, empregos: 1.4, arrecadacao: 1.3, produtividade: 1.2 },
    icone: '🏙️',
    descricao: 'Centro comercial e de convivência urbana. Produz Mercado exigindo Mobília e Transporte.'
  },

  // 2. SETOR PRIMÁRIO / EXTRATIVO
  {
    id: 'fazendas_de_graos',
    nome: 'Fazendas de grãos',
    categoria: 'primario_extrativo',
    produtoFinal: 'Grãos',
    insumos: ['Fertilizantes', 'Ferramentas', 'Transporte'],
    tempoConstrucao: 2,
    custoInicial: 500_000_000,
    custoInicialBi: 0.5,
    custoInicialFormatado: 'R$ 500 Mi',
    consumoFinal: false,
    multiplicadores: { pib: 1.3, empregos: 1.2, arrecadacao: 1.2, produtividade: 1.4 },
    icone: '🌾',
    descricao: 'Lavouras de cereais e grãos. Produz Grãos exigindo Fertilizantes, Ferramentas e Transporte.'
  },
  {
    id: 'fazendas_pecuarias',
    nome: 'Fazendas Pecuarias',
    categoria: 'primario_extrativo',
    produtoFinal: 'Gado',
    insumos: ['Grãos', 'Ferramentas'],
    tempoConstrucao: 4,
    custoInicial: 1_500_000_000,
    custoInicialBi: 1.5,
    custoInicialFormatado: 'R$ 1,5 Bi',
    consumoFinal: false,
    multiplicadores: { pib: 1.35, empregos: 1.3, arrecadacao: 1.25, produtividade: 1.3 },
    icone: '🐄',
    descricao: 'Criação de rebanhos bovinos. Produz Gado exigindo Grãos e Ferramentas.'
  },
  {
    id: 'campos_de_algodao',
    nome: 'Campos de Algodão',
    categoria: 'primario_extrativo',
    produtoFinal: 'Algodão',
    insumos: ['Fertilizantes', 'Ferramentas', 'Transporte'],
    tempoConstrucao: 2,
    custoInicial: 500_000_000,
    custoInicialBi: 0.5,
    custoInicialFormatado: 'R$ 500 Mi',
    consumoFinal: false,
    multiplicadores: { pib: 1.2, empregos: 1.2, arrecadacao: 1.15, produtividade: 1.25 },
    icone: '🌱',
    descricao: 'Cultivo de fibra têxtil. Produz Algodão exigindo Fertilizantes, Ferramentas e Transporte.'
  },
  {
    id: 'campos_de_cana',
    nome: 'Campos de Cana',
    categoria: 'primario_extrativo',
    produtoFinal: 'Cana',
    insumos: ['Fertilizantes', 'Ferramentas', 'Transporte'],
    tempoConstrucao: 2,
    custoInicial: 500_000_000,
    custoInicialBi: 0.5,
    custoInicialFormatado: 'R$ 500 Mi',
    consumoFinal: false,
    multiplicadores: { pib: 1.25, empregos: 1.3, arrecadacao: 1.2, produtividade: 1.3 },
    icone: '🎋',
    descricao: 'Lavouras canavieiras. Produz Cana exigindo Fertilizantes, Ferramentas e Transporte.'
  },
  {
    id: 'campos_madeireiros',
    nome: 'Campos Madereiros',
    categoria: 'primario_extrativo',
    produtoFinal: 'Madeira',
    insumos: ['Ferramentas', 'Veículos', 'Transporte'],
    tempoConstrucao: 2,
    custoInicial: 500_000_000,
    custoInicialBi: 0.5,
    custoInicialFormatado: 'R$ 500 Mi',
    consumoFinal: false,
    multiplicadores: { pib: 1.15, empregos: 1.25, arrecadacao: 1.1, produtividade: 1.2 },
    icone: '🪵',
    descricao: 'Manejamento florestal. Produz Madeira exigindo Ferramentas, Veículos e Transporte.'
  },
  {
    id: 'minas_de_carvao',
    nome: 'Minas de Carvão',
    categoria: 'primario_extrativo',
    produtoFinal: 'Carvão',
    insumos: ['Ferramentas', 'Transporte', 'Explosivos'],
    tempoConstrucao: 2,
    custoInicial: 500_000_000,
    custoInicialBi: 0.5,
    custoInicialFormatado: 'R$ 500 Mi',
    consumoFinal: false,
    multiplicadores: { pib: 1.3, empregos: 1.35, arrecadacao: 1.25, produtividade: 1.2 },
    icone: '⛏️',
    descricao: 'Jazidas carboníferas. Produz Carvão exigindo Ferramentas, Transporte e Explosivos.'
  },
  {
    id: 'minas_de_ferro',
    nome: 'Minas de Ferro',
    categoria: 'primario_extrativo',
    produtoFinal: 'Ferro',
    insumos: ['Maquinario', 'Explosivos', 'Transporte'],
    tempoConstrucao: 4,
    custoInicial: 1_500_000_000,
    custoInicialBi: 1.5,
    custoInicialFormatado: 'R$ 1,5 Bi',
    consumoFinal: false,
    multiplicadores: { pib: 1.5, empregos: 1.4, arrecadacao: 1.45, produtividade: 1.35 },
    icone: '⛰️',
    descricao: 'Mineração siderúrgica. Produz Ferro exigindo Maquinario, Explosivos e Transporte.'
  },
  {
    id: 'campos_de_petroleo',
    nome: 'Campos de Petroleo',
    categoria: 'primario_extrativo',
    produtoFinal: 'Petroleo',
    insumos: ['Maquinario', 'Transporte', 'Explosivos'],
    tempoConstrucao: 2,
    custoInicial: 500_000_000,
    custoInicialBi: 0.5,
    custoInicialFormatado: 'R$ 500 Mi',
    consumoFinal: false,
    multiplicadores: { pib: 1.6, empregos: 1.2, arrecadacao: 1.6, produtividade: 1.4 },
    icone: '🛢️',
    descricao: 'Extração de óleo bruto. Produz Petroleo exigindo Maquinario, Transporte e Explosivos.'
  },

  // 3. INDÚSTRIA DE BASE / INTERMEDIÁRIOS
  {
    id: 'centros_metalurgicos',
    nome: 'Centros Metalurgicos',
    categoria: 'industria_base',
    produtoFinal: 'Aço',
    insumos: ['Ferro', 'Carvão', 'Maquinario', 'Energia', 'Transporte'],
    tempoConstrucao: 6,
    custoInicial: 3_000_000_000,
    custoInicialBi: 3.0,
    custoInicialFormatado: 'R$ 3,0 Bi',
    consumoFinal: false,
    multiplicadores: { pib: 1.7, empregos: 1.5, arrecadacao: 1.55, produtividade: 1.45 },
    icone: '🏭',
    descricao: 'Siderurgia e laminados. Produz Aço exigindo Ferro, Carvão, Maquinario, Energia e Transporte.'
  },
  {
    id: 'fabrica_de_motores',
    nome: 'Fabrica de Motores',
    categoria: 'industria_base',
    produtoFinal: 'Maquinario',
    insumos: ['Aço', 'Petroleo', 'Energia', 'Transporte'],
    tempoConstrucao: 6,
    custoInicial: 3_000_000_000,
    custoInicialBi: 3.0,
    custoInicialFormatado: 'R$ 3,0 Bi',
    consumoFinal: false,
    multiplicadores: { pib: 1.75, empregos: 1.6, arrecadacao: 1.6, produtividade: 1.5 },
    icone: '⚙️',
    descricao: 'Usinagem de bens de capital. Produz Maquinario exigindo Aço, Petroleo, Energia e Transporte.'
  },
  {
    id: 'refinamento_de_petroleo',
    nome: 'Refinamento de Petroleo',
    categoria: 'industria_base',
    produtoFinal: 'Combustivel',
    insumos: ['Petroleo', 'Quimicos', 'Maquinario', 'Transporte'],
    tempoConstrucao: 6,
    custoInicial: 3_000_000_000,
    custoInicialBi: 3.0,
    custoInicialFormatado: 'R$ 3,0 Bi',
    consumoFinal: false,
    multiplicadores: { pib: 1.8, empregos: 1.3, arrecadacao: 1.7, produtividade: 1.5 },
    icone: '⛽',
    descricao: 'Refino de hidrocarbonetos. Produz Combustivel exigindo Petroleo, Quimicos, Maquinario e Transporte.'
  },
  {
    id: 'refinarias_de_cana',
    nome: 'Refinarias de Cana',
    categoria: 'industria_base',
    produtoFinal: 'Alcool',
    insumos: ['Cana', 'Maquinario', 'Energia', 'Transporte'],
    tempoConstrucao: 2,
    custoInicial: 500_000_000,
    custoInicialBi: 0.5,
    custoInicialFormatado: 'R$ 500 Mi',
    consumoFinal: true,
    perfilConsumo: { classeE: 0.25, classeD: 0.35, classeC: 0.25, classeB: 0.10, classeA: 0.05 },
    multiplicadores: { pib: 1.3, empregos: 1.25, arrecadacao: 1.3, produtividade: 1.3 },
    icone: '🧪',
    descricao: 'Destilarias de combustível verde. Produz Alcool exigindo Cana, Maquinario, Energia e Transporte.'
  },
  {
    id: 'engenhos',
    nome: 'Engenhos',
    categoria: 'industria_base',
    produtoFinal: 'Açucar',
    insumos: ['Cana', 'Petroleo', 'Ferramentas', 'Transporte'],
    tempoConstrucao: 2,
    custoInicial: 500_000_000,
    custoInicialBi: 0.5,
    custoInicialFormatado: 'R$ 500 Mi',
    consumoFinal: false,
    multiplicadores: { pib: 1.25, empregos: 1.3, arrecadacao: 1.2, produtividade: 1.25 },
    icone: '🍯',
    descricao: 'Usina sucroalcooleira. Produz Açucar exigindo Cana, Petroleo, Ferramentas e Transporte.'
  },
  {
    id: 'fabricas_de_quimicos',
    nome: 'Fabricas de Quimicos',
    categoria: 'industria_base',
    produtoFinal: 'Quimicos',
    insumos: ['Petroleo', 'Açucar', 'Alcool', 'Energia', 'Transporte'],
    tempoConstrucao: 4,
    custoInicial: 1_500_000_000,
    custoInicialBi: 1.5,
    custoInicialFormatado: 'R$ 1,5 Bi',
    consumoFinal: false,
    multiplicadores: { pib: 1.5, empregos: 1.3, arrecadacao: 1.45, produtividade: 1.4 },
    icone: '⚗️',
    descricao: 'Petroquímica e solventes. Produz Quimicos exigindo Petroleo, Açucar, Alcool, Energia e Transporte.'
  },
  {
    id: 'fabricas_de_fertilizantes',
    nome: 'Fabricas de Fertilizantes',
    categoria: 'industria_base',
    produtoFinal: 'Fertilizantes',
    insumos: ['Petroleo', 'Quimicos', 'Energia', 'Transporte'],
    tempoConstrucao: 2,
    custoInicial: 500_000_000,
    custoInicialBi: 0.5,
    custoInicialFormatado: 'R$ 500 Mi',
    consumoFinal: false,
    multiplicadores: { pib: 1.4, empregos: 1.25, arrecadacao: 1.3, produtividade: 1.45 },
    icone: '🧴',
    descricao: 'Compostos NPK agrícolas. Produz Fertilizantes exigindo Petroleo, Quimicos, Energia e Transporte.'
  },
  {
    id: 'fabricas_de_ferramentas',
    nome: 'Fabricas de Ferramentas',
    categoria: 'industria_base',
    produtoFinal: 'Ferramentas',
    insumos: ['Aço', 'Petroleo', 'Maquinario', 'Energia', 'Transporte'],
    tempoConstrucao: 2,
    custoInicial: 500_000_000,
    custoInicialBi: 0.5,
    custoInicialFormatado: 'R$ 500 Mi',
    consumoFinal: false,
    multiplicadores: { pib: 1.35, empregos: 1.35, arrecadacao: 1.25, produtividade: 1.35 },
    icone: '🔧',
    descricao: 'Instrumental e ferragens. Produz Ferramentas exigindo Aço, Petroleo, Maquinario, Energia e Transporte.'
  },
  {
    id: 'fabricas_de_celulose',
    nome: 'Fabricas de Celulose',
    categoria: 'industria_base',
    produtoFinal: 'Papel',
    insumos: ['Madeira', 'Maquinario', 'Energia', 'Transporte'],
    tempoConstrucao: 4,
    custoInicial: 1_500_000_000,
    custoInicialBi: 1.5,
    custoInicialFormatado: 'R$ 1,5 Bi',
    consumoFinal: false,
    multiplicadores: { pib: 1.45, empregos: 1.3, arrecadacao: 1.35, produtividade: 1.4 },
    icone: '📜',
    descricao: 'Processamento de celulose. Produz Papel exigindo Madeira, Maquinario, Energia e Transporte.'
  },
  {
    id: 'courarias',
    nome: 'Courarias',
    categoria: 'industria_base',
    produtoFinal: 'Couro',
    insumos: ['Gado', 'Ferramentas', 'Transporte', 'Quimicos'],
    tempoConstrucao: 2,
    custoInicial: 500_000_000,
    custoInicialBi: 0.5,
    custoInicialFormatado: 'R$ 500 Mi',
    consumoFinal: false,
    multiplicadores: { pib: 1.25, empregos: 1.3, arrecadacao: 1.2, produtividade: 1.25 },
    icone: '👞',
    descricao: 'Curtume industrial. Produz Couro exigindo Gado, Ferramentas, Transporte e Quimicos.'
  },
  {
    id: 'carpintarias',
    nome: 'Carpintarias',
    categoria: 'industria_base',
    produtoFinal: 'Mobília',
    insumos: ['Madeira', 'Ferramentas', 'Transporte'],
    tempoConstrucao: 4,
    custoInicial: 1_500_000_000,
    custoInicialBi: 1.5,
    custoInicialFormatado: 'R$ 1,5 Bi',
    consumoFinal: true,
    perfilConsumo: { classeE: 0.10, classeD: 0.30, classeC: 0.40, classeB: 0.15, classeA: 0.05 },
    multiplicadores: { pib: 1.35, empregos: 1.45, arrecadacao: 1.25, produtividade: 1.3 },
    icone: '🪑',
    descricao: 'Indústria moveleira. Produz Mobília exigindo Madeira, Ferramentas e Transporte.'
  },

  // 4. INDÚSTRIA DE TRANSFORMAÇÃO E BENS FINAIS
  {
    id: 'fabricas_alimenticias',
    nome: 'Fábricas Alimenticias',
    categoria: 'transformacao_bens_finais',
    produtoFinal: 'Alimentos processados',
    insumos: ['Aço', 'Carne', 'Açucar', 'Grãos', 'Transporte', 'Energia'],
    tempoConstrucao: 6,
    custoInicial: 3_000_000_000,
    custoInicialBi: 3.0,
    custoInicialFormatado: 'R$ 3,0 Bi',
    consumoFinal: true,
    perfilConsumo: { classeE: 0.35, classeD: 0.35, classeC: 0.20, classeB: 0.07, classeA: 0.03 },
    multiplicadores: { pib: 1.6, empregos: 1.7, arrecadacao: 1.5, produtividade: 1.45 },
    icone: '🥫',
    descricao: 'Processamento de alimentos. Produz Alimentos processados exigindo Aço, Carne, Açucar, Grãos, Transporte e Energia.'
  },
  {
    id: 'acougue',
    nome: 'Açougue',
    categoria: 'transformacao_bens_finais',
    produtoFinal: 'Carne',
    insumos: ['Gado', 'Ferramentas', 'Transporte'],
    tempoConstrucao: 4,
    custoInicial: 1_500_000_000,
    custoInicialBi: 1.5,
    custoInicialFormatado: 'R$ 1,5 Bi',
    consumoFinal: false,
    multiplicadores: { pib: 1.45, empregos: 1.5, arrecadacao: 1.35, produtividade: 1.35 },
    icone: '🥩',
    descricao: 'Frigoríficos e abate. Produz Carne exigindo Gado, Ferramentas e Transporte.'
  },
  {
    id: 'confeccoes',
    nome: 'Confecções',
    categoria: 'transformacao_bens_finais',
    produtoFinal: 'Roupas',
    insumos: ['Mobília', 'Algodão', 'Energia', 'Transporte'],
    tempoConstrucao: 6,
    custoInicial: 3_000_000_000,
    custoInicialBi: 3.0,
    custoInicialFormatado: 'R$ 3,0 Bi',
    consumoFinal: true,
    perfilConsumo: { classeE: 0.30, classeD: 0.35, classeC: 0.20, classeB: 0.10, classeA: 0.05 },
    multiplicadores: { pib: 1.55, empregos: 1.85, arrecadacao: 1.45, produtividade: 1.4 },
    icone: '👕',
    descricao: 'Polo têxtil e vestuário. Produz Roupas exigindo Mobília, Algodão, Energia e Transporte.'
  },
  {
    id: 'confeccoes_de_luxo',
    nome: 'Confecções (Roupas de Luxo)',
    categoria: 'transformacao_bens_finais',
    produtoFinal: 'Roupas de Luxo',
    insumos: ['Mobília', 'Couro', 'Algodão', 'Energia', 'Transporte'],
    tempoConstrucao: 6,
    custoInicial: 3_000_000_000,
    custoInicialBi: 3.0,
    custoInicialFormatado: 'R$ 3,0 Bi',
    consumoFinal: true,
    perfilConsumo: { classeE: 0.00, classeD: 0.02, classeC: 0.08, classeB: 0.30, classeA: 0.60 },
    multiplicadores: { pib: 1.65, empregos: 1.4, arrecadacao: 1.7, produtividade: 1.5 },
    icone: '💎',
    descricao: 'Alta costura e bolsas de couro. Produz Roupas de Luxo exigindo Mobília, Couro, Algodão, Energia e Transporte.'
  },
  {
    id: 'fabricas_automotivas',
    nome: 'Fabricas Automotivas',
    categoria: 'transformacao_bens_finais',
    produtoFinal: 'Veículos',
    insumos: ['Maquinario', 'Ferramentas', 'Energia', 'Aço', 'Transporte', 'Combustivel'],
    tempoConstrucao: 4,
    custoInicial: 1_500_000_000,
    custoInicialBi: 1.5,
    custoInicialFormatado: 'R$ 1,5 Bi',
    consumoFinal: true,
    perfilConsumo: { classeE: 0.02, classeD: 0.13, classeC: 0.50, classeB: 0.25, classeA: 0.10 },
    multiplicadores: { pib: 1.85, empregos: 1.65, arrecadacao: 1.75, produtividade: 1.55 },
    icone: '🚗',
    descricao: 'Montadoras de veículos. Produz Veículos exigindo Maquinario, Ferramentas, Energia, Aço, Transporte e Combustivel.'
  },
  {
    id: 'fabricas_de_ti',
    nome: 'Fabricas de T.I',
    categoria: 'transformacao_bens_finais',
    produtoFinal: 'Eletronicos',
    insumos: ['Maquinario', 'Energia', 'Petroleo', 'Transporte'],
    tempoConstrucao: 4,
    custoInicial: 1_500_000_000,
    custoInicialBi: 1.5,
    custoInicialFormatado: 'R$ 1,5 Bi',
    consumoFinal: true,
    perfilConsumo: { classeE: 0.05, classeD: 0.20, classeC: 0.45, classeB: 0.20, classeA: 0.10 },
    multiplicadores: { pib: 1.9, empregos: 1.5, arrecadacao: 1.8, produtividade: 1.65 },
    icone: '💻',
    descricao: 'Eletroeletrônicos e microchips. Produz Eletronicos exigindo Maquinario, Energia, Petroleo e Transporte.'
  },
  {
    id: 'drogarias',
    nome: 'Drogarias',
    categoria: 'transformacao_bens_finais',
    produtoFinal: 'Medicamentos',
    insumos: ['Petroleo', 'Maquinario', 'Drogas', 'Transporte', 'Quimicos'],
    tempoConstrucao: 6,
    custoInicial: 3_000_000_000,
    custoInicialBi: 3.0,
    custoInicialFormatado: 'R$ 3,0 Bi',
    consumoFinal: false,
    multiplicadores: { pib: 1.7, empregos: 1.5, arrecadacao: 1.6, produtividade: 1.5 },
    icone: '💊',
    descricao: 'Indústria farmacêutica. Produz Medicamentos exigindo Petroleo, Maquinario, Drogas, Transporte e Quimicos.'
  },
  {
    id: 'alambiques',
    nome: 'Alambiques',
    categoria: 'transformacao_bens_finais',
    produtoFinal: 'Bebidas',
    insumos: ['Alcool', 'Transporte'],
    tempoConstrucao: 2,
    custoInicial: 500_000_000,
    custoInicialBi: 0.5,
    custoInicialFormatado: 'R$ 500 Mi',
    consumoFinal: true,
    perfilConsumo: { classeE: 0.15, classeD: 0.30, classeC: 0.35, classeB: 0.15, classeA: 0.05 },
    multiplicadores: { pib: 1.35, empregos: 1.3, arrecadacao: 1.5, produtividade: 1.3 },
    icone: '🍾',
    descricao: 'Engarrafamento de bebidas. Produz Bebidas exigindo Alcool e Transporte.'
  },
  {
    id: 'fabrica_de_explosivos',
    nome: 'Fabrica de Explosivos',
    categoria: 'transformacao_bens_finais',
    produtoFinal: 'Explosivos',
    insumos: ['Carvão', 'Quimicos', 'Açucar', 'Transporte', 'Papel'],
    tempoConstrucao: 4,
    custoInicial: 1_500_000_000,
    custoInicialBi: 1.5,
    custoInicialFormatado: 'R$ 1,5 Bi',
    consumoFinal: false,
    multiplicadores: { pib: 1.4, empregos: 1.2, arrecadacao: 1.35, produtividade: 1.35 },
    icone: '🧨',
    descricao: 'Compostos de detonação. Produz Explosivos exigindo Carvão, Quimicos, Açucar, Transporte e Papel.'
  },
  {
    id: 'laboratorios',
    nome: 'Laboratorios',
    categoria: 'transformacao_bens_finais',
    produtoFinal: 'Drogas',
    insumos: ['Quimicos', 'Ferramentas', 'Energia', 'Transporte'],
    tempoConstrucao: 2,
    custoInicial: 500_000_000,
    custoInicialBi: 0.5,
    custoInicialFormatado: 'R$ 500 Mi',
    consumoFinal: true,
    perfilConsumo: { classeE: 0.25, classeD: 0.30, classeC: 0.25, classeB: 0.12, classeA: 0.08 },
    multiplicadores: { pib: 1.5, empregos: 1.3, arrecadacao: 1.45, produtividade: 1.55 },
    icone: '🔬',
    descricao: 'Síntese farmacêutica. Produz Drogas exigindo Quimicos, Ferramentas, Energia e Transporte.'
  },

  // 5. INFRAESTRUTURA E FINANÇAS
  {
    id: 'usinas_de_energia',
    nome: 'Usinas de Energia',
    categoria: 'infraestrutura_financas',
    produtoFinal: 'Energia',
    insumos: ['Maquinario', 'Ferramentas', 'Combustivel'],
    tempoConstrucao: 2,
    custoInicial: 500_000_000,
    custoInicialBi: 0.5,
    custoInicialFormatado: 'R$ 500 Mi',
    consumoFinal: false,
    multiplicadores: { pib: 1.8, empregos: 1.3, arrecadacao: 1.55, produtividade: 1.6 },
    icone: '⚡',
    descricao: 'Geradoras elétricas. Produz Energia exigindo Maquinario, Ferramentas e Combustivel.'
  },
  {
    id: 'estradas',
    nome: 'Estradas',
    categoria: 'infraestrutura_financas',
    produtoFinal: 'Transporte',
    insumos: ['Veículos', 'Combustivel'],
    tempoConstrucao: 4,
    custoInicial: 1_500_000_000,
    custoInicialBi: 1.5,
    custoInicialFormatado: 'R$ 1,5 Bi',
    consumoFinal: true,
    perfilConsumo: { classeE: 0.30, classeD: 0.35, classeC: 0.20, classeB: 0.10, classeA: 0.05 },
    multiplicadores: { pib: 1.7, empregos: 1.6, arrecadacao: 1.4, produtividade: 1.55 },
    icone: '🛣️',
    descricao: 'Infraestrutura de frete e mobilidade. Produz Transporte exigindo Veículos e Combustivel.'
  },
  {
    id: 'teatros_cinemas',
    nome: 'Teatros/Cinemas',
    categoria: 'infraestrutura_financas',
    produtoFinal: 'Lazer',
    insumos: ['Eletronicos', 'Energia', 'Mobília'],
    tempoConstrucao: 4,
    custoInicial: 1_500_000_000,
    custoInicialBi: 1.5,
    custoInicialFormatado: 'R$ 1,5 Bi',
    consumoFinal: true,
    perfilConsumo: { classeE: 0.05, classeD: 0.20, classeC: 0.45, classeB: 0.20, classeA: 0.10 },
    multiplicadores: { pib: 1.4, empregos: 1.45, arrecadacao: 1.4, produtividade: 1.25 },
    icone: '🎭',
    descricao: 'Espaços recreativos e culturais. Produz Lazer exigindo Eletronicos, Energia e Mobília.'
  },
  {
    id: 'bancos',
    nome: 'Bancos',
    categoria: 'infraestrutura_financas',
    produtoFinal: 'Transações',
    insumos: ['Dinheiro', 'Mercado'],
    tempoConstrucao: 2,
    custoInicial: 500_000_000,
    custoInicialBi: 0.5,
    custoInicialFormatado: 'R$ 500 Mi',
    consumoFinal: true,
    perfilConsumo: { classeE: 0.10, classeD: 0.20, classeC: 0.35, classeB: 0.20, classeA: 0.15 },
    multiplicadores: { pib: 1.75, empregos: 1.4, arrecadacao: 1.8, produtividade: 1.5 },
    icone: '🏦',
    descricao: 'Intermediação e crédito. Produz Transações exigindo Dinheiro e Mercado.'
  },
  {
    id: 'casa_da_moeda',
    nome: 'Casa da Moeda',
    categoria: 'infraestrutura_financas',
    produtoFinal: 'Dinheiro',
    insumos: ['Papel', 'Quimicos'],
    tempoConstrucao: 2,
    custoInicial: 500_000_000,
    custoInicialBi: 0.5,
    custoInicialFormatado: 'R$ 500 Mi',
    consumoFinal: false,
    multiplicadores: { pib: 1.5, empregos: 1.2, arrecadacao: 1.9, produtividade: 1.3 },
    icone: '🪙',
    descricao: 'Impressão soberana de cédulas. Produz Dinheiro exigindo Papel e Quimicos.'
  }
];

export const INDUSTRY_CATALOG_MAP: Record<string, IndustryBuilding> = INDUSTRY_CATALOG.reduce((acc, item) => {
  acc[item.id] = item;
  return acc;
}, {} as Record<string, IndustryBuilding>);

export function getIndustryBuildingById(id: string): IndustryBuilding | undefined {
  return INDUSTRY_CATALOG_MAP[id];
}

export function getIndustryBuildingsByCategory(categoria: IndustryCategory): IndustryBuilding[] {
  return INDUSTRY_CATALOG.filter(b => b.categoria === categoria);
}

export function calculateBuildingCost(tempoConstrucao: number): { custo: number; custoBi: number; formatado: string } {
  return INDUSTRY_CONSTRUCTION_COSTS[tempoConstrucao] || {
    custo: tempoConstrucao * 250_000_000,
    custoBi: (tempoConstrucao * 250_000_000) / 1_000_000_000,
    formatado: `R$ ${((tempoConstrucao * 250_000_000) / 1_000_000_000).toFixed(1)} Bi`
  };
}

export const industryCatalog = INDUSTRY_CATALOG;
export default INDUSTRY_CATALOG;
