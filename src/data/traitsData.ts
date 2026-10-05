// src/data/traitsData.ts
import { Trait } from '../types/character';
import customTraitsJson from './customTraits.json';

/**
 * Mapeamento de Traits Incompatíveis (Polaridades Mutuamente Exclusivas)
 */
export const CONFLICTING_TRAITS: Record<string, string[]> = {
  unpopular: ['popular', 'charismatic'],
  popular: ['unpopular'],
  charismatic: ['unpopular'],

  corrupt: ['honest', 'ethical', 'incorruptible', 'honorable'],
  honest: ['corrupt'],
  ethical: ['corrupt'],
  incorruptible: ['corrupt'],
  honorable: ['corrupt', 'dishonorable'],
  dishonorable: ['honorable'],

  outsider: ['coronel', 'ex_deputy', 'ex_governor', 'ex_president', 'decano'],
  coronel: ['outsider'],
  ex_deputy: ['outsider'],
  ex_governor: ['outsider'],
  ex_president: ['outsider'],
  decano: ['outsider'],

  poor_articulator: ['great_articulator', 'orator', 'negotiator', 'master_orator', 'diplomat', 'conciliator'],
  great_articulator: ['poor_articulator'],
  orator: ['poor_articulator'],
  negotiator: ['poor_articulator'],
  master_orator: ['poor_articulator'],
  diplomat: ['poor_articulator'],
  conciliator: ['poor_articulator'],

  misogynist: ['progressive', 'feminist_ally', 'visionary'],
  progressive: ['misogynist', 'conservative', 'reactionary'],
  feminist_ally: ['misogynist'],
  visionary: ['misogynist'],
  conservative: ['progressive'],
  reactionary: ['progressive'],

  // Novos eixos antagônicos
  socialist: ['meritocratic', 'liberal'],
  meritocratic: ['socialist'],
  communist: ['fascist'],
  fascist: ['communist'],
  statist: ['anarcho_capitalist', 'liberal'],
  anarcho_capitalist: ['statist'],
  environmentalist: ['ruralist', 'developmentalist'],
  ruralist: ['environmentalist'],
  institutionalist: ['authoritarian', 'radical'],
  authoritarian: ['institutionalist'],
  austerity_focused: ['spendthrift', 'populist'],
  spendthrift: ['austerity_focused']
};

/**
 * Interface para os Pares de Traços Antagônicos Estruturados
 */
export interface AntagonisticTraitPair {
  id: string;
  eixo: 'Social & Político' | 'Econômico & Ideológico' | 'Governo & Método';
  traitA: {
    id: string;
    name: string;
    aliases: string[];
  };
  traitB: {
    id: string;
    name: string;
    aliases: string[];
  };
  penalty: number;
  label: string;
  description: string;
  extreme?: boolean;
}

/**
 * Registro Canônico dos Eixos Ideológicos e Traços Incompatíveis (Antagonismos)
 */
