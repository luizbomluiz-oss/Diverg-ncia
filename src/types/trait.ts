/**
 * Trait & Conditional Office Modifiers Schema
 * Divergência 2.0 / Planalto Simulator
 * 
 * Dynamic trait system supporting base effects and conditional modifiers keyed by numeric Title IDs.
 */

import { TITLE_IDS } from './office';

export interface TraitModifierValues {
  aprovacaoGeral?: number;         // e.g. +5 (% ou pontos)
  popularidadeGeral?: number;      // e.g. +15 (% ou pontos)
  relacaoMercado?: number;         // e.g. -10 (% ou pontos)
  coesaBancada?: number;           // e.g. +10 (% ou pontos)
  governabilidade?: number;        // e.g. +8
  lealdadeBase?: number;           // e.g. +10
  riscoCorrupcao?: number;         // e.g. -5 ou +5
  articulacaoPolitica?: number;    // e.g. +12
  afinidadeGovernadores?: number;  // e.g. +10
  fidelidadePartidaria?: number;   // e.g. +10
  competenciaGestao?: number;      // e.g. +15
  segurancaPublica?: number;       // e.g. +20
  agroNegocio?: number;            // e.g. +20
  movimentosSociais?: number;      // e.g. +20
  [key: string]: number | undefined;
}

export interface TitleModifier {
  titleId: number;
  titleName?: string;
  description: string;
  modifiers: TraitModifierValues;
}

export interface TraitDefinition {
  id: string; // e.g. 'orador_populista', 'ruralista', 'tecnico', 'conservador', etc.
  name: string;
  category: 'politico' | 'ideologico' | 'setorial' | 'comportamental';
  icone: string;
  description: string;
  baseEffect: {
    description: string;
    modifiers: TraitModifierValues;
  };
  titleModifiers?: Partial<Record<number, TitleModifier>>;
  // Bússola Política & Personalidade Ideológica da Entidade (Invisível no jogo normal, visível e ajustável no Modo Debug)
  pontosAutoritarioLiberal?: number; // (+) Autoritário / (-) Liberal
  pontosEsquerdaDireita?: number;    // (+) Esquerda / (-) Direita
}

/**
 * Registro oficial de traços com efeitos base e modificadores dinâmicos por Cargo (Title ID)
 */
