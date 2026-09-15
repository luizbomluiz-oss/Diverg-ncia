/**
 * Numeric Title & Office Registry
 * Divergência 2.0 / Planalto Simulator
 * 
 * Static enumeration and definitions of political titles and offices with unique numeric IDs.
 */

export const TITLE_IDS = {
  TITLE_PRESIDENT: 100, // Presidente da República
  TITLE_GOVERNOR: 200,  // Governador de Estado
  TITLE_SENATOR: 300,   // Senador da República
  TITLE_DEPUTY: 400,    // Deputado Federal
  TITLE_MAYOR: 500,     // Prefeito Municipal
  TITLE_MINISTER: 600,  // Ministro de Estado

  // Institucional Adicional
  TITLE_SENATE_PRESIDENT: 310,  // Presidente do Senado Federal
  TITLE_CHAMBER_PRESIDENT: 410, // Presidente da Câmara dos Deputados
  TITLE_STF_JUSTICE: 700,       // Ministro do Supremo Tribunal Federal
  TITLE_STF_PRESIDENT: 710,     // Presidente do Supremo Tribunal Federal
  TITLE_PGR: 800                // Procurador-Geral da República
} as const;

export type TitleIdConstant = typeof TITLE_IDS[keyof typeof TITLE_IDS];
export type TitleId = TitleIdConstant | number;

export interface OfficeTitleDefinition {
  titleId: number;
  name: string;
  feminineName?: string;
  shortName: string;
  category: 
    | 'executivo_federal' 
    | 'executivo_estadual' 
    | 'executivo_municipal' 
    | 'legislativo_federal' 
    | 'judiciario_federal' 
    | 'ministerio';
  tier: number; // 1: Federal/Soberano, 2: Estadual, 3: Municipal, etc.
  icon: string;
  description: string;
}