export const ANTAGONISTIC_TRAIT_PAIRS: AntagonisticTraitPair[] = [
  // --- EIXO SOCIAL & POLÍTICO ---
  {
    id: 'progressista_vs_conservador',
    eixo: 'Social & Político',
    traitA: {
      id: 'progressive',
      name: 'Progressista',
      aliases: ['progressive', 'progressista']
    },
    traitB: {
      id: 'conservative',
      name: 'Conservador',
      aliases: ['conservative', 'conservador', 'reactionary', 'stf_conservador']
    },
    penalty: -25,
    label: 'Progressista vs Conservador',
    description: 'Divergência profunda em pautas de costumes, direitos individuais e diversidade.'
  },
  {
    id: 'feminista_vs_machista',
    eixo: 'Social & Político',
    traitA: {
      id: 'feminist_ally',
      name: 'Feminista',
      aliases: ['feminist_ally', 'feminist', 'feminista']
    },
    traitB: {
      id: 'misogynist',
      name: 'Machista',
      aliases: ['misogynist', 'misogino', 'machista', 'patriarchal']
    },
    penalty: -30,
    label: 'Feminista vs Machista',
    description: 'Incompatibilidade frontal sobre equidade de gênero, representatividade e pautas femininas.'
  },
  {
    id: 'globalista_vs_nacionalista',
    eixo: 'Social & Político',
    traitA: {
      id: 'diplomat',
      name: 'Globalista',
      aliases: ['diplomat', 'globalist', 'globalista', 'internacionalista']
    },
    traitB: {
      id: 'nationalist',
      name: 'Nacionalista',
      aliases: ['nationalist', 'nacionalista']
    },
    penalty: -20,
    label: 'Globalista vs Nacionalista',
    description: 'Conflito entre integração multilateral, tratados externos e soberania nacional protecionista.'
  },
  {
    id: 'ambientalista_vs_ruralista',
    eixo: 'Social & Político',
    traitA: {
      id: 'environmentalist',
      name: 'Ambientalista',
      aliases: ['environmentalist', 'ecologista', 'ambientalista']
    },
    traitB: {
      id: 'ruralist',
      name: 'Desenvolvimentista / Ruralista',
      aliases: ['ruralist', 'ruralista', 'developmentalist', 'desenvolvimentista', 'agronegocio', 'agro_negocio']
    },
    penalty: -20,
    label: 'Ambientalista vs Desenvolvimentista / Ruralista',
    description: 'Choque direto entre preservação ambiental/demarcação ecológica e expansão do agronegócio.'
  },

  // --- EIXO ECONÔMICO & IDEOLÓGICO RADICAIS ---
  {
    id: 'socialista_vs_meritocratico',
    eixo: 'Econômico & Ideológico',
    traitA: {
      id: 'socialist',
      name: 'Socialista',
      aliases: ['socialist', 'socialista', 'sindicalista', 'unionist']
    },
    traitB: {
      id: 'meritocratic',
      name: 'Meritocrático / Liberal',
      aliases: ['meritocratic', 'meritocratico', 'liberal', 'businessman']
    },
    penalty: -25,
    label: 'Socialista vs Meritocrático / Liberal',
    description: 'Oposição entre redistribuição de renda/estatização e livre iniciativa/meritocracia.'
  },
  {
    id: 'comunista_vs_fascista',
    eixo: 'Econômico & Ideológico',
    traitA: {
      id: 'communist',
      name: 'Comunista',
      aliases: ['communist', 'comunista', 'extrema_esquerda']
    },
    traitB: {
      id: 'fascist',
      name: 'Fascista',
      aliases: ['fascist', 'fascista', 'extrema_direita', 'reactionary_extreme']
    },
    penalty: -50,
    label: 'Comunista vs Fascista',
    description: 'Conflito extremo e irreconciliável entre eixos ideológicos totalitários opostos.',
    extreme: true
  },
  {
    id: 'estatista_vs_anarcocapitalista',
    eixo: 'Econômico & Ideológico',
    traitA: {
      id: 'statist',
      name: 'Estatista / Intervencionista',
      aliases: ['statist', 'estatista', 'interventionist', 'intervencionista']
    },
    traitB: {
      id: 'anarcho_capitalist',
      name: 'Anarcocapitalista / Privatista',
      aliases: ['anarcho_capitalist', 'anarcocapitalista', 'privatist', 'privatista', 'libertarian', 'libertario']
    },
    penalty: -30,
    label: 'Estatista / Intervencionista vs Anarcocapitalista / Privatista',
    description: 'Divergência sobre o tamanho do Estado, estatais e regulação econômica.'
  },
  {
    id: 'austeridade_vs_gastador',
    eixo: 'Econômico & Ideológico',
    traitA: {
      id: 'austerity_focused',
      name: 'Austeridade / Fiscalista',
      aliases: ['austerity_focused', 'austerity', 'austero', 'fiscal_hawk', 'fiscalista']
    },
    traitB: {
      id: 'spendthrift',
      name: 'Gastador / Populista',
      aliases: ['spendthrift', 'spender', 'gastador', 'populist', 'populista', 'big_spender']
    },
    penalty: -20,
    label: 'Austeridade / Fiscalista vs Gastador / Populista',
    description: 'Atrito fiscal entre rigor orçamentário/teto de gastos e expansão de gastos públicos populares.'
  },

  // --- EIXO DE GOVERNO & MÉTODO ---
  {
    id: 'democrata_vs_autoritario',
    eixo: 'Governo & Método',
    traitA: {
      id: 'institutionalist',
      name: 'Democrata / Institucional',
      aliases: ['institutionalist', 'institucionalista', 'democrat', 'democrata', 'stf_constitucionalista']
    },
    traitB: {
      id: 'authoritarian',
      name: 'Autoritário / Golpista',
      aliases: ['authoritarian', 'autoritario', 'golpista', 'violent_past', 'radical']
    },
    penalty: -35,
    label: 'Democrata / Institucional vs Autoritário / Golpista',
    description: 'Repulsa recíproca entre respeito aos ritos constitucionais republicanos e arroubos autoritários.'
  },
  {
    id: 'outsider_vs_centrao',
    eixo: 'Governo & Método',
    traitA: {
      id: 'outsider',
      name: 'Anti-Sistema / Outsider',
      aliases: ['outsider', 'anti_establishment', 'anti_sistema']
    },
    traitB: {
      id: 'corruptible',
      name: 'Centrão / Fisiológico',
      aliases: ['centrao', 'corruptible', 'fisiologico', 'coronel', 'great_articulator']
    },
    penalty: -20,
    label: 'Anti-Sistema / Outsider vs Centrão / Fisiológico',
    description: 'Hostilidade entre o discurso anti-política e a prática tradicional de barganha de cargos e emendas.'
  }
];

/**
 * Mapeamento de Antagonismo entre Traits (Rejeição Política Mútua)
 */
export const TRAIT_ANTAGONISM: Record<string, string[]> = {
  conservative: ['progressive', 'secular', 'feminist_ally', 'socialist', 'communist'],
  liberal: ['statist', 'developmentalist', 'nationalist', 'socialist', 'communist'],
  anti_establishment: ['decano', 'institutionalist', 'great_articulator', 'coronel', 'corruptible'],
  security_focus: ['human_rights', 'progressive'],
  fiscal_hawk: ['developmentalist', 'populist', 'spendthrift'],
  evangelical: ['secular', 'progressive', 'feminist_ally'],
  progressive: ['conservative', 'reactionary', 'misogynist', 'fascist'],
  statist: ['liberal', 'fiscal_hawk', 'anarcho_capitalist', 'meritocratic'],
  developmentalist: ['liberal', 'fiscal_hawk', 'austerity_focused', 'environmentalist'],
  nationalist: ['liberal', 'diplomat'],
  decano: ['anti_establishment', 'outsider'],
  institutionalist: ['anti_establishment', 'outsider', 'radical', 'authoritarian', 'autoritario'],
  great_articulator: ['anti_establishment', 'outsider'],
  human_rights: ['security_focus', 'authoritarian', 'autoritario'],
  populist: ['fiscal_hawk', 'austerity_focused', 'technocrat'],
  secular: ['evangelical', 'conservative'],
  feminist_ally: ['misogynist', 'conservative'],
  misogynist: ['feminist_ally', 'progressive'],
  socialist: ['meritocratic', 'liberal', 'anarcho_capitalist', 'fascist'],
  meritocratic: ['socialist', 'communist', 'statist'],
  communist: ['fascist', 'meritocratic', 'liberal', 'anarcho_capitalist'],
  fascist: ['communist', 'socialist', 'progressive', 'institutionalist'],
  anarcho_capitalist: ['statist', 'socialist', 'communist'],
  environmentalist: ['ruralist', 'developmentalist'],
  ruralist: ['environmentalist'],
  authoritarian: ['institutionalist', 'human_rights'],
  outsider: ['coronel', 'corruptible', 'decano', 'great_articulator']
};