export const TRAITS_REGISTRY: Record<string, TraitDefinition> = {
  // Dedo-duro (Delator Premiado da PGR)
  dedo_duro: {
    id: 'dedo_duro',
    name: 'Dedo-duro',
    category: 'politico',
    icone: '🐀',
    description: 'Firmou acordo de delação premiada com o Ministério Público Federal para escapar da cadeia, entregando todo o esquema ilícito e seus cúmplices. Sofre repúdio generalizado no meio político.',
    baseEffect: {
      description: '-50 de Opinião Geral com toda a classe política e bancadas partidárias',
      modifiers: {
        opiniaoGeral: -50,
        aprovacaoGeral: -25
      }
    },
    titleModifiers: {
      [TITLE_IDS.TITLE_DEPUTY]: {
        titleId: TITLE_IDS.TITLE_DEPUTY,
        titleName: 'Deputado Federal',
        description: '-50 de Opinião com o Planalto e Bancadas; perda severa de capital de articulação',
        modifiers: {
          coesaBancada: -40,
          articulacaoPolitica: -30
        }
      },
      [TITLE_IDS.TITLE_MINISTER]: {
        titleId: TITLE_IDS.TITLE_MINISTER,
        titleName: 'Ministro de Estado',
        description: 'Excluído de investigações em troca de delação; repúdio unânime no parlamento',
        modifiers: {
          articulacaoPolitica: -40
        }
      }
    }
  },
  // 1. Orador Populista (Exemplo canônico da especificação)
  orador_populista: {
    id: 'orador_populista',
    name: 'Orador Populista',
    category: 'politico',
    icone: '📢',
    description: 'Magnetismo retórico e capacidade inata de inflamar as massas com discursos apaixonados.',
    baseEffect: {
      description: '+5% de Aprovação Base com o eleitorado geral',
      modifiers: {
        aprovacaoGeral: 5
      }
    },
    titleModifiers: {
      [TITLE_IDS.TITLE_DEPUTY]: {
        titleId: TITLE_IDS.TITLE_DEPUTY,
        titleName: 'Deputado Federal',
        description: '+10% Coesão de Bancada (Discursos na tribuna atraem a atenção nacional e alinham os pares)',
        modifiers: {
          coesaBancada: 10,
          articulacaoPolitica: 5
        }
      },
      [TITLE_IDS.TITLE_PRESIDENT]: {
        titleId: TITLE_IDS.TITLE_PRESIDENT,
        titleName: 'Presidente da República',
        description: '+15% Popularidade Geral, -10% Relação com Mercado (Comunicação direta com o povo sob desconfiança dos agentes financeiros)',
        modifiers: {
          popularidadeGeral: 15,
          relacaoMercado: -10
        }
      },
      [TITLE_IDS.TITLE_GOVERNOR]: {
        titleId: TITLE_IDS.TITLE_GOVERNOR,
        titleName: 'Governador de Estado',
        description: '+12% de Aprovação Estadual e +8% de Apoio de Prefeitos',
        modifiers: {
          popularidadeGeral: 12,
          afinidadeGovernadores: 8
        }
      },
      [TITLE_IDS.TITLE_MINISTER]: {
        titleId: TITLE_IDS.TITLE_MINISTER,
        titleName: 'Ministro de Estado',
        description: '+10% de Projeção Pública da Pasta, -5% de Articulação com a Fazenda',
        modifiers: {
          popularidadeGeral: 10,
          relacaoMercado: -5
        }
      }
    }
  },

  // Alias para 'populista'
  populista: {
    id: 'populista',
    name: 'Populista',
    category: 'politico',
    icone: '📢',
    description: 'Comunicação inflamada focada nas demandas populares e carisma de massas.',
    baseEffect: {
      description: '+5% de Aprovação Base',
      modifiers: {
        aprovacaoGeral: 5
      }
    },
    titleModifiers: {
      [TITLE_IDS.TITLE_DEPUTY]: {
        titleId: TITLE_IDS.TITLE_DEPUTY,
        titleName: 'Deputado Federal',
        description: '+10% Coesão de Bancada em votações emblemáticas',
        modifiers: {
          coesaBancada: 10
        }
      },
      [TITLE_IDS.TITLE_PRESIDENT]: {
        titleId: TITLE_IDS.TITLE_PRESIDENT,
        titleName: 'Presidente da República',
        description: '+15% Popularidade Geral, -10% Relação com Mercado',
        modifiers: {
          popularidadeGeral: 15,
          relacaoMercado: -10
        }
      }
    }
  },

  // 2. Ruralista / Agro
  ruralista: {
    id: 'ruralista',
    name: 'Ruralista',
    category: 'setorial',
    icone: '🌾',
    description: 'Vínculo orgânico com grandes produtores rurais, cooperativas e o agronegócio exportador.',
    baseEffect: {
      description: '+10% de Relação com o setor do Agronegócio',
      modifiers: {
        agroNegocio: 10
      }
    },
    titleModifiers: {
      [TITLE_IDS.TITLE_DEPUTY]: {
        titleId: TITLE_IDS.TITLE_DEPUTY,
        titleName: 'Deputado Federal',
        description: '+15% de Coesão da Bancada do Agronegócio (FPA) e mobilização rápida em matérias de licenciamento',
        modifiers: {
          coesaBancada: 15,
          agroNegocio: 10
        }
      },
      [TITLE_IDS.TITLE_PRESIDENT]: {
        titleId: TITLE_IDS.TITLE_PRESIDENT,
        titleName: 'Presidente da República',
        description: '+20% de Apoio do Agro, +10% em Superávit Comercial, -10% com Ambientalistas',
        modifiers: {
          agroNegocio: 20,
          relacaoMercado: 10,
          movimentosSociais: -10
        }
      },
      [TITLE_IDS.TITLE_GOVERNOR]: {
        titleId: TITLE_IDS.TITLE_GOVERNOR,
        titleName: 'Governador de Estado',
        description: '+15% de Apoio de Produtores Rurais e atração de investimentos logísticos',
        modifiers: {
          agroNegocio: 15,
          afinidadeGovernadores: 10
        }
      },
      [TITLE_IDS.TITLE_MINISTER]: {
        titleId: TITLE_IDS.TITLE_MINISTER,
        titleName: 'Ministro de Estado',
        description: '+25% de Eficiência em pastas do Campo (Agricultura/Pecuária)',
        modifiers: {
          competenciaGestao: 15,
          agroNegocio: 25
        }
      }
    }
  },

  // 3. Técnico
  tecnico: {
    id: 'tecnico',
    name: 'Técnico',
    category: 'comportamental',
    icone: '📊',
    description: 'Perfil de servidor de carreira, economista ou jurista focado em conformidade orçamentária e métricas frias.',
    baseEffect: {
      description: '+8% de Competência de Gestão e conformidade legal',
      modifiers: {
        competenciaGestao: 8
      }
    },
    titleModifiers: {
      [TITLE_IDS.TITLE_MINISTER]: {
        titleId: TITLE_IDS.TITLE_MINISTER,
        titleName: 'Ministro de Estado',
        description: '+20% Eficiência de Gestão Orçamentária e +10% Confiança do Mercado',
        modifiers: {
          competenciaGestao: 20,
          relacaoMercado: 10
        }
      },
      [TITLE_IDS.TITLE_DEPUTY]: {
        titleId: TITLE_IDS.TITLE_DEPUTY,
        titleName: 'Deputado Federal',
        description: '+15% de Influência e relatoria em Comissões Técnicas (CCJC, CFT)',
        modifiers: {
          competenciaGestao: 10,
          articulacaoPolitica: 8
        }
      },
      [TITLE_IDS.TITLE_PRESIDENT]: {
        titleId: TITLE_IDS.TITLE_PRESIDENT,
        titleName: 'Presidente da República',
        description: '+15% Credibilidade Fiscal e Confiança Internacional, -5% Articulação Fisiológica',
        modifiers: {
          relacaoMercado: 15,
          competenciaGestao: 15,
          governabilidade: -5
        }
      },
      [TITLE_IDS.TITLE_GOVERNOR]: {
        titleId: TITLE_IDS.TITLE_GOVERNOR,
        titleName: 'Governador de Estado',
        description: '+15% Rigor Fiscal Estadual e Capacidade de Pagamento (CAPAG)',
        modifiers: {
          competenciaGestao: 15,
          relacaoMercado: 10
        }
      }
    }
  },

  // 4. Centrão / Articulador Pragmático
  centrao: {
    id: 'centrao',
    name: 'Centrão',
    category: 'politico',
    icone: '🤝',
    description: 'Habilidade cirúrgica de negociação de emendas, espaços ministeriais e formação de maiorias legislativas.',
    baseEffect: {
      description: '+10% de Flexibilidade de Negociação e pragmatismo',
      modifiers: {
        articulacaoPolitica: 10
      }
    },
    titleModifiers: {
      [TITLE_IDS.TITLE_DEPUTY]: {
        titleId: TITLE_IDS.TITLE_DEPUTY,
        titleName: 'Deputado Federal',
        description: '+15% Eficiência na liberação de emendas e liderança de blocos partidários',
        modifiers: {
          articulacaoPolitica: 15,
          coesaBancada: 10
        }
      },
      [TITLE_IDS.TITLE_PRESIDENT]: {
        titleId: TITLE_IDS.TITLE_PRESIDENT,
        titleName: 'Presidente da República',
        description: '+20% Governabilidade Legislativa com o Congresso, +5% Risco de Fisiologismo',
        modifiers: {
          governabilidade: 20,
          lealdadeBase: 15,
          riscoCorrupcao: 5
        }
      },
      [TITLE_IDS.TITLE_MINISTER]: {
        titleId: TITLE_IDS.TITLE_MINISTER,
        titleName: 'Ministro de Estado',
        description: '+15% Blindagem Política contra convocação em CPIs no Congresso',
        modifiers: {
          governabilidade: 15,
          articulacaoPolitica: 12
        }
      }
    }
  },

  // 5. Conservador
  conservador: {
    id: 'conservador',
    name: 'Conservador',
    category: 'ideologico',
    icone: '🏛️',
    description: 'Defesa de valores tradicionais, segurança pública punitivista e princípios morais cristãos.',
    baseEffect: {
      description: '+8% de Alinhamento com eleitorado conservador e bancadas de direita',
      modifiers: {
        aprovacaoGeral: 4,
        fidelidadePartidaria: 8
      }
    },
    titleModifiers: {
      [TITLE_IDS.TITLE_DEPUTY]: {
        titleId: TITLE_IDS.TITLE_DEPUTY,
        titleName: 'Deputado Federal',
        description: '+12% Coesão na oposição a pautas de costumes e apoio a projetos de endurecimento penal',
        modifiers: {
          coesaBancada: 12,
          fidelidadePartidaria: 10
        }
      },
      [TITLE_IDS.TITLE_PRESIDENT]: {
        titleId: TITLE_IDS.TITLE_PRESIDENT,
        titleName: 'Presidente da República',
        description: '+15% Mobilização da Base Conservadora, -10% Relação com Oposição de Esquerda',
        modifiers: {
          popularidadeGeral: 10,
          lealdadeBase: 15
        }
      }
    }
  },

  // 6. Progressista
  progressista: {
    id: 'progressista',
    name: 'Progressista',
    category: 'ideologico',
    icone: '🌿',
    description: 'Compromisso com pautas socioambientais, direitos humanos, diversidade e combate à desigualdade.',
    baseEffect: {
      description: '+8% de Alinhamento com movimentos sociais, sindicatos e coletivos',
      modifiers: {
        movimentosSociais: 10
      }
    },
    titleModifiers: {
      [TITLE_IDS.TITLE_DEPUTY]: {
        titleId: TITLE_IDS.TITLE_DEPUTY,
        titleName: 'Deputado Federal',
        description: '+12% Coesão de Bancada em pautas de educação, saúde e direitos fundamentais',
        modifiers: {
          coesaBancada: 12,
          movimentosSociais: 10
        }
      },
      [TITLE_IDS.TITLE_PRESIDENT]: {
        titleId: TITLE_IDS.TITLE_PRESIDENT,
        titleName: 'Presidente da República',
        description: '+15% de Apoio em Políticas Sociais e Sustentabilidade, -8% com Bancadas Conservadoras',
        modifiers: {
          popularidadeGeral: 10,
          movimentosSociais: 15
        }
      },
      [TITLE_IDS.TITLE_MINISTER]: {
        titleId: TITLE_IDS.TITLE_MINISTER,
        titleName: 'Ministro de Estado',
        description: '+15% de Eficácia em Ministérios de Direitos Humanos, Igualdade, Meio Ambiente e Cultura',
        modifiers: {
          competenciaGestao: 12,
          movimentosSociais: 15
        }
      }
    }
  },

  // 7. Líder
  lider: {
    id: 'lider',
    name: 'Líder Natural',
    category: 'politico',
    icone: '⭐',
    description: 'Ascendência moral e política sobre seus correligionários, agindo como ponto focal de decisões coletivas.',
    baseEffect: {
      description: '+10% de Força Política e autoridade de liderança',
      modifiers: {
        articulacaoPolitica: 10
      }
    },
    titleModifiers: {
      [TITLE_IDS.TITLE_DEPUTY]: {
        titleId: TITLE_IDS.TITLE_DEPUTY,
        titleName: 'Deputado Federal',
        description: '+20% Arraste de Votos e disciplina na orientação de bancada',
        modifiers: {
          coesaBancada: 20,
          articulacaoPolitica: 15
        }
      },
      [TITLE_IDS.TITLE_PRESIDENT]: {
        titleId: TITLE_IDS.TITLE_PRESIDENT,
        titleName: 'Presidente da República',
        description: '+15% Governabilidade Geral e capacidade de mediação em crises agudas',
        modifiers: {
          governabilidade: 15,
          lealdadeBase: 12
        }
      },
      [TITLE_IDS.TITLE_GOVERNOR]: {
        titleId: TITLE_IDS.TITLE_GOVERNOR,
        titleName: 'Governador de Estado',
        description: '+15% de Liderança Federativa sobre prefeitos e deputados estaduais',
        modifiers: {
          afinidadeGovernadores: 15,
          articulacaoPolitica: 12
        }
      }
    }
  },

  // 8. Segurança Pública / Da Bala
  seguranca: {
    id: 'seguranca',
    name: 'Segurança & Ordem',
    category: 'setorial',
    icone: '🛡️',
    description: 'Voz ativa das polícias militares, civis, federais e defensores da tolerância zero contra o crime.',
    baseEffect: {
      description: '+10% de Apoio de Corporações de Segurança Pública',
      modifiers: {
        segurancaPublica: 10
      }
    },
    titleModifiers: {
      [TITLE_IDS.TITLE_DEPUTY]: {
        titleId: TITLE_IDS.TITLE_DEPUTY,
        titleName: 'Deputado Federal',
        description: '+15% de Liderança na Frente Parlamentar da Segurança Pública (Bancada da Bala)',
        modifiers: {
          coesaBancada: 15,
          segurancaPublica: 12
        }
      },
      [TITLE_IDS.TITLE_GOVERNOR]: {
        titleId: TITLE_IDS.TITLE_GOVERNOR,
        titleName: 'Governador de Estado',
        description: '+20% Eficácia nas Operações das Polícias Militares e Civis e Queda de Homicídios',
        modifiers: {
          segurancaPublica: 20,
          popularidadeGeral: 8
        }
      },
      [TITLE_IDS.TITLE_PRESIDENT]: {
        titleId: TITLE_IDS.TITLE_PRESIDENT,
        titleName: 'Presidente da República',
        description: '+12% Apoio da Classe Média e Defesa das Fronteiras Federais',
        modifiers: {
          popularidadeGeral: 10,
          segurancaPublica: 15
        }
      }
    }
  },

  // 9. Evangélico
  evangelico: {
    id: 'evangelico',
    name: 'Evangélico',
    category: 'setorial',
    icone: '⛪',
    description: 'Conexão com grandes ministérios pastorais e congregações religiosas em todo o território nacional.',
    baseEffect: {
      description: '+10% de Apoio de Lideranças Religiosas e igrejas',
      modifiers: {
        aprovacaoGeral: 5,
        fidelidadePartidaria: 8
      }
    },
    titleModifiers: {
      [TITLE_IDS.TITLE_DEPUTY]: {
        titleId: TITLE_IDS.TITLE_DEPUTY,
        titleName: 'Deputado Federal',
        description: '+15% Coesão na Frente Parlamentar Evangélica (FPE) no Plenário',
        modifiers: {
          coesaBancada: 15,
          fidelidadePartidaria: 10
        }
      },
      [TITLE_IDS.TITLE_PRESIDENT]: {
        titleId: TITLE_IDS.TITLE_PRESIDENT,
        titleName: 'Presidente da República',
        description: '+15% Aprovação Popular de Comunidades Religiosas e igrejas',
        modifiers: {
          popularidadeGeral: 12,
          lealdadeBase: 10
        }
      }
    }
  },

  // 10. Sindicalista
  sindicalista: {
    id: 'sindicalista',
    name: 'Sindicalista',
    category: 'setorial',
    icone: '✊',
    description: 'Origem forjada em greves, negociações trabalhistas e representação de categorias de base.',
    baseEffect: {
      description: '+10% de Apoio de Centrais Sindicais e Federações de Trabalhadores',
      modifiers: {
        movimentosSociais: 12
      }
    },
    titleModifiers: {
      [TITLE_IDS.TITLE_PRESIDENT]: {
        titleId: TITLE_IDS.TITLE_PRESIDENT,
        titleName: 'Presidente da República',
        description: '+15% Pacificação de Greves, Apoio a Valorização do Salário Mínimo',
        modifiers: {
          popularidadeGeral: 10,
          movimentosSociais: 15
        }
      },
      [TITLE_IDS.TITLE_DEPUTY]: {
        titleId: TITLE_IDS.TITLE_DEPUTY,
        titleName: 'Deputado Federal',
        description: '+15% de Mobilização de Categorias de Servidores Públicos no Congresso',
        modifiers: {
          coesaBancada: 15,
          movimentosSociais: 12
        }
      }
    }
  },

  // 11. Liberal
  liberall: {
    id: 'liberall',
    name: 'Liberal Econômico',
    category: 'ideologico',
    icone: '📈',
    description: 'Defesa de privatizações, desregulamentação, austeridade fiscal e liberdade de mercado.',
    baseEffect: {
      description: '+10% de Confiança do Mercado Financeiro e investidores privados',
      modifiers: {
        relacaoMercado: 10
      }
    },
    titleModifiers: {
      [TITLE_IDS.TITLE_PRESIDENT]: {
        titleId: TITLE_IDS.TITLE_PRESIDENT,
        titleName: 'Presidente da República',
        description: '+15% Confiança do Mercado Financeiro, -5% Tolerância de Servidores Públicos',
        modifiers: {
          relacaoMercado: 15,
          movimentosSociais: -5
        }
      },
      [TITLE_IDS.TITLE_MINISTER]: {
        titleId: TITLE_IDS.TITLE_MINISTER,
        titleName: 'Ministro de Estado',
        description: '+20% Credibilidade Internacional em pastas da Economia, Fazenda e Planejamento',
        modifiers: {
          relacaoMercado: 20,
          competenciaGestao: 12
        }
      },
      [TITLE_IDS.TITLE_GOVERNOR]: {
        titleId: TITLE_IDS.TITLE_GOVERNOR,
        titleName: 'Governador de Estado',
        description: '+15% de Atração de Investimentos Privados e desestatizações estaduais',
        modifiers: {
          relacaoMercado: 15,
          afinidadeGovernadores: 8
        }
      }
    }
  },

  // 12. Desenvolvimentista
  desenvolvimentista: {
    id: 'desenvolvimentista',
    name: 'Desenvolvimentista',
    category: 'ideologico',
    icone: '🏗️',
    description: 'Aposta em investimentos públicos estatais, crédito subsidiado e grandes obras de infraestrutura.',
    baseEffect: {
      description: '+8% de Estímulo à Construção Civil e Obras Públicas',
      modifiers: {
        popularidadeGeral: 5,
        competenciaGestao: 6
      }
    },
    titleModifiers: {
      [TITLE_IDS.TITLE_PRESIDENT]: {
        titleId: TITLE_IDS.TITLE_PRESIDENT,
        titleName: 'Presidente da República',
        description: '+12% de Crescimento do PIB por Obras Federais (PAC), +5% Pressão na Dívida Pública',
        modifiers: {
          popularidadeGeral: 12,
          relacaoMercado: -5
        }
      },
      [TITLE_IDS.TITLE_MINISTER]: {
        titleId: TITLE_IDS.TITLE_MINISTER,
        titleName: 'Ministro de Estado',
        description: '+18% Agilidade na Execução em Ministérios de Infraestrutura, Cidades, Portos e Minas',
        modifiers: {
          competenciaGestao: 15,
          articulacaoPolitica: 10
        }
      }
    }
  },

  // 13. Popular
  popular: {
    id: 'popular',
    name: 'Carisma Popular',
    category: 'comportamental',
    icone: '🌟',
    description: 'Simpatia do público espontânea, apelo televisivo e presença contagiante em comícios.',
    baseEffect: {
      description: '+8% de Reconhecimento Positivo do eleitorado',
      modifiers: {
        aprovacaoGeral: 8
      }
    },
    titleModifiers: {
      [TITLE_IDS.TITLE_PRESIDENT]: {
        titleId: TITLE_IDS.TITLE_PRESIDENT,
        titleName: 'Presidente da República',
        description: '+15% de Popularidade Geral em Pesquisas de Opinião e amortecimento de crises',
        modifiers: {
          popularidadeGeral: 15
        }
      },
      [TITLE_IDS.TITLE_DEPUTY]: {
        titleId: TITLE_IDS.TITLE_DEPUTY,
        titleName: 'Deputado Federal',
        description: '+10% Puxador de Votos na legenda partidária',
        modifiers: {
          coesaBancada: 8,
          aprovacaoGeral: 10
        }
      }
    }
  },

  // 14. Impopular
  impopular: {
    id: 'impopular',
    name: 'Controverso / Desgastado',
    category: 'comportamental',
    icone: '⚡',
    description: 'Figura polêmica, com alta rejeição em pesquisas, mas disposta a pagar custos de impopularidade.',
    baseEffect: {
      description: '-8% de Carisma Eleitoral, porém imune a chantagens de curto prazo',
      modifiers: {
        aprovacaoGeral: -8
      }
    },
    titleModifiers: {
      [TITLE_IDS.TITLE_PRESIDENT]: {
        titleId: TITLE_IDS.TITLE_PRESIDENT,
        titleName: 'Presidente da República',
        description: '-10% de Tolerância da Opinião Pública a reformas impopulares',
        modifiers: {
          popularidadeGeral: -10,
          governabilidade: -5
        }
      }
    }
  }
};