export const OFFICE_TITLES_REGISTRY: Record<number, OfficeTitleDefinition> = {
  [TITLE_IDS.TITLE_PRESIDENT]: {
    titleId: TITLE_IDS.TITLE_PRESIDENT,
    name: 'Presidente da República',
    feminineName: 'Presidenta da República',
    shortName: 'Presidente',
    category: 'executivo_federal',
    tier: 1,
    icon: '👑',
    description: 'Chefe de Estado e de Governo da República Federativa do Brasil, comandante supremo das Forças Armadas.'
  },
  [TITLE_IDS.TITLE_GOVERNOR]: {
    titleId: TITLE_IDS.TITLE_GOVERNOR,
    name: 'Governador de Estado',
    feminineName: 'Governadora de Estado',
    shortName: 'Governador',
    category: 'executivo_estadual',
    tier: 2,
    icon: '🏛️',
    description: 'Chefe do Poder Executivo da Unidade Federativa, líder político regional com ascendência sobre bancadas parlamentares.'
  },
  [TITLE_IDS.TITLE_SENATOR]: {
    titleId: TITLE_IDS.TITLE_SENATOR,
    name: 'Senador da República',
    feminineName: 'Senadora da República',
    shortName: 'Senador',
    category: 'legislativo_federal',
    tier: 2,
    icon: '📜',
    description: 'Membro da Câmara Alta do Congresso Nacional, representante dos Estados e do Distrito Federal com mandato de 8 anos.'
  },
  [TITLE_IDS.TITLE_DEPUTY]: {
    titleId: TITLE_IDS.TITLE_DEPUTY,
    name: 'Deputado Federal',
    feminineName: 'Deputada Federal',
    shortName: 'Deputado',
    category: 'legislativo_federal',
    tier: 3,
    icon: '🗳️',
    description: 'Representante do povo na Câmara dos Deputados, responsável pela deliberação legislativa, emendas e votação de leis federais.'
  },
  [TITLE_IDS.TITLE_MAYOR]: {
    titleId: TITLE_IDS.TITLE_MAYOR,
    name: 'Prefeito Municipal',
    feminineName: 'Prefeita Municipal',
    shortName: 'Prefeito',
    category: 'executivo_municipal',
    tier: 4,
    icon: '🏙️',
    description: 'Chefe do Poder Executivo Municipal, gestor direto dos serviços públicos e orçamento das cidades.'
  },
  [TITLE_IDS.TITLE_MINISTER]: {
    titleId: TITLE_IDS.TITLE_MINISTER,
    name: 'Ministro de Estado',
    feminineName: 'Ministra de Estado',
    shortName: 'Ministro',
    category: 'ministerio',
    tier: 2,
    icon: '💼',
    description: 'Auxiliar direto do Presidente da República na gestão dos ministérios setoriais e articulação política.'
  },
  [TITLE_IDS.TITLE_SENATE_PRESIDENT]: {
    titleId: TITLE_IDS.TITLE_SENATE_PRESIDENT,
    name: 'Presidente do Senado Federal',
    feminineName: 'Presidente do Senado Federal',
    shortName: 'Pres. Senado',
    category: 'legislativo_federal',
    tier: 1,
    icon: '🏛️',
    description: 'Presidente do Senado e do Congresso Nacional, responsável pela pauta de sabatinas de ministros do STF e PGR.'
  },
  [TITLE_IDS.TITLE_CHAMBER_PRESIDENT]: {
    titleId: TITLE_IDS.TITLE_CHAMBER_PRESIDENT,
    name: 'Presidente da Câmara dos Deputados',
    feminineName: 'Presidente da Câmara dos Deputados',
    shortName: 'Pres. Câmara',
    category: 'legislativo_federal',
    tier: 1,
    icon: '⚖️',
    description: 'Segunda autoridade na linha sucessória da República, árbitro soberano da pauta legislativa e abertura de pedidos de impeachment.'
  },
  [TITLE_IDS.TITLE_STF_JUSTICE]: {
    titleId: TITLE_IDS.TITLE_STF_JUSTICE,
    name: 'Ministro do STF',
    feminineName: 'Ministra do STF',
    shortName: 'Ministro STF',
    category: 'judiciario_federal',
    tier: 1,
    icon: '⚖️',
    description: 'Membro do Supremo Tribunal Federal, guardião da Constituição e julgador de parlamentares e autoridades em foro privilegiado.'
  },
  [TITLE_IDS.TITLE_STF_PRESIDENT]: {
    titleId: TITLE_IDS.TITLE_STF_PRESIDENT,
    name: 'Presidente do STF',
    feminineName: 'Presidente do STF',
    shortName: 'Pres. STF',
    category: 'judiciario_federal',
    tier: 1,
    icon: '🏛️',
    description: 'Presidente do Supremo Tribunal Federal e do Conselho Nacional de Justiça (CNJ).'
  },
  [TITLE_IDS.TITLE_PGR]: {
    titleId: TITLE_IDS.TITLE_PGR,
    name: 'Procurador-Geral da República',
    feminineName: 'Procuradora-Geral da República',
    shortName: 'PGR',
    category: 'judiciario_federal',
    tier: 1,
    icon: '🔍',
    description: 'Chefe do Ministério Público da União, titular exclusivo da ação penal contra autoridades com prerrogativa de foro no STF.'
  }
};

/**
 * Retorna os metadados cadastrais do título pelo seu ID numérico
 */
export function getTitleDefinition(titleId: number): OfficeTitleDefinition {
  if (OFFICE_TITLES_REGISTRY[titleId]) {
    return OFFICE_TITLES_REGISTRY[titleId];
  }

  // Fallback genérico para IDs desconhecidos
  return {
    titleId,
    name: `Cargo Institucional #${titleId}`,
    shortName: `Cargo #${titleId}`,
    category: 'executivo_federal',
    tier: 3,
    icon: '🎖️',
    description: `Cargo público registrado sob o ID numérico #${titleId}.`
  };
}

/**
 * Retorna o nome formatado do título considerando gênero
 */
export function getTitleName(titleId: number, genero: 'feminino' | 'masculino' = 'masculino'): string {
  const def = getTitleDefinition(titleId);
  if (genero === 'feminino' && def.feminineName) {
    return def.feminineName;
  }
  return def.name;
}