export const BUILTIN_TRAITS: Record<string, Trait> = {
  dedo_duro: {
    id: 'dedo_duro',
    name: 'Dedo-duro',
    category: 'personalidade',
    description: 'Firmou acordo de delação premiada com o Ministério Público Federal, entregando todos os envolvidos em troca de imunidade penal. Rejeitado e isolado por toda a classe política.',
    statModifiers: {
      integrity: -5,
      charisma: -3,
      articulation: -4,
      pragmatism: 3
    },
    icon: '🐀',
    effects: { congressOpinion: -50, popularSupport: -20 }
  },
  dynasty: {
    id: 'dynasty',
    name: 'Herdeiro Político',
    category: 'background',
    description: 'Membro de família consolidada na política. Possui forte capital eleitoral herdados da base familiar.',
    statModifiers: {
      articulation: 3,
      pragmatism: 2,
      charisma: 1,
      integrity: -2
    },
    icon: '👑',
    effects: { popularSupport: 10, congressOpinion: 10 }
  },
  security_focus: {
    id: 'security_focus',
    name: 'Pauta de Segurança',
    category: 'ideologia',
    description: 'Foco absoluto em segurança pública, alinhado a pautas policiais e combate ao crime organizado.',
    statModifiers: {
      strategy: 3,
      pragmatism: 3,
      articulation: -2
    },
    icon: '🛡️',
    effects: { popularSupport: 15, stfOpinion: -10 }
  },
  conservative: {
    id: 'conservative',
    name: 'Conservador',
    category: 'ideologia',
    description: 'Forte apelo com o eleitorado conservador e religioso, mas enfrenta alta rejeição da oposição.',
    statModifiers: {
      charisma: 3,
      articulation: 1,
      integrity: -1
    },
    icon: '✝️',
    effects: { popularSupport: 10, congressOpinion: 10 }
  },
  liberal: {
    id: 'liberal',
    name: 'Liberal na Economia',
    category: 'ideologia',
    description: 'Defende o livre mercado, desregulamentação, privatizações e corte de gastos públicos.',
    statModifiers: {
      management: 3,
      pragmatism: 2,
      charisma: -1
    },
    icon: '🗽',
    effects: { marketConfidence: 15, popularSupport: -5 }
  },
  charismatic: {
    id: 'charismatic',
    name: 'Carismático',
    category: 'personalidade',
    description: 'Possui facilidade natural de se conectar com as massas através da fala.',
    statModifiers: {
      charisma: 4,
      management: -1
    },
    extraEffects: {
      crisisResilience: 15
    },
    effects: { popularSupport: 15, congressOpinion: 0 }
  },
  pessimistic: {
    id: 'pessimistic',
    name: 'Pessimista',
    category: 'personalidade',
    description: 'Sempre espera o pior cenário, preparando-se melhor para imprevistos.',
    statModifiers: {
      management: 2,
      charisma: -1
    },
    extraEffects: {
      crisisResilience: 15
    },
    effects: { crisisResilience: 15, popularSupport: -10 }
  },
  honorable: {
    id: 'honorable',
    name: 'Honrado',
    category: 'etica',
    description: 'Recusa-se a jogar limpo através de esquemas escusos.',
    statModifiers: {
      integrity: 5,
      articulation: -2
    },
    extraEffects: {
      amendmentCostMult: 1.25,
      scandalResistance: 90
    },
    effects: { stfOpinion: 20, marketConfidence: 10, amendmentCostMult: 1.25 }
  },
  dishonorable: {
    id: 'dishonorable',
    name: 'Desonroso',
    category: 'etica',
    description: 'Usa qualquer meio necessário para alcançar governabilidade.',
    statModifiers: {
      integrity: -5,
      articulation: 2
    },
    extraEffects: {
      amendmentCostMult: 0.70,
      impeachmentRiskMult: 1.15
    },
    effects: { amendmentCostMult: 0.70, stfOpinion: -15, impeachmentRisk: 1.15 }
  },
  centralizer: {
    id: 'centralizer',
    name: 'Centralizador',
    category: 'gestao',
    description: 'Prefere concentrar decisões no gabinete presidencial.',
    statModifiers: {
      management: 3,
      articulation: -2
    },
    extraEffects: {
      crisisResilience: 10
    },
    effects: { congressOpinion: -15 }
  },
  populist: {
    id: 'populist',
    name: 'Populista',
    category: 'ideologia',
    description: 'Foca em medidas imediatas que agradam a opinião pública.',
    statModifiers: {
      charisma: 4,
      management: -2
    },
    extraEffects: {
      crisisResilience: 10
    },
    effects: { popularSupport: 25, marketConfidence: -15 }
  },
  technocrat: {
    id: 'technocrat',
    name: 'Tecno-burocrata',
    category: 'gestao',
    description: 'Prioriza métricas econômicas e eficiência técnica sobre acordos partidários.',
    statModifiers: {
      management: 5,
      charisma: -3
    },
    extraEffects: {
      scandalResistance: -10
    },
    effects: { marketConfidence: 15, congressOpinion: -15 }
  },
  conciliator: {
    id: 'conciliator',
    name: 'Conciliador',
    category: 'gestao',
    description: 'Busca o diálogo e o consenso com todas as forças políticas.',
    statModifiers: {
      articulation: 4,
      integrity: -1
    },
    extraEffects: {
      amendmentCostMult: 0.90
    },
    effects: { congressOpinion: 15 }
  },
  inflexible: {
    id: 'inflexible',
    name: 'Inflexível',
    category: 'personalidade',
    description: 'Não cede a barganhas ou pressões externas.',
    statModifiers: {
      integrity: 3,
      articulation: -3
    },
    extraEffects: {
      crisisResilience: 20
    },
    effects: { crisisResilience: 20, congressOpinion: -15 }
  },
  austerity_focused: {
    id: 'austerity_focused',
    name: 'Austero',
    category: 'gestao',
    description: 'Focado no corte de gastos e equilíbrio das contas públicas.',
    statModifiers: {
      management: 4,
      charisma: -2
    },
    extraEffects: {},
    effects: { popularSupport: -10 }
  },
  pragmatic: {
    id: 'pragmatic',
    name: 'Pragmático',
    category: 'personalidade',
    description: 'Adapta-se ao cenário político atual sem se apegar a dogmas.',
    statModifiers: {
      articulation: 3,
      integrity: -2
    },
    extraEffects: {
      amendmentCostMult: 0.85
    },
    effects: { amendmentCostMult: 0.85, congressOpinion: 10 }
  },
  spendthrift: {
    id: 'spendthrift',
    name: 'Gastador',
    category: 'gestao',
    description: 'Acredita que o motor da economia é o investimento estatal agressivo.',
    statModifiers: {
      charisma: 2,
      management: -2
    },
    extraEffects: {
      amendmentCostMult: 0.90
    },
    effects: { popularSupport: 15, marketConfidence: -10 }
  },
  master_orator: {
    id: 'master_orator',
    name: 'Orador Nato',
    category: 'personalidade',
    description: 'Domina técnicas de comunicação que reverter a opinião pública.',
    statModifiers: {
      charisma: 5
    },
    extraEffects: {
      crisisResilience: 20
    },
    effects: { popularSupport: 20 }
  },
  radical: {
    id: 'radical',
    name: 'Radical',
    category: 'ideologia',
    description: 'Defende posições extremas que inflamam a militância mas afastam o centro.',
    statModifiers: {
      articulation: -4,
      charisma: 3
    },
    extraEffects: {
      impeachmentRiskMult: 1.25
    },
    effects: { congressOpinion: -20, stfOpinion: -10 }
  },
  paranoid: {
    id: 'paranoid',
    name: 'Paranoico',
    category: 'personalidade',
    description: 'Vê conspirações em todo canto, antecipando traições.',
    statModifiers: {
      integrity: 2,
      articulation: -2
    },
    extraEffects: {
      crisisResilience: 25,
      scandalResistance: 15
    },
    effects: { crisisResilience: 25, armedForcesOpinion: -10 }
  },
  nationalist: {
    id: 'nationalist',
    name: 'Nacionalista',
    category: 'ideologia',
    description: 'Prioriza interesses e soberania nacional acima do alinhamento externo.',
    statModifiers: {
      management: 1,
      articulation: -1
    },
    extraEffects: {},
    effects: { armedForcesOpinion: 15, marketConfidence: -10 }
  },
  diplomat: {
    id: 'diplomat',
    name: 'Globalista',
    category: 'ideologia',
    description: 'Focado em inserção internacional e atração de capital estrangeiro.',
    statModifiers: {
      articulation: 3,
      management: 2
    },
    extraEffects: {},
    effects: { marketConfidence: 15 }
  },
  corruptible: {
    id: 'corruptible',
    name: 'Fisiológico',
    category: 'etica',
    description: 'Distribui cargos e verbas sem restrições morais.',
    statModifiers: {
      articulation: 4,
      integrity: -6
    },
    extraEffects: {
      amendmentCostMult: 0.80,
      impeachmentRiskMult: 1.20
    },
    effects: { congressOpinion: 20, impeachmentRisk: 1.20 }
  },
  visionary: {
    id: 'visionary',
    name: 'Visionário',
    category: 'gestao',
    description: 'Planeja o país para as próximas décadas, ignorando custos imediatos.',
    statModifiers: {
      management: 3,
      articulation: -1
    },
    extraEffects: {
      amendmentCostMult: 1.15
    },
    effects: { amendmentCostMult: 1.15 }
  },
  reactionary: {
    id: 'reactionary',
    name: 'Conservador',
    category: 'ideologia',
    description: 'Alinhado com pautas tradicionais e setores conservadores.',
    statModifiers: {
      integrity: 1,
      articulation: -1
    },
    extraEffects: {},
    effects: { stfOpinion: -15 }
  },
  autoritario: {
    id: 'autoritario',
    name: 'Autoritário',
    category: 'personalidade',
    icon: '⚡',
    description: 'Postura centralizadora e punho de ferro com desdém por freios institucionais e negociações de bastidores.',
    statModifiers: {
      articulation: -3,
      pragmatism: -2,
      strategy: 2
    },
    extraEffects: {
      impeachmentRiskMult: 1.30
    },
    effects: { congressOpinion: -15, stfOpinion: -15, popularSupport: -5 }
  },
  infraestruturista: {
    id: 'infraestruturista',
    name: 'Infraestruturista',
    category: 'gestao',
    icon: '🛣️',
    description: 'Foco prioritário em investimentos pesados de infraestrutura, grandes obras, rodovias, ferrovias e portos.',
    statModifiers: {
      management: 3,
      strategy: 2,
      pragmatism: 2
    },
    extraEffects: {},
    effects: { popularSupport: 10, marketConfidence: 10 }
  },
  municipalista: {
    id: 'municipalista',
    name: 'Municipalista / Gestor Local',
    category: 'gestao',
    icon: '🏙️',
    description: 'Forte atuação voltada aos municípios, descentralização orçamentária e defesa incansável do pacto federativo.',
    statModifiers: {
      management: 3,
      articulation: 3,
      strategy: 1
    },
    extraEffects: {
      amendmentCostMult: 0.90
    },
    effects: { popularSupport: 10, congressOpinion: 10 }
  },
  decano: {
    id: 'decano',
    name: 'Decano / Experiente',
    category: 'background',
    icon: '👴',
    description: 'Décadas de vida pública e profundo conhecimento dos meandros do poder e da liturgia institucional.',
    statModifiers: {
      articulation: 4,
      strategy: 3,
      integrity: 1,
      charisma: 1
    },
    extraEffects: {
      crisisResilience: 15
    },
    effects: { congressOpinion: 15, stfOpinion: 10 }
  },
  negotiator: {
    id: 'negotiator',
    name: 'Habilidoso Negociador',
    category: 'personalidade',
    icon: '🤝',
    description: 'Capaz de costurar acordos improváveis nos bastidores, apaziguar tensões e construir maiorias sólidas.',
    statModifiers: {
      articulation: 5,
      pragmatism: 3,
      charisma: 2
    },
    extraEffects: {
      amendmentCostMult: 0.85
    },
    effects: { congressOpinion: 20 }
  },
  orador_nato: {
    id: 'orador_nato',
    name: 'Orador Nato',
    category: 'personalidade',
    icon: '📢',
    description: 'Domina a arte do discurso e técnicas de comunicação de massas que revertem crises de opinião pública.',
    statModifiers: {
      charisma: 5
    },
    extraEffects: {
      crisisResilience: 20
    },
    effects: { popularSupport: 20 }
  },

  // --- TRAÇOS DE HISTÓRICO / CARGOS ANTERIORES (category: 'background') ---
  ex_president: {
    id: 'ex_president',
    name: 'Ex-Presidente',
    category: 'background',
    icon: '🏛️',
    description: 'Já ocupou o Palácio do Planalto. Enorme peso político e trânsito internacional, mas atrai rejeição de opositores.',
    statModifiers: {
      charisma: 4,
      articulation: 3,
      integrity: -1
    },
    effects: { popularSupport: 10, congressOpinion: 15 }
  },
  ex_governor: {
    id: 'ex_governor',
    name: 'Ex-Governador',
    category: 'background',
    icon: '🏢',
    description: 'Comandou a máquina pública de um Estado. Ampla experiência administrativa e controle de caixa.',
    statModifiers: {
      management: 3,
      articulation: 2,
      strategy: 1
    },
    effects: { marketConfidence: 10, congressOpinion: 10 }
  },
  ex_deputy: {
    id: 'ex_deputy',
    name: 'Ex-Deputado / Decano',
    category: 'background',
    icon: '📜',
    description: 'Conhece cada corredor da Câmara dos Deputados. Mestre do regimento e do balcão de negociações.',
    statModifiers: {
      articulation: 3,
      pragmatism: 2,
      management: -1
    },
    effects: { congressOpinion: 15 }
  },

  // --- TRAÇOS NEGATIVOS E ESCÂNDALOS (category: 'dark') ---
  corrupt: {
    id: 'corrupt',
    name: 'Corrupto / Investigado',
    category: 'dark',
    icon: '💰',
    description: 'Acostumado a propinas e esquemas ilegais. Sabe operar nos bastidores, mas gera desgastes graves de imagem.',
    statModifiers: {
      integrity: -5,
      pragmatism: 3,
      articulation: 1
    },
    extraEffects: {
      scandalResistance: -30,
      impeachmentRiskMult: 1.30
    },
    effects: { popularSupport: -20, stfOpinion: -20 }
  },
  poor_articulator: {
    id: 'poor_articulator',
    name: 'Mau Articulador / Inábil',
    category: 'dark',
    icon: '🤐',
    description: 'Péssimo negociador. Troca os pés pelas mãos na hora de fechar acordos e irrita lideranças do Congresso.',
    statModifiers: {
      articulation: -4,
      strategy: -2
    },
    effects: { congressOpinion: -25 }
  },
  unpopular: {
    id: 'unpopular',
    name: 'Impopular / Rejeitado',
    category: 'dark',
    icon: '📉',
    description: 'Odiado pela opinião pública e redes sociais. Nomeá-lo custa aprovação imediata do governo.',
    statModifiers: {
      charisma: -4,
      articulation: -2
    },
    effects: { popularSupport: -30 }
  },
  misogynist: {
    id: 'misogynist',
    name: 'Misógino / Reacionário Execrável',
    category: 'dark',
    icon: '🚫',
    description: 'Histórico de declarações machistas e agressivas. Provoca forte reação negativa em bancadas feministas e na imprensa.',
    statModifiers: {
      charisma: -3,
      integrity: -3,
      articulation: -1
    },
    effects: { popularSupport: -20, congressOpinion: -15 }
  },
  violent_past: {
    id: 'violent_past',
    name: 'Passado Obscuro / Vinculado ao Crime',
    category: 'dark',
    icon: '☠️',
    description: 'Envolvido com milícias ou assassinatos políticos no passado. Causa pavor e repulsa, mas impõe respeito pelo medo.',
    statModifiers: {
      integrity: -5,
      charisma: -3,
      pragmatism: 4
    },
    extraEffects: {
      scandalResistance: -40,
      impeachmentRiskMult: 1.40
    },
    effects: { popularSupport: -25, stfOpinion: -30 }
  },

  // --- TRAÇOS DE PROFISSÃO (category: 'profession') ---
  lawyer: {
    id: 'lawyer',
    name: 'Advogado / Jurista',
    category: 'profession',
    icon: '⚖️',
    description: 'Especialista no rito legislativo e normas jurídicas.',
    statModifiers: {
      articulation: 3,
      strategy: 2,
      pragmatism: -1
    }
  },
  businessman: {
    id: 'businessman',
    name: 'Empresário / Gestor',
    category: 'profession',
    icon: '💼',
    description: 'Visão pragmática voltada à gestão privada e resultados imediatos.',
    statModifiers: {
      management: 4,
      pragmatism: 2,
      integrity: -1
    }
  },
  doctor: {
    id: 'doctor',
    name: 'Médico / Saúde',
    category: 'profession',
    icon: '🩺',
    description: 'Reconhecimento na área da saúde pública e apelo humano direto.',
    statModifiers: {
      charisma: 3,
      management: 1,
      articulation: 1
    }
  },
  ruralist: {
    id: 'ruralist',
    name: 'Produtor Rural / Agronegócio',
    category: 'profession',
    icon: '🌾',
    description: 'Representante do setor produtivo do agronegócio e desenvolvimento rural.',
    statModifiers: {
      management: 3,
      articulation: 2,
      strategy: -1
    }
  },
  military: {
    id: 'military',
    name: 'Militar / Segurança Pública',
    category: 'profession',
    icon: '🎖️',
    description: 'Origem na segurança pública e Forças Armadas com foco em ordem e estratégia.',
    statModifiers: {
      strategy: 3,
      integrity: 2,
      articulation: -2
    }
  },
  religious_leader: {
    id: 'religious_leader',
    name: 'Líder Religioso / Pastor',
    category: 'profession',
    icon: '📜',
    description: 'Capacidade de mobilização de fiéis e forte carisma de liderança comunitária.',
    statModifiers: {
      charisma: 4,
      articulation: 2,
      strategy: -2
    }
  },
  professor: {
    id: 'professor',
    name: 'Professor / Acadêmico',
    category: 'profession',
    icon: '🎓',
    description: 'Formação acadêmica sólida com foco em pesquisa, formulação e estratégia.',
    statModifiers: {
      strategy: 3,
      management: 2,
      articulation: -2
    }
  },
  magistrate: {
    id: 'magistrate',
    name: 'Magistrado / Ex-Juiz',
    category: 'profession',
    icon: '⚖️',
    description: 'Origem na Magistratura, com profundo rigor técnico-jurídico e atuação em investigações de grande repercussão.',
    statModifiers: {
      strategy: 3,
      management: 2,
      articulation: -1
    }
  },
  ex_magistrado: {
    id: 'ex_magistrado',
    name: 'Ex-Magistrado',
    category: 'profession',
    icon: '⚖️',
    description: 'Origem na Magistratura, com profundo rigor processual e reputação de independência jurídica.',
    statModifiers: {
      strategy: 3,
      management: 2,
      articulation: -1
    },
    effects: { stfOpinion: 15, congressOpinion: -5 }
  },
  sindicalista: {
    id: 'sindicalista',
    name: 'Sindicalista / Liderança Operária',
    category: 'origin',
    icon: '✊',
    description: 'Forjado no movimento operário e nas greves sindicais. Extraordinária oratória popular, capacidade de negociação e forte apelo com a base trabalhadora.',
    statModifiers: {
      articulation: 4,
      charisma: 4,
      strategy: 1,
      management: -1
    },
    effects: { popularSupport: 15, congressOpinion: 5 }
  },
  engenheiro_militar: {
    id: 'engenheiro_militar',
    name: 'Engenheiro Militar',
    category: 'origin',
    icon: '🏗️',
    description: 'Formação técnica de engenharia no Exército. Foco pragmático em grandes obras de infraestrutura, disciplina de entrega e rigor gerencial.',
    statModifiers: {
      management: 4,
      strategy: 3,
      articulation: -1
    },
    effects: { armedForcesOpinion: 15, marketConfidence: 10 }
  },
  anti_corruption: {
    id: 'anti_corruption',
    name: 'Pauta Anti-Corrupção',
    category: 'ideologia',
    icon: '🔍',
    description: 'Discurso público centrado no combate intransigente à corrupção e desvios éticos.',
    statModifiers: {
      integrity: 4,
      articulation: -1
    },
    effects: { popularSupport: 15, congressOpinion: -10 }
  },

  // --- TRAÇOS DE ORIGEM (category: 'origin') ---
  coronel: {
    id: 'coronel',
    name: 'Coronel Político',
    category: 'origin',
    icon: '🤠',
    description: 'Família tradicional na política regional. Domina os bastidores e arranjos locais, mas carrega vícios oligárquicos.',
    statModifiers: {
      articulation: 4,
      pragmatism: 3,
      integrity: -2
    }
  },
  outsider: {
    id: 'outsider',
    name: 'Outsider Anti-Sistema',
    category: 'origin',
    icon: '⚡',
    description: 'Surgiu fora da política tradicional. Forte apelo popular e discurso inflamado, mas sofre rejeição e inexperiência no Congresso.',
    statModifiers: {
      charisma: 4,
      integrity: 2,
      articulation: -4
    }
  },
  stf_left_nominee: {
    id: 'stf_left_nominee',
    name: 'Indicado pela Esquerda',
    category: 'background',
    icon: '⚖️',
    description: 'Nomeado para o STF por um governo de viés progressista ou de esquerda. Costuma manter diálogo aberto com tais setores.',
    statModifiers: { integrity: 1, strategy: 1 }
  },
  stf_center_nominee: {
    id: 'stf_center_nominee',
    name: 'Indicado pelo Centro',
    category: 'background',
    icon: '⚖️',
    description: 'Nomeado ao STF por um governo de coalizão de centro. Tende a adotar posições moderadas e de acomodação institucional.',
    statModifiers: { articulation: 1, pragmatism: 1 }
  },
  stf_right_nominee: {
    id: 'stf_right_nominee',
    name: 'Indicado pela Direita',
    category: 'background',
    icon: '⚖️',
    description: 'Nomeado ao STF por um governo conservador ou de direita. Alinhamento com ideias de liberdade econômica e ordem pública.',
    statModifiers: { management: 1, strategy: 1 }
  },
  stf_garantista: {
    id: 'stf_garantista',
    name: 'Garantista',
    category: 'ideologia',
    icon: '🛡️',
    description: 'Defende de forma intransigente as garantias individuais do réu, o devido processo legal e a presunção de inocência.',
    statModifiers: { integrity: 2, strategy: 1 }
  },
  stf_punitivista: {
    id: 'stf_punitivista',
    name: 'Punitivista',
    category: 'ideologia',
    icon: '⛓️',
    description: 'Defende o rigor penal e o combate firme à criminalidade organizada, com interpretações estritas da legislação penal.',
    statModifiers: { pragmatism: 2, strategy: 1 }
  },
  stf_constitucionalista: {
    id: 'stf_constitucionalista',
    name: 'Constitucionalista',
    category: 'ideologia',
    icon: '📕',
    description: 'Focado na interpretação literal ou dogmática da Constituição, zelando pela supremacia da Carta de 1988.',
    statModifiers: { integrity: 2, management: 1 }
  },
  stf_jurisprudente: {
    id: 'stf_jurisprudente',
    name: 'Jurisprudente',
    category: 'ideologia',
    icon: '📚',
    description: 'Preza pela estabilidade das decisões, respeito aos precedentes fixados e pela previsibilidade jurídica.',
    statModifiers: { management: 2, strategy: 1 }
  },
  stf_ativista_judicial: {
    id: 'stf_ativista_judicial',
    name: 'Ativista Judicial',
    category: 'ideologia',
    icon: '📣',
    description: 'Acredita que o STF deve intervir de forma transformadora na realidade social quando houver omissão de outros Poderes.',
    statModifiers: { articulation: 2, charisma: 1 }
  },
  stf_conservador: {
    id: 'stf_conservador',
    name: 'Conservador',
    category: 'ideologia',
    icon: '⛪',
    description: 'Interpreta as normas sob a ótica dos valores tradicionais e da proteção à segurança e ordem jurídica estabelecida.',
    statModifiers: { integrity: 2, strategy: 1 }
  },
  stf_geral_tecnico: {
    id: 'stf_geral_tecnico',
    name: 'Geral / Técnico',
    category: 'gestao',
    icon: '🔍',
    description: 'Atuação pragmática e legalista baseada em exegese estrita, despida de paixões políticas ou ideológicas.',
    statModifiers: { management: 2, pragmatism: 1 }
  },
  stf_ex_member: {
    id: 'stf_ex_member',
    name: 'Ex-Membro do STF',
    category: 'background',
    icon: '🏛️',
    description: 'Magistrado aposentado da Suprema Corte brasileira. Carrega prestígio intelectual incomensurável e influência acadêmica.',
    statModifiers: { strategy: 3, integrity: 2 }
  },
  stf_legado_institucional: {
    id: 'stf_legado_institucional',
    name: 'Legado do STF',
    category: 'background',
    icon: '👑',
    description: 'Deixou marca definitiva na história constitucional do país, sendo consultado informalmente por governos e tribunais.',
    statModifiers: { articulation: 2, charisma: 2 }
  },

  // --- TRAÇOS IDEOLÓGICOS E EIXOS POLÍTICOS EXPANDIDOS ---
  progressive: {
    id: 'progressive',
    name: 'Progressista',
    category: 'ideologia',
    icon: '🌈',
    description: 'Defensor de pautas de direitos humanos, diversidade, igualdade social e liberdades individuais modernas.',
    statModifiers: {
      charisma: 3,
      articulation: 2,
      integrity: 1
    },
    effects: { popularSupport: 10, stfOpinion: 10 }
  },
  feminist_ally: {
    id: 'feminist_ally',
    name: 'Feminista',
    category: 'ideologia',
    icon: '♀️',
    description: 'Compromisso com a equidade de gênero, combate à violência contra a mulher e representatividade feminina.',
    statModifiers: {
      charisma: 3,
      integrity: 2,
      articulation: 1
    },
    effects: { popularSupport: 15, congressOpinion: -5 }
  },
  environmentalist: {
    id: 'environmentalist',
    name: 'Ambientalista',
    category: 'ideologia',
    icon: '🌱',
    description: 'Prioridade absoluta na preservação de biomas, combate ao desmatamento e transição ecológica.',
    statModifiers: {
      integrity: 4,
      strategy: 2,
      management: -1
    },
    effects: { popularSupport: 10, marketConfidence: -10 }
  },
  socialist: {
    id: 'socialist',
    name: 'Socialista',
    category: 'ideologia',
    icon: '🚩',
    description: 'Defesa da redistribuição de renda, fortalecimento de serviços públicos e papel social do Estado.',
    statModifiers: {
      articulation: 3,
      charisma: 3,
      management: -2
    },
    effects: { popularSupport: 15, marketConfidence: -20 }
  },
  meritocratic: {
    id: 'meritocratic',
    name: 'Meritocrático / Liberal',
    category: 'ideologia',
    icon: '📈',
    description: 'Crença no livre mercado, incentivo ao empreendedorismo privado e mérito individual.',
    statModifiers: {
      management: 4,
      pragmatism: 3,
      charisma: -1
    },
    effects: { marketConfidence: 20, popularSupport: -5 }
  },
  communist: {
    id: 'communist',
    name: 'Comunista',
    category: 'ideologia',
    icon: '☭',
    description: 'Radicalismo de esquerda com foco em estatização massiva e superação do modelo capitalista.',
    statModifiers: {
      integrity: 3,
      articulation: -3,
      strategy: 2
    },
    effects: { popularSupport: -10, marketConfidence: -35, congressOpinion: -25 }
  },
  teste: {
    id: "teste",
    name: "TESTE GLOBAL",
    category: "personalidade",
    icon: "🌟",
    description: "Traço de teste salvo em código-fonte direto",
    statModifiers: {"charisma":3},
    effects: {"popularSupport":5},
    extraEffects: {}
  },
  fascist: {
    id: 'fascist',
    name: 'Fascista',
    category: 'ideologia',
    icon: '𓌏▌',
    description: 'Ultrarradicalismo autoritário, nacionalismo extremado e aversão violenta à oposição democrática.',
    statModifiers: {
      strategy: 2,
      articulation: -4,
      integrity: -5
    },
    effects: { popularSupport: -20, stfOpinion: -35, congressOpinion: -30 }
  },
  statist: {
    id: 'statist',
    name: 'Estatista / Intervencionista',
    category: 'ideologia',
    icon: '🏭',
    description: 'Defende a soberania do Estado através de empresas públicas fortes, regulação e controle de setores estratégicos.',
    statModifiers: {
      management: 3,
      strategy: 2,
      pragmatism: 1
    },
    effects: { popularSupport: 10, marketConfidence: -15 }
  },
  anarcho_capitalist: {
    id: 'anarcho_capitalist',
    name: 'Anarcocapitalista / Privatista',
    category: 'ideologia',
    icon: '🪙',
    description: 'Aversão radical a impostos e à máquina pública, defendendo privatização total e desregulamentação irrestrita.',
    statModifiers: {
      management: 4,
      articulation: -3,
      pragmatism: -2
    },
    effects: { marketConfidence: 25, popularSupport: -15, congressOpinion: -20 }
  },
  institutionalist: {
    id: 'institutionalist',
    name: 'Democrata / Institucional',
    category: 'gestao',
    icon: '🏛️',
    description: 'Apego inegociável à separação dos poderes, aos ritos republicanos e à liturgia do cargo.',
    statModifiers: {
      integrity: 5,
      articulation: 3,
      strategy: 2
    },
    effects: { stfOpinion: 25, congressOpinion: 15 }
  },
  authoritarian: {
    id: 'authoritarian',
    name: 'Autoritário / Golpista',
    category: 'personalidade',
    icon: '⚡',
    description: 'Desdém por freios institucionais, propensão a arroubos de força e desrespeito ao Congresso e Judiciário.',
    statModifiers: {
      strategy: 3,
      articulation: -3,
      integrity: -4
    },
    effects: { stfOpinion: -25, congressOpinion: -20, popularSupport: -5 }
  },
  fiscal_hawk: {
    id: 'fiscal_hawk',
    name: 'Fiscalista / Falcão Fiscal',
    category: 'gestao',
    icon: '📉',
    description: 'Obsessão por superávit primário, corte rígido de despesas e estabilidade da dívida pública.',
    statModifiers: {
      management: 5,
      pragmatism: 2,
      charisma: -2
    },
    effects: { marketConfidence: 20, popularSupport: -10 }
  },
  anti_establishment: {
    id: 'anti_establishment',
    name: 'Anti-Sistema / Outsider',
    category: 'origin',
    icon: '🔥',
    description: 'Discurso inflamado contra a velha política, atraindo revolta popular e repulsa no parlamento.',
    statModifiers: {
      charisma: 4,
      integrity: 2,
      articulation: -4
    },
    effects: { popularSupport: 15, congressOpinion: -20 }
  }
};

/**
 * Traços iniciais do jogo base, unindo os traços nativos a quaisquer traços adicionados/modificados no repositório.
 * Desta forma, traços salvos ficam disponíveis nativamente para TODOS os jogadores que acessarem o site.
 */
export const INITIAL_TRAITS: Record<string, Trait> = {
  ...BUILTIN_TRAITS,
  ...((customTraitsJson as Record<string, Trait>) || {})
};