/**
 * Normaliza uma string de trait para buscar no registro
 */
export function normalizeTraitId(trait: string): string {
  if (!trait) return '';
  return trait
    .toLowerCase()
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '_')
    .replace(/_+/g, '_');
}

/**
 * Retorna a definição completa de um traço pelo ID ou nome
 */
export function getTraitDefinition(traitKey: string): TraitDefinition {
  const normKey = normalizeTraitId(traitKey);

  if (TRAITS_REGISTRY[normKey]) {
    return TRAITS_REGISTRY[normKey];
  }

  // Se não encontrar exato, tenta mapear por aliases comuns
  if (normKey.includes('orador') || normKey.includes('populis')) {
    return TRAITS_REGISTRY['orador_populista'];
  }
  if (normKey.includes('agro') || normKey.includes('rural')) {
    return TRAITS_REGISTRY['ruralista'];
  }
  if (normKey.includes('tecnic') || normKey.includes('gestor')) {
    return TRAITS_REGISTRY['tecnico'];
  }
  if (normKey.includes('centrao') || normKey.includes('fisiolog')) {
    return TRAITS_REGISTRY['centrao'];
  }
  if (normKey.includes('conservad')) {
    return TRAITS_REGISTRY['conservador'];
  }
  if (normKey.includes('progress') || normKey.includes('social')) {
    return TRAITS_REGISTRY['progressista'];
  }
  if (normKey.includes('lider')) {
    return TRAITS_REGISTRY['lider'];
  }
  if (normKey.includes('segur') || normKey.includes('bala') || normKey.includes('militar')) {
    return TRAITS_REGISTRY['seguranca'];
  }
  if (normKey.includes('evang') || normKey.includes('igreja') || normKey.includes('pastor')) {
    return TRAITS_REGISTRY['evangelico'];
  }
  if (normKey.includes('sindic') || normKey.includes('trabalh')) {
    return TRAITS_REGISTRY['sindicalista'];
  }
  if (normKey.includes('liber') || normKey.includes('mercado')) {
    return TRAITS_REGISTRY['liberall'];
  }
  if (normKey.includes('desenvolv') || normKey.includes('obras')) {
    return TRAITS_REGISTRY['desenvolvimentista'];
  }
  if (normKey.includes('dedo') || normKey.includes('delat') || normKey.includes('traidor')) {
    return TRAITS_REGISTRY['dedo_duro'];
  }

  // Trait genérico procedural
  return {
    id: normKey,
    name: traitKey.charAt(0).toUpperCase() + traitKey.slice(1),
    category: 'politico',
    icone: '🏷️',
    description: `Característica política: ${traitKey}.`,
    baseEffect: {
      description: `+3% de Impacto Institucional em sua área de atuação`,
      modifiers: {
        aprovacaoGeral: 3
      }
    }
  };
}
