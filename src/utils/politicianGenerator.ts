/**
 * Politician Procedural Generator & Party Archetypes Engine
 * Divergência 2.0 / Planalto Simulator
 * 
 * Generates procedural politicians with authentic Brazilian naming patterns, 
 * party-aligned ideological bounds, trait weight distributions, and statistical variance.
 */

import { Deputado, Trait, Ideology } from '../types';
import { TITLE_IDS } from '../types/office';
import { PRESET_CHARACTER_IDS } from '../types/politician';
import { PRESET_CHARACTERS_REGISTRY } from '../data/presetPoliticians';
import { generatePoliticianDNA, getOpenPeepsAvatarUrl } from './portraitGenerator';
import { CONFLICTING_TRAITS, INITIAL_TRAITS } from '../data/traitsData';

function getDeterministicProfession(nameOrId: string | number, professions: string[]): string {
  const str = String(nameOrId);
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % professions.length;
  return professions[index];
}

/**
 * Garante que a lista de traços de um político contenha exatamente uma profissão e esteja deduplicada.
 */
export function ensureExactlyOneProfessionTrait<T extends string | Trait>(traits: T[], name?: string): T[] {
  const professionTraits = ['lawyer', 'businessman', 'doctor', 'ruralist', 'military', 'religious_leader', 'professor', 'magistrate'];
  
  const foundProfessions: string[] = [];
  const otherTraits: T[] = [];
  const seenIds = new Set<string>();
  
  for (const t of traits) {
    if (!t) continue;
    const id = typeof t === 'string' ? t : (t as any).id;
    if (!id) continue;
    if (seenIds.has(id)) continue;
    seenIds.add(id);
    
    const traitDef = INITIAL_TRAITS[id];
    const category = (traitDef?.category || (t as any).category || '').toLowerCase();
    
    if (category === 'profession' || professionTraits.includes(id)) {
      foundProfessions.push(id);
    } else {
      otherTraits.push(t);
    }
  }
  
  let finalProfessionId = '';
  if (foundProfessions.length > 0) {
    finalProfessionId = foundProfessions[0];
  } else {
    // Sorteia profissão inteligente baseado no nome
    const lowerName = (name || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    
    if (/\blula\b/i.test(lowerName)) {
      finalProfessionId = 'lawyer';
    } else if (/\btarcisio\b/i.test(lowerName)) {
      finalProfessionId = 'military';
    } else if (/\bbolsonaro\b/i.test(lowerName)) {
      finalProfessionId = 'military';
    } else if (/\bcaiado\b/i.test(lowerName)) {
      finalProfessionId = 'doctor';
    } else if (/\b(general|coronel|major|sargento|capitao|almirante|tenente|militar|exercito|aeronautica|marinha|ten\-coronel|subtenente|cabo|soldado)\b/i.test(lowerName)) {
      finalProfessionId = 'military';
    } else if (/\b(professor|doutor|dr|dra|medico|psiquiatra|dentista|enfermeiro|saude)\b/i.test(lowerName)) {
      if (lowerName.includes('professor') || lowerName.includes('acad')) {
        finalProfessionId = 'professor';
      } else {
        finalProfessionId = 'doctor';
      }
    } else if (/\b(advogado|jurista|juiz|magistrado|desembargador|promotor|procurador|moro)\b/i.test(lowerName)) {
      if (lowerName.includes('juiz') || lowerName.includes('magistrado') || lowerName.includes('moro')) {
        finalProfessionId = 'magistrate';
      } else {
        finalProfessionId = 'lawyer';
      }
    } else if (/\b(empresario|diretor|ceo|executivo|negocios|zema|marcal)\b/i.test(lowerName)) {
      finalProfessionId = 'businessman';
    } else if (/\b(produtor|agro|rural|fazendeiro)\b/i.test(lowerName)) {
      finalProfessionId = 'ruralist';
    } else if (/\b(pastor|padre|bispo|reverendo|igreja)\b/i.test(lowerName)) {
      finalProfessionId = 'religious_leader';
    } else {
      finalProfessionId = getDeterministicProfession(name || 'default_profession', professionTraits);
    }
  }
  
  const isStringArray = traits.length > 0 && typeof traits[0] === 'string';
  const finalProfessionItem = isStringArray 
    ? (finalProfessionId as any) 
    : (INITIAL_TRAITS[finalProfessionId] || { id: finalProfessionId, name: finalProfessionId, category: 'profession' });
    
  return [finalProfessionItem, ...otherTraits] as T[];
}

let currentSequencerId = 2000;

/**
 * Retorna o próximo ID numérico inteiro único para políticos procedurais.
 */
export function getNextCharacterId(): number {
  currentSequencerId += 1;
  return currentSequencerId;
}

/**
 * Gera um ID numérico único de contingência
 */
export function generateUniqueNumericId(): number {
  return Date.now() + Math.floor(Math.random() * 1000);
}

/**
 * Gera ID técnico único no formato padronizado: pol_gen_[timestamp]_[random] (ex: pol_gen_171098_a4x)
 */
export function generateUniqueTechnicalId(): string {
  const timestamp = Date.now().toString(36);
  const randomSuffix = Math.random().toString(36).substring(2, 6);
  return `pol_gen_${timestamp}_${randomSuffix}`;
}

// =========================================================================
// 1. MATRIZ DE PERFIS PARTIDÁRIOS (Party Archetypes & Ideology Bounds)
// =========================================================================

export interface StatRange {
  min: number;
  max: number;
}

export interface PartyArchetypeTemplate {
  partyId: string;
  sigla: string;
  nomeCompleto: string;
  ideologyBounds: {
    minScore: number; // -100 (extrema-esquerda) a +100 (extrema-direita)
    maxScore: number;
    primaryIdeology: Ideology;
    allowedIdeologies: Ideology[];
  };
  defaultBloc: 'base' | 'centrao' | 'oposicao' | 'independente';
  traitWeights: Record<string, number>;
  statRanges: {
    idade: StatRange;
    lealdade: StatRange; // Lealdade ao Governo Federal
    fisiologismo: StatRange; // Apetite por emendas e cargos
    competencia: StatRange;
    experiencia: StatRange;
    custoApoio: StatRange; // Milhões ou pontos de capital político
    corrupcaoRisco: StatRange;
    cadeirasControle: StatRange;
    caixaPessoal: StatRange;
  };
  pautasPreferidas: string[];
}

const VALID_TRAIT_IDS = [
  'charismatic', 'pessimistic', 'honorable', 'dishonorable', 'centralizer', 
  'populist', 'technocrat', 'conciliator', 'inflexible', 'austerity_focused', 
  'pragmatic', 'spendthrift', 'master_orator', 'radical', 'paranoid', 
  'nationalist', 'diplomat', 'corruptible', 'visionary', 'reactionary'
];

export const PARTY_ARCHETYPES_MATRIX: Record<string, PartyArchetypeTemplate> = {
  pl: {
    partyId: 'pl',
    sigla: 'PL',
    nomeCompleto: 'Partido Liberal',
    ideologyBounds: {
      minScore: 50,
      maxScore: 100,
      primaryIdeology: 'direita',
      allowedIdeologies: ['direita', 'extrema_direita', 'conservador' as any]
    },
    defaultBloc: 'oposicao',
    traitWeights: {
      reactionary: 55,
      nationalist: 45,
      paranoid: 40,
      populist: 40,
      master_orator: 30,
      technocrat: 20
    },
    statRanges: {
      idade: { min: 34, max: 72 },
      lealdade: { min: 10, max: 35 },
      fisiologismo: { min: 40, max: 90 },
      competencia: { min: 35, max: 80 },
      experiencia: { min: 2, max: 24 },
      custoApoio: { min: 20, max: 60 },
      corrupcaoRisco: { min: 25, max: 65 },
      cadeirasControle: { min: 1, max: 3 },
      caixaPessoal: { min: 5, max: 25 }
    },
    pautasPreferidas: [
      'Pauta de Costumes & Família',
      'Agronegócio & Marco Temporal',
      'Flexibilização do Porte de Armas',
      'Redução da Maioridade Penal',
      'Corte de Gastos e Menos Impostos'
    ]
  },
  pt: {
    partyId: 'pt',
    sigla: 'PT',
    nomeCompleto: 'Partido dos Trabalhadores',
    ideologyBounds: {
      minScore: -100,
      maxScore: -40,
      primaryIdeology: 'esquerda',
      allowedIdeologies: ['esquerda', 'extrema_esquerda', 'progressista' as any]
    },
    defaultBloc: 'base',
    traitWeights: {
      spendthrift: 50,
      visionary: 45,
      populist: 45,
      master_orator: 35,
      charismatic: 30,
      conciliator: 25
    },
    statRanges: {
      idade: { min: 30, max: 70 },
      lealdade: { min: 75, max: 98 },
      fisiologismo: { min: 15, max: 55 },
      competencia: { min: 40, max: 85 },
      experiencia: { min: 4, max: 26 },
      custoApoio: { min: 10, max: 35 },
      corrupcaoRisco: { min: 15, max: 50 },
      cadeirasControle: { min: 1, max: 4 },
      caixaPessoal: { min: 4, max: 18 }
    },
    pautasPreferidas: [
      'Programas de Transferência de Renda',
      'Tributação de Grandes Fortunas',
      'Direitos Trabalhistas & Sindicais',
      'Investimento Público e Infraestrutura',
      'Proteção Ambiental & Demarcações'
    ]
  },
  uniao: {
    partyId: 'uniao',
    sigla: 'UNIÃO',
    nomeCompleto: 'União Brasil',
    ideologyBounds: {
      minScore: 10,
      maxScore: 65,
      primaryIdeology: 'direita',
      allowedIdeologies: ['direita', 'liberal', 'centro']
    },
    defaultBloc: 'centrao',
    traitWeights: {
      corruptible: 55,
      nationalist: 40,
      pragmatic: 35,
      conciliator: 30,
      technocrat: 20
    },
    statRanges: {
      idade: { min: 32, max: 68 },
      lealdade: { min: 35, max: 70 },
      fisiologismo: { min: 60, max: 100 },
      competencia: { min: 35, max: 78 },
      experiencia: { min: 3, max: 20 },
      custoApoio: { min: 25, max: 65 },
      corrupcaoRisco: { min: 35, max: 75 },
      cadeirasControle: { min: 1, max: 3 },
      caixaPessoal: { min: 8, max: 30 }
    },
    pautasPreferidas: [
      'Liberação de Emendas Parlamentares',
      'Controle de Cargos Regionais e Estatais',
      'Agronegócio & Logística Regional',
      'Segurança Pública Integrada',
      'Incentivos Fiscais ao Comércio'
    ]
  },
  pp: {
    partyId: 'pp',
    sigla: 'PP',
    nomeCompleto: 'Progressistas',
    ideologyBounds: {
      minScore: 20,
      maxScore: 75,
      primaryIdeology: 'direita',
      allowedIdeologies: ['direita', 'conservador', 'centro']
    },
    defaultBloc: 'centrao',
    traitWeights: {
      corruptible: 60,
      pragmatic: 45,
      nationalist: 35,
      technocrat: 25,
      reactionary: 25
    },
    statRanges: {
      idade: { min: 35, max: 72 },
      lealdade: { min: 40, max: 75 },
      fisiologismo: { min: 65, max: 100 },
      competencia: { min: 40, max: 80 },
      experiencia: { min: 4, max: 25 },
      custoApoio: { min: 30, max: 70 },
      corrupcaoRisco: { min: 30, max: 75 },
      cadeirasControle: { min: 1, max: 4 },
      caixaPessoal: { min: 10, max: 35 }
    },
    pautasPreferidas: [
      'Orçamento Impositivo e Emendas de Comissão',
      'Ministérios de Orçamento Volumoso',
      'Agronegócio e Exportações',
      'Desoneração da Folha de Pagamentos',
      'Defesa de Municípios e Prefeitos'
    ]
  },
  psd: {
    partyId: 'psd',
    sigla: 'PSD',
    nomeCompleto: 'Partido Social Democrático',
    ideologyBounds: {
      minScore: -20,
      maxScore: 40,
      primaryIdeology: 'centro',
      allowedIdeologies: ['centro', 'direita', 'social_democrata']
    },
    defaultBloc: 'centrao',
    traitWeights: {
      corruptible: 45,
      technocrat: 40,
      conciliator: 35,
      pragmatic: 35,
      visionary: 25
    },
    statRanges: {
      idade: { min: 36, max: 70 },
      lealdade: { min: 50, max: 85 },
      fisiologismo: { min: 45, max: 85 },
      competencia: { min: 50, max: 90 },
      experiencia: { min: 5, max: 28 },
      custoApoio: { min: 25, max: 55 },
      corrupcaoRisco: { min: 20, max: 55 },
      cadeirasControle: { min: 1, max: 4 },
      caixaPessoal: { min: 8, max: 28 }
    },
    pautasPreferidas: [
      'Pacto Federativo & Verbas a Estados',
      'Infraestrutura & Rodovias Concedidas',
      'Equilíbrio Fiscal com Investimento',
      'Estabilidade Política e Governança',
      'Fortalecimento do Senado e Articulação'
    ]
  },
  mdb: {
    partyId: 'mdb',
    sigla: 'MDB',
    nomeCompleto: 'Movimento Democrático Brasileiro',
    ideologyBounds: {
      minScore: -15,
      maxScore: 45,
      primaryIdeology: 'centro',
      allowedIdeologies: ['centro', 'direita', 'social_democrata']
    },
    defaultBloc: 'centrao',
    traitWeights: {
      corruptible: 55,
      pragmatic: 45,
      conciliator: 35,
      technocrat: 30,
      charismatic: 25
    },
    statRanges: {
      idade: { min: 38, max: 74 },
      lealdade: { min: 45, max: 80 },
      fisiologismo: { min: 50, max: 90 },
      competencia: { min: 45, max: 88 },
      experiencia: { min: 6, max: 30 },
      custoApoio: { min: 25, max: 60 },
      corrupcaoRisco: { min: 25, max: 65 },
      cadeirasControle: { min: 1, max: 3 },
      caixaPessoal: { min: 6, max: 30 }
    },
    pautasPreferidas: [
      'Preservação da Autonomia Parlamentar',
      'Ministérios de Desenvolvimento e Cidades',
      'Obras e Pavimentação nos Estados',
      'Segurança Jurídica de Contratos',
      'Consenso Institucional e Não-Polarização'
    ]
  },
  republicanos: {
    partyId: 'republicanos',
    sigla: 'REPUBLICANOS',
    nomeCompleto: 'Republicanos',
    ideologyBounds: {
      minScore: 35,
      maxScore: 80,
      primaryIdeology: 'conservador',
      allowedIdeologies: ['conservador', 'direita', 'centro']
    },
    defaultBloc: 'centrao',
    traitWeights: {
      reactionary: 55,
      populist: 45,
      corruptible: 40,
      paranoid: 30,
      technocrat: 20
    },
    statRanges: {
      idade: { min: 32, max: 68 },
      lealdade: { min: 35, max: 75 },
      fisiologismo: { min: 45, max: 85 },
      competencia: { min: 40, max: 82 },
      experiencia: { min: 2, max: 20 },
      custoApoio: { min: 20, max: 55 },
      corrupcaoRisco: { min: 20, max: 60 },
      cadeirasControle: { min: 1, max: 3 },
      caixaPessoal: { min: 6, max: 22 }
    },
    pautasPreferidas: [
      'Liberdade Religiosa & Proteção a Templos',
      'Valores Cristãos na Educação',
      'Portos, Aeroportos e Concessões',
      'Assistência Social Comunitária',
      'Rigidez na Execução Penal'
    ]
  },
  novo: {
    partyId: 'novo',
    sigla: 'NOVO',
    nomeCompleto: 'Partido Novo',
    ideologyBounds: {
      minScore: 60,
      maxScore: 95,
      primaryIdeology: 'direita',
      allowedIdeologies: ['direita', 'liberall' as any]
    },
    defaultBloc: 'oposicao',
    traitWeights: {
      austerity_focused: 65,
      technocrat: 50,
      inflexible: 35,
      honorable: 30
    },
    statRanges: {
      idade: { min: 30, max: 62 },
      lealdade: { min: 10, max: 30 },
      fisiologismo: { min: 5, max: 25 },
      competencia: { min: 60, max: 95 },
      experiencia: { min: 1, max: 12 },
      custoApoio: { min: 15, max: 35 },
      corrupcaoRisco: { min: 5, max: 25 },
      cadeirasControle: { min: 1, max: 2 },
      caixaPessoal: { min: 10, max: 40 }
    },
    pautasPreferidas: [
      'Privatização Ampla de Estatais',
      'Fim do Fundo Eleitoral e Partidário',
      'Desregulamentação e Livre Mercado',
      'Corte Drástico de Impostos e Gastos',
      'Reforma Administrativa com Fim da Estabilidade'
    ]
  },
  psol_rede: {
    partyId: 'psol_rede',
    sigla: 'PSOL/REDE',
    nomeCompleto: 'Federação PSOL REDE',
    ideologyBounds: {
      minScore: -100,
      maxScore: -60,
      primaryIdeology: 'extrema_esquerda',
      allowedIdeologies: ['extrema_esquerda', 'esquerda', 'progressista' as any]
    },
    defaultBloc: 'base',
    traitWeights: {
      visionary: 60,
      spendthrift: 45,
      radical: 40,
      honorable: 30,
      populist: 25
    },
    statRanges: {
      idade: { min: 28, max: 60 },
      lealdade: { min: 60, max: 90 },
      fisiologismo: { min: 5, max: 30 },
      competencia: { min: 50, max: 88 },
      experiencia: { min: 2, max: 16 },
      custoApoio: { min: 10, max: 30 },
      corrupcaoRisco: { min: 5, max: 30 },
      cadeirasControle: { min: 1, max: 2 },
      caixaPessoal: { min: 2, max: 12 }
    },
    pautasPreferidas: [
      'Emergência Climática & Transição Verde',
      'Pauta LGBTQIA+ e Direitos Humanos',
      'Reforma Agrária e Soberania Alimentar',
      'Desmilitarização das Polícias',
      'Auditoria Cidadã da Dívida Pública'
    ]
  },
  pdt: {
    partyId: 'pdt',
    sigla: 'PDT',
    nomeCompleto: 'Partido Democrático Trabalhista',
    ideologyBounds: {
      minScore: -60,
      maxScore: -15,
      primaryIdeology: 'social_democrata',
      allowedIdeologies: ['social_democrata', 'esquerda']
    },
    defaultBloc: 'base',
    traitWeights: {
      spendthrift: 50,
      nationalist: 40,
      populist: 35,
      technocrat: 25,
      charismatic: 25
    },
    statRanges: {
      idade: { min: 32, max: 70 },
      lealdade: { min: 65, max: 90 },
      fisiologismo: { min: 25, max: 65 },
      competencia: { min: 45, max: 85 },
      experiencia: { min: 3, max: 22 },
      custoApoio: { min: 15, max: 40 },
      corrupcaoRisco: { min: 15, max: 45 },
      cadeirasControle: { min: 1, max: 3 },
      caixaPessoal: { min: 4, max: 18 }
    },
    pautasPreferidas: [
      'Projeto Nacional de Desenvolvimento (PND)',
      'Escola de Tempo Integral (CIEPs)',
      'Soberania Energética e Petroquímica',
      'Crédito Barato e Renegociação de Dívidas',
      'Defesa da CLT e Proteção ao Trabalhador'
    ]
  },
  psb: {
    partyId: 'psb',
    sigla: 'PSB',
    nomeCompleto: 'Partido Socialista Brasileiro',
    ideologyBounds: {
      minScore: -50,
      maxScore: 0,
      primaryIdeology: 'social_democrata',
      allowedIdeologies: ['social_democrata', 'esquerda', 'centro']
    },
    defaultBloc: 'base',
    traitWeights: {
      spendthrift: 45,
      visionary: 40,
      technocrat: 35,
      conciliator: 30,
      charismatic: 20
    },
    statRanges: {
      idade: { min: 32, max: 68 },
      lealdade: { min: 70, max: 92 },
      fisiologismo: { min: 30, max: 70 },
      competencia: { min: 50, max: 88 },
      experiencia: { min: 3, max: 24 },
      custoApoio: { min: 15, max: 45 },
      corrupcaoRisco: { min: 15, max: 50 },
      cadeirasControle: { min: 1, max: 3 },
      caixaPessoal: { min: 5, max: 20 }
    },
    pautasPreferidas: [
      'Autorreforma e Inovação Científica',
      'Economia Circular e Sustentabilidade',
      'Indústria 4.0 e Reindustrialização',
      'Qualificação Profissional de Jovens',
      'Descentralização de Recursos Educacionais'
    ]
  },
  psdb_cid: {
    partyId: 'psdb_cid',
    sigla: 'PSDB/CIDADANIA',
    nomeCompleto: 'Federação PSDB Cidadania',
    ideologyBounds: {
      minScore: 0,
      maxScore: 50,
      primaryIdeology: 'liberal',
      allowedIdeologies: ['liberal', 'centro', 'direita']
    },
    defaultBloc: 'independente',
    traitWeights: {
      technocrat: 50,
      austerity_focused: 40,
      corruptible: 30,
      honorable: 25,
      pragmatic: 25
    },
    statRanges: {
      idade: { min: 36, max: 72 },
      lealdade: { min: 30, max: 65 },
      fisiologismo: { min: 30, max: 75 },
      competencia: { min: 55, max: 90 },
      experiencia: { min: 4, max: 26 },
      custoApoio: { min: 20, max: 50 },
      corrupcaoRisco: { min: 20, max: 55 },
      cadeirasControle: { min: 1, max: 3 },
      caixaPessoal: { min: 6, max: 24 }
    },
    pautasPreferidas: [
      'Responsabilidade Fiscal e Metas de Inflação',
      'Reformas Estruturantes e Modernização',
      'Governança Digital e Transparência',
      'Educação Básica com Foco em Métricas',
      'Parcerias Público-Privadas (PPPs)'
    ]
  },
  pode: {
    partyId: 'pode',
    sigla: 'PODE',
    nomeCompleto: 'Podemos',
    ideologyBounds: {
      minScore: 10,
      maxScore: 60,
      primaryIdeology: 'direita',
      allowedIdeologies: ['direita', 'centro', 'conservador']
    },
    defaultBloc: 'centrao',
    traitWeights: {
      corruptible: 45,
      paranoid: 35,
      reactionary: 30,
      honorable: 25,
      technocrat: 20
    },
    statRanges: {
      idade: { min: 34, max: 68 },
      lealdade: { min: 40, max: 75 },
      fisiologismo: { min: 50, max: 90 },
      competencia: { min: 40, max: 80 },
      experiencia: { min: 2, max: 18 },
      custoApoio: { min: 20, max: 55 },
      corrupcaoRisco: { min: 25, max: 65 },
      cadeirasControle: { min: 1, max: 3 },
      caixaPessoal: { min: 5, max: 20 }
    },
    pautasPreferidas: [
      'Combate à Corrupção e Transparência',
      'Apoio a Pequenos e Médios Empresários',
      'Endurecimento da Legislação Penal',
      'Verbas para Saúde Municipal',
      'Desoneração Tributária Regional'
    ]
  },
  outros: {
    partyId: 'outros',
    sigla: 'OUTROS',
    nomeCompleto: 'Outros Partidos e Avulsos',
    ideologyBounds: {
      minScore: -30,
      maxScore: 50,
      primaryIdeology: 'centro',
      allowedIdeologies: ['centro', 'direita', 'social_democrata', 'esquerda']
    },
    defaultBloc: 'centrao',
    traitWeights: {
      corruptible: 45,
      technocrat: 35,
      charismatic: 30,
      pragmatic: 30,
      visionary: 20
    },
    statRanges: {
      idade: { min: 30, max: 70 },
      lealdade: { min: 35, max: 70 },
      fisiologismo: { min: 40, max: 85 },
      competencia: { min: 40, max: 80 },
      experiencia: { min: 2, max: 20 },
      custoApoio: { min: 15, max: 50 },
      corrupcaoRisco: { min: 20, max: 60 },
      cadeirasControle: { min: 1, max: 2 },
      caixaPessoal: { min: 4, max: 18 }
    },
    pautasPreferidas: [
      'Demandas Regionais e Municipais',
      'Infraestrutura Local',
      'Emendas Parlamentares Individuais',
      'Apoio ao Setor Produtivo Local'
    ]
  }
};

// =========================================================================
// 2. NOMES E SOBRENOMES BRASILEIROS TRADICIONAIS
// =========================================================================

export const BRAZILIAN_FIRST_NAMES_MASCULINO = [
  'Carlos', 'Eduardo', 'Marcelo', 'Fernando', 'Rodrigo', 'Alexandre', 'Luiz', 'Antônio',
  'João', 'Pedro', 'Paulo', 'José', 'Francisco', 'Gabriel', 'Lucas', 'Guilherme',
  'Ricardo', 'Roberto', 'Márcio', 'Sérgio', 'Marcos', 'Leandro', 'Fábio', 'André',
  'Gustavo', 'Felipe', 'Rafael', 'Bruno', 'Thiago', 'Vinícius', 'Leonardo', 'Danilo',
  'Maurício', 'Rogério', 'Renato', 'Wagner', 'Valter', 'Cláudio', 'Gilberto', 'Cássio',
  'Osvaldo', 'Geraldo', 'Benedito', 'Sebastião', 'Ronaldo', 'Evandro', 'Jair', 'Hélio'
];

export const BRAZILIAN_FIRST_NAMES_FEMININO = [
  'Ana', 'Maria', 'Juliana', 'Patrícia', 'Fernanda', 'Camila', 'Mariana', 'Beatriz',
  'Luciana', 'Carla', 'Renata', 'Daniela', 'Aline', 'Larissa', 'Vanessa', 'Cristina',
  'Simone', 'Tatiana', 'Adriana', 'Paula', 'Sandra', 'Bárbara', 'Letícia', 'Flávia',
  'Helena', 'Isabela', 'Cláudia', 'Mônica', 'Teresa', 'Regina', 'Cíntia', 'Eliane',
  'Denise', 'Márcia', 'Rosana', 'Solange', 'Silvia', 'Luísa', 'Joana', 'Soraia'
];

export const BRAZILIAN_LAST_NAMES = [
  'Silva', 'Santos', 'Oliveira', 'Souza', 'Rodrigues', 'Ferreira', 'Alves', 'Pereira',
  'Lima', 'Gomes', 'Costa', 'Ribeiro', 'Martins', 'Carvalho', 'Almeida', 'Lopes',
  'Soares', 'Fernandes', 'Vieira', 'Barbosa', 'Rocha', 'Dias', 'Nascimento', 'Andrade',
  'Moreira', 'Nunes', 'Marques', 'Machado', 'Mendes', 'Freitas', 'Cardoso', 'Ramos',
  'Gonçalves', 'Santana', 'Teixeira', 'Cavalcanti', 'Macedo', 'Pinheiro', 'Guimarães', 'Monteiro',
  'Farias', 'Melo', 'Vasconcelos', 'Pinto', 'Batista', 'Borges', 'Neves', 'Barreto',
  'Figueiredo', 'Bittencourt', 'Moraes', 'Campos', 'Castro', 'Braga', 'Miranda', 'Fonseca'
];

export const BRAZILIAN_UFS = [
  'AC', 'AL', 'AM', 'AP', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MG', 'MS', 'MT',
  'PA', 'PB', 'PE', 'PI', 'PR', 'RJ', 'RN', 'RO', 'RR', 'RS', 'SC', 'SE', 'SP', 'TO'
];

// =========================================================================
// 3. FUNÇÃO DE GERAÇÃO DINÂMICA (generatePolitician)
// =========================================================================

export interface PoliticianGenOptions {
  gender?: 'masculino' | 'feminino';
  ageRange?: { min: number; max: number };
  fixedTraits?: Trait[];
  titleId?: number;
  bloco?: 'base' | 'centrao' | 'oposicao' | 'independente';
  isSuplente?: boolean;
}

/**
 * Valida se um traço candidato é compatível com a lista de traços de um político.
 * Retorna false se houver duplicata ou se houver conflito bidirecional em CONFLICTING_TRAITS.
 */
export function isTraitCompatible(
  currentTraits: (Trait | string)[], 
  candidateTrait: Trait | string
): boolean {
  if (!candidateTrait) return false;
  const candidateId = typeof candidateTrait === 'string' ? candidateTrait : (candidateTrait as any).id;
  if (!candidateId) return false;

  const candidateConflicts = CONFLICTING_TRAITS[candidateId] || [];

  for (const item of currentTraits) {
    if (!item) continue;
    const itemId = typeof item === 'string' ? item : (item as any).id;
    if (!itemId) continue;

    // 1. Já existe
    if (itemId === candidateId) {
      return false;
    }

    // 2. Candidate é listado nos conflitos de um trait já existente
    const itemConflicts = CONFLICTING_TRAITS[itemId] || [];
    if (itemConflicts.includes(candidateId)) {
      return false;
    }

    // 3. Trait existente é listado nos conflitos do candidato
    if (candidateConflicts.includes(itemId)) {
      return false;
    }
  }

  return true;
}

/**
 * Normalização das Competências Base (Sem limite superior rígido de 20)
 */
export function normalizeCharacterStat(baseStat: number, modifier: number = 0): number {
  return Math.max(0, baseStat + modifier);
}

/**
 * Utilitário de sorteio de Traços com categorias estruturadas, acúmulo dinâmico e validação anti-conflito
 */
function weightedSampleTraits(
  weights: Record<string, number>, 
  idade: number = 50, 
  experiencia: number = 50
): Trait[] {
  const professionTraits = ['lawyer', 'businessman', 'doctor', 'ruralist', 'military', 'religious_leader', 'professor', 'magistrate'];
  const originTraits = ['coronel', 'outsider'];
  const backgroundTraits = ['ex_president', 'ex_governor', 'ex_deputy'];
  const darkTraits = ['corrupt', 'poor_articulator', 'unpopular', 'misogynist', 'violent_past'];
  const personalityTraits = [
    'charismatic', 'pessimistic', 'honorable', 'dishonorable', 'centralizer', 
    'populist', 'technocrat', 'conciliator', 'inflexible', 'austerity_focused', 
    'pragmatic', 'spendthrift', 'master_orator', 'radical', 'paranoid', 
    'nationalist', 'diplomat', 'corruptible', 'visionary', 'reactionary'
  ];

  const selected: string[] = [];

  // 1 Traço de Profissão (Sorteia e insere o primeiro compatível)
  const shuffledProfessions = [...professionTraits].sort(() => 0.5 - Math.random());
  for (const prof of shuffledProfessions) {
    if (isTraitCompatible(selected, prof)) {
      selected.push(prof);
      break;
    }
  }

  // 1 Traço de Origem (35% de chance)
  if (Math.random() < 0.35) {
    const shuffledOrigins = [...originTraits].sort(() => 0.5 - Math.random());
    for (const orig of shuffledOrigins) {
      if (isTraitCompatible(selected, orig)) {
        selected.push(orig);
        break;
      }
    }
  }

  // Traço(s) de Histórico/Cargo (Acúmulo dinâmico baseado em idade e experiência)
  const maxBackgroundAttempts = idade > 60 || experiencia > 70 ? 2 : (idade > 45 ? 1 : 0);
  if (maxBackgroundAttempts > 0) {
    const shuffledBackgrounds = [...backgroundTraits].sort(() => 0.5 - Math.random());
    let addedBg = 0;
    for (const bg of shuffledBackgrounds) {
      if (addedBg >= maxBackgroundAttempts) break;
      if (Math.random() < 0.45 && isTraitCompatible(selected, bg)) {
        selected.push(bg);
        addedBg++;
      }
    }
  }

  // Traço(s) Obscuros / Escândalos (30% de chance)
  if (Math.random() < 0.30) {
    const shuffledDark = [...darkTraits].sort(() => 0.5 - Math.random());
    for (const dark of shuffledDark) {
      if (isTraitCompatible(selected, dark)) {
        selected.push(dark);
        break;
      }
    }
  }

  // Traços de Personalidade (Acúmulo Dinâmico com pesos do arquétipo + validação anti-conflito)
  const personalityTargetCount = Math.floor(Math.random() * 3) + (idade > 55 ? 2 : 1);
  const weightedCandidates = personalityTraits.map(id => ({
    id,
    weight: (weights[id] || 15) * (0.5 + Math.random())
  })).sort((a, b) => b.weight - a.weight);

  let personalityAdded = 0;
  for (const candidate of weightedCandidates) {
    if (personalityAdded >= personalityTargetCount) break;
    if (isTraitCompatible(selected, candidate.id)) {
      selected.push(candidate.id);
      personalityAdded++;
    }
  }

  // Fallback de garantia
  if (selected.length === 0) {
    if (isTraitCompatible(selected, 'pragmatic')) selected.push('pragmatic');
    else if (isTraitCompatible(selected, 'technocrat')) selected.push('technocrat');
  }

  return selected as Trait[];
}

/**
 * Utilitário de número aleatório dentro de uma faixa inclusiva
 */
function randomBetween(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Gera um político/deputado de forma procedural com base no partido, estado e parâmetros estatísticos.
 * 
 * @param partyId Identificador do partido (ex: 'pl', 'pt', 'uniao', 'mdb')
 * @param regionIdOrUF Sigla da UF (ex: 'SP', 'MG', 'BA') ou Região
 * @param options Opções adicionais de customização (gênero, idade, traços fixos)
 */
export function generatePolitician(
  partyId: string,
  regionIdOrUF?: string,
  options?: PoliticianGenOptions
): Deputado {
  const normPartyId = (partyId || 'outros').toLowerCase();
  const archetype = PARTY_ARCHETYPES_MATRIX[normPartyId] || PARTY_ARCHETYPES_MATRIX.outros;

  // 1. Sorteio de Gênero e Nome
  const gender = options?.gender || (Math.random() < 0.28 ? 'feminino' : 'masculino');
  const firstNamePool = gender === 'feminino' ? BRAZILIAN_FIRST_NAMES_FEMININO : BRAZILIAN_FIRST_NAMES_MASCULINO;
  const firstName = firstNamePool[Math.floor(Math.random() * firstNamePool.length)];
  
  // Sorteia 1 ou 2 sobrenomes
  const lastName1 = BRAZILIAN_LAST_NAMES[Math.floor(Math.random() * BRAZILIAN_LAST_NAMES.length)];
  const lastName2 = BRAZILIAN_LAST_NAMES[Math.floor(Math.random() * BRAZILIAN_LAST_NAMES.length)];
  const fullName = lastName1 !== lastName2 ? `${firstName} ${lastName1} ${lastName2}` : `${firstName} ${lastName1}`;

  // 2. Identificadores Únicos
  const technicalId = generateUniqueTechnicalId();
  const characterId = getNextCharacterId();
  const titleId = options?.titleId || TITLE_IDS.TITLE_DEPUTY;

  // 3. Localização (UF)
  let estado = regionIdOrUF ? regionIdOrUF.toUpperCase() : 'SP';
  if (!BRAZILIAN_UFS.includes(estado)) {
    estado = BRAZILIAN_UFS[Math.floor(Math.random() * BRAZILIAN_UFS.length)];
  }

  // 4. Idade & Estatísticas Ponderadas
  const ageRange = options?.ageRange || archetype.statRanges.idade;
  const idade = randomBetween(ageRange.min, ageRange.max);
  
  const lealdade = randomBetween(archetype.statRanges.lealdade.min, archetype.statRanges.lealdade.max);
  const fisiologismo = randomBetween(archetype.statRanges.fisiologismo.min, archetype.statRanges.fisiologismo.max);
  const competencia = randomBetween(archetype.statRanges.competencia.min, archetype.statRanges.competencia.max);
  const experiencia = randomBetween(archetype.statRanges.experiencia.min, archetype.statRanges.experiencia.max);
  const custoApoio = randomBetween(archetype.statRanges.custoApoio.min, archetype.statRanges.custoApoio.max);
  const corrupcaoRisco = randomBetween(archetype.statRanges.corrupcaoRisco.min, archetype.statRanges.corrupcaoRisco.max);
  const cadeirasControle = randomBetween(archetype.statRanges.cadeirasControle.min, archetype.statRanges.cadeirasControle.max);
  const caixaPessoal = randomBetween(archetype.statRanges.caixaPessoal.min, archetype.statRanges.caixaPessoal.max);

  // 5. Traços (Acúmulo dinâmico e validação anti-conflito)
  let traits: Trait[] = [];
  if (options?.fixedTraits && options.fixedTraits.length > 0) {
    for (const ft of options.fixedTraits) {
      if (isTraitCompatible(traits, ft)) {
        traits.push(ft);
      }
    }
  } else {
    traits = weightedSampleTraits(archetype.traitWeights, idade, experiencia);
  }

  // Garante exatamente uma profissão e remove duplicados
  traits = ensureExactlyOneProfessionTrait(traits, fullName);

  // 6. Pauta Preferida
  const pautas = archetype.pautasPreferidas;
  const pautaPreferida = pautas[Math.floor(Math.random() * pautas.length)];

  // 7. Bloco e Alinhamento
  const bloco = options?.bloco || archetype.defaultBloc;

  // 8. Foto & DNA Visual Procedural
  const foto = gender === 'feminino' ? '👩‍💼' : '👨‍💼';
  const dna = generatePoliticianDNA(
    technicalId,
    fullName,
    normPartyId,
    gender,
    idade
  );

  const avatarUrl = getOpenPeepsAvatarUrl(technicalId);

  const newPolitician: Deputado = {
    id: technicalId,
    characterId,
    titleId,
    nome: fullName,
    name: fullName,
    partidoId: normPartyId,
    partido: archetype.sigla,
    partyId: normPartyId,
    estado,
    uf: estado,
    bloco,
    lealdade,
    fidelidadeGoverno: lealdade,
    corrupcao: corrupcaoRisco,
    corrupcaoRisco,
    ambicao: fisiologismo,
    pautaPreferida,
    idade,
    competencia,
    cadeirasControle,
    custoApoio,
    experiencia,
    traits,
    foto,
    dna,
    avatarUrl,
    caixaPessoal,
    opiniaoPresidente: lealdade,
    isSuplenteEmExercicio: options?.isSuplente || false
  };

  return newPolitician;
}

// =========================================================================
// 4. MÉTODOS DE SUPORTE E SANITIZAÇÃO DE CHARACTER IDS
// =========================================================================

/**
 * Identifica se o nome ou identificador pertence a um dos presets históricos mapeados.
 */
export function getPresetCharacterIdByName(name?: string): number | null {
  if (!name) return null;
  const clean = name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  if (clean.includes('lula')) return PRESET_CHARACTER_IDS.LULA;
  if (clean.includes('marcal')) return PRESET_CHARACTER_IDS.MARCAL;
  if (clean.includes('zema')) return PRESET_CHARACTER_IDS.ZEMA;
  if (clean.includes('flavio') && clean.includes('bolsonaro')) return PRESET_CHARACTER_IDS.BOLSONARO;
  if (clean.includes('jair') && clean.includes('bolsonaro')) return PRESET_CHARACTER_IDS.JAIR_BOLSONARO;
  if (clean.includes('bolsonaro')) return PRESET_CHARACTER_IDS.BOLSONARO;
  if (clean.includes('caiado')) return PRESET_CHARACTER_IDS.CAIADO;
  if (clean.includes('renan') && (clean.includes('santos') || clean.includes('missao'))) return PRESET_CHARACTER_IDS.RENAN_SANTOS;
  if (clean.includes('cury')) return PRESET_CHARACTER_IDS.CURY;
  if (clean.includes('samara')) return PRESET_CHARACTER_IDS.SAMARA_MARTINS;
  if (clean.includes('temer')) return PRESET_CHARACTER_IDS.TEMER;
  if (clean.includes('dilma')) return PRESET_CHARACTER_IDS.DILMA;
  if (clean.includes('cardoso') || clean.includes('fhc')) return PRESET_CHARACTER_IDS.FHC;
  if (clean.includes('ciro')) return PRESET_CHARACTER_IDS.CIRO_GOMES;
  if (clean.includes('alckmin')) return PRESET_CHARACTER_IDS.ALCKMIN;
  if (clean.includes('pacheco')) return PRESET_CHARACTER_IDS.PACHECO;
  if (clean.includes('lira')) return PRESET_CHARACTER_IDS.LIRA;
  if (clean.includes('barroso')) return PRESET_CHARACTER_IDS.BARROSO;
  if (clean.includes('moraes')) return PRESET_CHARACTER_IDS.MORAES;
  if (clean.includes('gonet')) return PRESET_CHARACTER_IDS.GONET;

  return null;
}

/**
 * Resolve e garante um characterId estritamente numérico para qualquer entidade de personagem.
 */
export function resolveNumericCharacterId(entity: any, fallbackName?: string): number {
  if (entity && typeof entity.characterId === 'number' && entity.characterId > 0) {
    return entity.characterId;
  }

  const nameToCheck = entity?.nome || entity?.name || fallbackName;
  const presetId = getPresetCharacterIdByName(nameToCheck);
  if (presetId) {
    return presetId;
  }

  // Tenta extrair dígitos de IDs do tipo 'dep_204379' ou 'sup_21045'
  if (entity?.id && typeof entity.id === 'string') {
    const matchedDigits = entity.id.match(/\d+/);
    if (matchedDigits && matchedDigits[0]) {
      const parsed = parseInt(matchedDigits[0], 10);
      if (parsed > 0) {
        return parsed;
      }
    }
  }

  return getNextCharacterId();
}

/**
 * Retorna o nome formatado de um personagem histórico pelo ID
 */
export function getCharacterNameById(id: number): string | null {
  const profile = PRESET_CHARACTERS_REGISTRY[id];
  return profile ? profile.nome : null;
}

/**
 * Percorre todas as entidades do GameState e garante a integridade de seus characterIds numéricos
 */
export function syncAllNumericCharacterIds(state: any): void {
  if (!state) return;

  if (state.presidente) {
    state.presidente.characterId = resolveNumericCharacterId(state.presidente, state.presidente.nome);
  }

  if (state.pgr) {
    state.pgr.characterId = resolveNumericCharacterId(state.pgr, state.pgr.nome || 'Paulo Gonet');
  }

  if (Array.isArray(state.deputados)) {
    state.deputados.forEach((d: any) => {
      d.characterId = resolveNumericCharacterId(d);
    });
  }

  if (Array.isArray(state.ministros)) {
    state.ministros.forEach((m: any) => {
      m.characterId = resolveNumericCharacterId(m, m.nome);
    });
  }

  if (Array.isArray(state.governadores)) {
    state.governadores.forEach((g: any) => {
      g.characterId = resolveNumericCharacterId(g, g.nome);
    });
  }

  if (state.stf && Array.isArray(state.stf.ministros)) {
    state.stf.ministros.forEach((j: any) => {
      j.characterId = resolveNumericCharacterId(j, j.nome);
    });
  }

  if (Array.isArray(state.bancoSuplentes)) {
    state.bancoSuplentes.forEach((s: any) => {
      s.characterId = resolveNumericCharacterId(s, s.nome);
    });
  }
}
