import { Ideology, SpecialGroup, SocialClass } from '../types';

export interface IdeologyProfile {
  id: Ideology;
  nome: string;
  rotuloCurto: string;
  espectro: 'extrema_esquerda' | 'esquerda' | 'centro_esquerda' | 'centro' | 'centro_direita' | 'direita' | 'extrema_direita';
  cor: string;
  icone: string;
  descricao: string;
  buffs: string[];
  debuffs: string[];
  partidosCompativeis: string[]; // Lista de siglas/identificadores de partidos compatíveis
  espectroCoordenadas?: {
    economico: number; // -100 (Esquerda Coletivista) a +100 (Direita Livre Mercado)
    autoritario: number; // -100 (Libertário / Anti-Estado) a +100 (Autoritário / Totalitário)
  };
  impactoInicial: {
    classes?: Partial<Record<SocialClass, number>>;
    grupos?: Partial<Record<SpecialGroup, number>>;
    governabilidade?: number;
    stfHarmonia?: number;
    orcamento?: number;
    mercadoConfianca?: number;
  };
  efeitoMensalDescricao: string;
}

export interface ProfessionProfile {
  id: string;
  nome: string;
  icone: string;
  categoria: 'Política & Gestão' | 'Economia & Produção' | 'Segurança & Justiça' | 'Social & Acadêmico' | 'Comunicação & Diplomacia';
  descricao: string;
  buffs: string[];
  debuffs: string[];
  impactoInicial: {
    classes?: Partial<Record<SocialClass, number>>;
    grupos?: Partial<Record<SpecialGroup, number>>;
    governabilidade?: number;
    stfHarmonia?: number;
    orcamento?: number;
    mercadoConfianca?: number;
  };
  efeitoMensalDescricao: string;
}

export const IDEOLOGY_PROFILES: Record<Ideology, IdeologyProfile> = {
  extrema_esquerda: {
    id: 'extrema_esquerda',
    nome: 'Extrema-Esquerda / Socialista Radical',
    rotuloCurto: 'Extrema-Esquerda',
    espectro: 'extrema_esquerda',
    cor: '#991b1b',
    icone: '🚩',
    descricao: 'Defende a ruptura com o sistema financeiro, reforma agrária popular ampla, estatização de setores estratégicos e prioridade absoluta à classe trabalhadora.',
    buffs: [
      '✊ Blindagem Sindical: +40 de apoio inicial dos Sindicatos e +35 dos Operários.',
      '🥖 Justiça Distributiva: +20 de apoio da Classe D/E e +25 dos Professores.',
      '🚫 Imunidade a Greves: Quase imune a paralisações de categorias trabalhistas organizadas.'
    ],
    debuffs: [
      '📉 Pânico da Faria Lima: -35 no Mercado Financeiro e -30 com Empresários.',
      '🚜 Hostilidade do Agro & Militares: -30 com o Agronegócio e -20 com Militares.',
      '🏛️ Isolamento Parlamentar: -15 de governabilidade inicial no Congresso tradicional.'
    ],
    partidosCompativeis: ['PSOL / REDE', 'UP', 'PCB', 'PCO', 'PT'],
    impactoInicial: {
      classes: { classe_de: 20, classe_ab: -20 },
      grupos: {
        sindicatos: 40,
        operarios: 35,
        professores: 25,
        servidores: 20,
        mercado: -35,
        empresarios: -30,
        agro: -30,
        militares_seguranca: -20
      },
      governabilidade: -15,
      mercadoConfianca: -25
    },
    efeitoMensalDescricao: 'Forte mobilização operária e sindical nas ruas, mas pressão incessante do mercado financeiro e resistência dura do agronegócio.'
  },

  esquerda: {
    id: 'esquerda',
    nome: 'Desenvolvimentista / Trabalhista de Esquerda',
    rotuloCurto: 'Esquerda Trabalhista',
    espectro: 'esquerda',
    cor: '#dc2626',
    icone: '✊',
    descricao: 'Defende o Estado indutor do crescimento econômico, obras públicas estruturantes (PAC), valorização real do salário mínimo e fortalecimento de estatais.',
    buffs: [
      '👥 Base Social Popular: +25 na Classe D/E, +30 com Sindicatos e +25 com Operários.',
      '📚 Apoio do Funcionalismo: +20 com Professores e Servidores Públicos.',
      '🏗️ Estímulo ao Emprego: Aceleração na criação de vagas formais para a base da pirâmide.'
    ],
    debuffs: [
      '📉 Desconfiança Fiscal: -20 no Mercado Financeiro e -15 com Empresários.',
      '🌾 Fricção com o Agro: -15 de afinidade com a Bancada Ruralista.',
      '💸 Pressão Orçamentária: Maior cobrança por reajustes de servidores e benefícios sociais.'
    ],
    partidosCompativeis: ['PT', 'PDT', 'PSB', 'PSOL / REDE', 'Avante'],
    impactoInicial: {
      classes: { classe_de: 25, classe_c: 5, classe_ab: -15 },
      grupos: {
        sindicatos: 30,
        operarios: 25,
        professores: 20,
        servidores: 15,
        mercado: -20,
        empresarios: -15,
        agro: -15
      },
      governabilidade: 0,
      mercadoConfianca: -15
    },
    efeitoMensalDescricao: 'Aumentos de salário mínimo geram grande apoio popular nas classes D/E, mas exigem equilíbrio orçamentário constante para não disparar inflação.'
  },

  social_democrata: {
    id: 'social_democrata',
    nome: 'Social-Democrata / Progressista Moderado',
    rotuloCurto: 'Social-Democrata',
    espectro: 'centro_esquerda',
    cor: '#ea580c',
    icone: '🌹',
    descricao: 'Concilia economia de mercado com robusta rede de proteção social (Bolsa Família, SUS), responsabilidade social com diálogo federativo e inovação sustentável.',
    buffs: [
      '⚖️ Amplo Diálogo Social: +15 na Classe C, +15 na Classe D/E e +10 com Advogados.',
      '🏛️ Equilíbrio Institucional: +10 de Harmonia com o STF e trânsito fácil com governadores.',
      '🤝 Frente Ampla: Facilidade para articular coalizões com o Centro Democrático.'
    ],
    debuffs: [
      '⚡ Fogo Cruzado: Criticado pela esquerda por concessões e pela direita por gastos públicos.',
      '📊 Cobrança do Teto Fiscal: Dificuldade permanente em fechar as contas do Orçamento Geral.',
      '🚜 Cautela com o Campo: Relação moderada, porém sem entusiasmo do Agronegócio.'
    ],
    partidosCompativeis: ['PT', 'PSB', 'PDT', 'PSD', 'PSDB / CIDADANIA', 'REDE'],
    impactoInicial: {
      classes: { classe_c: 15, classe_de: 15, classe_ab: -5 },
      grupos: {
        professores: 15,
        advogados: 10,
        servidores: 10,
        operarios: 15,
        sindicatos: 15,
        mercado: -5,
        empresarios: 0
      },
      governabilidade: 5,
      stfHarmonia: 10
    },
    efeitoMensalDescricao: 'Estabilidade política moderada e boa aceitação popular, exigindo constante mediação entre metas fiscais e demandas sociais.'
  },

  centro: {
    id: 'centro',
    nome: 'Centro Pragmático / Governabilidade',
    rotuloCurto: 'Centro Democrático',
    espectro: 'centro',
    cor: '#16a34a',
    icone: '⚖️',
    descricao: 'Focado em estabilidade governamental, pacto federativo, moderação institucional, reformas graduais e ampla acomodação das bancadas do Congresso Nacional.',
    buffs: [
      '🏛️ Governabilidade Recorde: +25 de relação com a Câmara dos Deputados e Senado.',
      '🤝 Pacificação Institucional: +15 de harmonia com o STF e baixíssimo risco de CPIs iniciais.',
      '🏙️ Força Municipalista: +15 na Classe C e aprovação sólida com governadores de estado.'
    ],
    debuffs: [
      '💼 Custo Fisiológico: Exigência voraz de emendas e ministérios de grande orçamento pelo Centrão.',
      '📢 Falta de Militância Orgânica: Menor mobilização popular nas ruas e redes em momentos de crise.',
      '📉 Risco de Desvios: Maior presença de indicados políticos requer vigilância estrita contra corrupção.'
    ],
    partidosCompativeis: ['PSD', 'MDB', 'UNIÃO', 'PP', 'PSDB / CIDADANIA', 'PODE', 'SOLIDARIEDADE / AVANTE', 'Republicanos'],
    impactoInicial: {
      classes: { classe_c: 15, classe_ab: 5, classe_de: 5 },
      grupos: {
        advogados: 15,
        empresarios: 10,
        mercado: 10,
        agro: 10,
        servidores: 5
      },
      governabilidade: 25,
      stfHarmonia: 15,
      orcamento: 0
    },
    efeitoMensalDescricao: 'Leis passam com ampla margem no Congresso, desde que a liberação de emendas e emendas Pix permaneça em dia.'
  },

  centro_direita: {
    id: 'centro_direita',
    nome: 'Centro-Direita Moderado / Reformista & Fiscal',
    rotuloCurto: 'Centro-Direita',
    espectro: 'centro_direita',
    cor: '#2563eb',
    icone: '🏛️',
    descricao: 'Prioriza responsabilidade fiscal, incentivo ao empreendedorismo, reforma tributária e governabilidade pragmática com o setor produtivo.',
    buffs: [
      '📈 Confiança da Faria Lima: +25 com Mercado Financeiro e +20 com Empresários.',
      '🏛️ Diálogo Institucional: Facilidade em construir bancada no Congresso.'
    ],
    debuffs: [
      '✊ Tensão com Sindicatos: Cobrança constante por gastos em serviços públicos.'
    ],
    partidosCompativeis: ['UNIÃO', 'PP', 'PSD', 'PSDB / CIDADANIA', 'MDB'],
    espectroCoordenadas: { economico: +40, autoritario: +10 },
    impactoInicial: {
      classes: { classe_ab: 20, classe_c: 10, classe_de: -5 },
      grupos: { mercado: 25, empresarios: 20, agro: 20, sindicatos: -15 },
      governabilidade: 15,
      mercadoConfianca: 20
    },
    efeitoMensalDescricao: 'Clima de estabilidade empresarial e bom trânsito no parlamento com reformas econômicas graduais.'
  },

  direita: {
    id: 'direita',
    nome: 'Direita Liberal-Conservadora',
    rotuloCurto: 'Direita',
    espectro: 'direita',
    cor: '#1d4ed8',
    icone: '🦅',
    descricao: 'Combina liberalismo econômico, incentivo ao setor privado e agronegócio com pautas de segurança pública e respeito às tradições.',
    buffs: [
      '🏢 Aliança Produtiva: +25 com Empresários, +20 com Mercado e +25 com o Agro.',
      '👮 Apoio da Segurança: +20 com Militares & Policiais e boa entrada na Classe A/B (+15).',
      '📈 Confiança Empresarial: Bônus de investimentos e facilidade na aprovação de reformas econômicas.'
    ],
    debuffs: [
      '✊ Oposição Sindical: -25 com Sindicatos e -15 com a Classe D/E.',
      '🎓 Atrito com a Educação: -20 de afinidade com Professores e Acadêmicos.',
      '⚡ Resistência em Pautas Sociais: Cobrança dura contra corte de programas de transferência de renda.'
    ],
    partidosCompativeis: ['PL', 'PP', 'UNIÃO', 'REPUBLICANOS', 'NOVO', 'PRTB'],
    impactoInicial: {
      classes: { classe_ab: 15, classe_c: 5, classe_de: -10 },
      grupos: {
        empresarios: 25,
        mercado: 20,
        agro: 25,
        militares_seguranca: 20,
        sindicatos: -25,
        professores: -20,
        operarios: -10
      },
      governabilidade: 10,
      mercadoConfianca: 20
    },
    efeitoMensalDescricao: 'Apoio sólido de empresários e produtores rurais, com constante atrito de sindicatos e mobilizações de servidores públicos.'
  },

  liberal: {
    id: 'liberal',
    nome: 'Liberal Econômico / Faria Lima & Livre Mercado',
    rotuloCurto: 'Liberal',
    espectro: 'centro_direita',
    cor: '#0284c7',
    icone: '📈',
    descricao: 'Defende o Estado mínimo, desregulamentação, privatizações amplas de estatais, cortes de privilégios públicos, atração de capital externo e rigor fiscal.',
    buffs: [
      '📊 Queridinho da Faria Lima: +35 de apoio do Mercado e +30 de Empresários.',
      '📉 Queda do Risco-País: Queda na cotação do Dólar e valorização dos ativos e do PIB.',
      '✂️ Corte de Despesas: Maior facilidade para aprovar reformas tributárias e administrativas.'
    ],
    debuffs: [
      '✊ Fúria Sindical & Servidores: -30 com Sindicatos, -25 com Servidores e -20 com Professores.',
      '👥 Desconexão com a Base: -15 de aprovação na Classe D/E por receio de privatizações e cortes.',
      '🏛️ Resistência Fisiológica: Centrão exige compensações caras para votar extinção de cargos.'
    ],
    partidosCompativeis: ['NOVO', 'UNIÃO', 'PSDB / CIDADANIA', 'PP', 'PSD', 'Missão'],
    impactoInicial: {
      classes: { classe_ab: 25, classe_c: 5, classe_de: -15 },
      grupos: {
        mercado: 35,
        empresarios: 30,
        advogados: 10,
        agro: 15,
        sindicatos: -30,
        servidores: -25,
        professores: -20,
        operarios: -15
      },
      governabilidade: 5,
      mercadoConfianca: 35
    },
    efeitoMensalDescricao: 'Investimentos privados fluem com maior facilidade e a cotação do dólar tende à estabilidade, mas protestos de servidores e sindicatos são frequentes.'
  },

  conservador: {
    id: 'conservador',
    nome: 'Conservador Patriota / Família, Pátria & Agro',
    rotuloCurto: 'Conservador',
    espectro: 'direita',
    cor: '#1e3a8a',
    icone: '🛡️',
    descricao: 'Pauta centrada na preservação da família tradicional, valores cristãos, fortalecimento das forças armadas e de segurança, e hegemonia do agronegócio.',
    buffs: [
      '⛪ Fé & Tradição: +40 com Evangélicos e lideranças cristãs.',
      '🌾 Hegemonia no Campo: +35 com o Agronegócio e força esmagadora no Centro-Oeste e Sul (+20).',
      '🎖️ Segurança & Caserna: +35 com Militares e Forças Policiais.'
    ],
    debuffs: [
      '🎓 Oposição Acadêmica & Cultural: -30 com Professores e setores artísticos/universitários.',
      '⚖️ Tensão Institucional com o STF: -15 de harmonia com ministros garantistas da Suprema Corte.',
      '⚡ Rejeição Progressista: -25 com Sindicatos e movimentos sociais de direitos humanos.'
    ],
    partidosCompativeis: ['PL', 'REPUBLICANOS', 'PP', 'UNIÃO', 'PRTB'],
    impactoInicial: {
      classes: { classe_ab: 10, classe_c: 10, classe_de: -5 },
      grupos: {
        evangelicos: 40,
        agro: 35,
        militares_seguranca: 35,
        professores: -30,
        sindicatos: -25,
        servidores: -10
      },
      governabilidade: 10,
      stfHarmonia: -15
    },
    efeitoMensalDescricao: 'Bancadas da Bala, do Boi e da Bíblia votam de forma coesa com o governo, mas atritos com o Judiciário e a academia são rotineiros.'
  },

  extrema_direita: {
    id: 'extrema_direita',
    nome: 'Extrema-Direita / Nacionalista Radical Anti-Sistema',
    rotuloCurto: 'Extrema-Direita',
    espectro: 'extrema_direita',
    cor: '#0f172a',
    icone: '⚡',
    descricao: 'Discurso abertamente anti-establishment, mobilização patriótica contínua nas redes, soberanismo radical, combate às instituições tradicionais e armamentismo civil.',
    buffs: [
      '🔥 Fidelidade Fanática: +50 com Militares & Segurança e +45 com a Base Evangélica.',
      '📢 Mobilização Digital Permanente: Redes sociais geram engajamento imenso e defesa do governo.',
      '🔫 Pauta de Costumes Radical: Fidelidade absoluta da bancada armamentista e conservadora pura.'
    ],
    debuffs: [
      '🏛️ Guerra com o STF: -30 de harmonia institucional; risco constante de inquéritos e atritos jurídicos.',
      '🌐 Desconfiança Internacional: Diplomacia estrangeira retraída e risco de sanções comerciais.',
      '⚡ Polarização Extrema: -40 com Professores, Sindicatos e Movimentos Sociais; alta rejeição em capitais.'
    ],
    partidosCompativeis: ['PL', 'PRTB', 'REPUBLICANOS'],
    impactoInicial: {
      classes: { classe_ab: 15, classe_c: 5, classe_de: -15 },
      grupos: {
        militares_seguranca: 50,
        evangelicos: 45,
        agro: 30,
        professores: -40,
        sindicatos: -40,
        advogados: -25,
        servidores: -20
      },
      governabilidade: -5,
      stfHarmonia: -30
    },
    efeitoMensalDescricao: 'Capacidade única de manter sua base engajada mesmo em crises, mas vive em estado de atrito permanente com a Suprema Corte e a imprensa.'
  },

  ecologista: {
    id: 'ecologista',
    nome: 'Socioambientalista / Economia Verde & Sustentável',
    rotuloCurto: 'Ecologista / Verde',
    espectro: 'centro_esquerda',
    cor: '#059669',
    icone: '🌿',
    descricao: 'Foco na proteção da Amazônia e biomas brasileiros, transição energética limpa, demarcação de terras indígenas, combate ao desmatamento e diplomacia climática.',
    buffs: [
      '🌐 Prestígio Global Verde: Atração recorde de fundos internacionais (Fundo Amazônia) e dólares.',
      '🎓 Apoio Acadêmico: +30 com Professores, Universidades e Juventude Urbana.',
      '⚖️ Harmonia com o STF: +20 de apoio na Suprema Corte em pautas socioambientais e constitucionais.'
    ],
    debuffs: [
      '🚜 Guerra com o Agronegócio: -35 de alinhamento com a Bancada Ruralista e setores exportadores.',
      '🏗️ Trava de Obras: Licenciamentos ambientais mais rigorosos retardam obras de infraestrutura.',
      '🏛️ Bancada Pequena: Dificuldade em articular votos em estados do Centro-Oeste e Norte.'
    ],
    partidosCompativeis: ['PSOL / REDE', 'REDE', 'PV', 'PSB', 'CIDADANIA'],
    impactoInicial: {
      classes: { classe_c: 10, classe_de: 10, classe_ab: 0 },
      grupos: {
        professores: 30,
        servidores: 20,
        advogados: 15,
        agro: -35,
        empresarios: -10,
        militares_seguranca: -10
      },
      governabilidade: 0,
      stfHarmonia: 20
    },
    efeitoMensalDescricao: 'Projeção internacional impecável e atração de recursos sustentáveis, acompanhada de forte oposição da frente parlamentar agropecuária.'
  },

  libertario: {
    id: 'libertario',
    nome: 'Libertário / Anarcocapitalista & Estado Mínimo',
    rotuloCurto: 'Libertário',
    espectro: 'direita',
    cor: '#eab308',
    icone: '🐍',
    descricao: 'Repúdio total à interferência estatal, defesa irrestrita da soberania individual, desregulamentação absoluta, desestatização de 100% da máquina e liberdade cripto.',
    buffs: [
      '🚀 Boom de Startups & Tecnologia: +40 com investidores de risco, mercado de tecnologia e crypto.',
      '✂️ Fim dos Impostos Abusivos: Grande aprovação de microempreendedores e profissionais liberais.',
      '💼 Desburocratização Radical: Facilidade de abertura de empresas e inovação comercial.'
    ],
    debuffs: [
      '🏛️ Choque com o Congresso Tradicional: -25 de governabilidade inicial (recusa à fisiologia partidária).',
      '👥 Revolta do Funcionalismo: -40 com Servidores Públicos e -35 com Sindicatos.',
      '⚠️ Insegurança Social: Perda de apoio nas camadas vulneráveis da Classe D/E (-20).'
    ],
    partidosCompativeis: ['NOVO', 'PRTB', 'Missão'],
    impactoInicial: {
      classes: { classe_ab: 30, classe_c: 5, classe_de: -20 },
      grupos: {
        mercado: 40,
        empresarios: 35,
        servidores: -40,
        sindicatos: -35,
        professores: -25,
        operarios: -20
      },
      governabilidade: -20,
      mercadoConfianca: 40
    },
    efeitoMensalDescricao: 'Excelente dinâmica com mercados inovadores e empreendedores digitais, mas imensa dificuldade para manter maiorias estáveis no parlamento sem negociar emendas.'
  },

  comunismo: {
    id: 'comunismo',
    nome: 'Comunismo / Marxismo-Leninismo',
    rotuloCurto: 'Comunismo',
    espectro: 'extrema_esquerda',
    cor: '#b91c1c',
    icone: '🛠️',
    descricao: 'Estatização total dos meios de produção, eliminação do capital privado, conselhos de trabalhadores e soberania popular intransigente.',
    buffs: [
      '✊ Hegemonia Operária: +50 de apoio de Sindicatos e +45 de Operários.',
      '🍞 Garantia de Emprego Total: Controle estatal rígido sobre a produção e preços essenciais.'
    ],
    debuffs: [
      '📉 Fuga Massiva de Capital: -50 com Mercado Financeiro e Empresários.',
      '⚔️ Tensão Militar Máxima: Alto risco de conspiração e oposição das Forças Armadas.'
    ],
    partidosCompativeis: ['PCB', 'PCO', 'UP', 'PSOL / REDE'],
    espectroCoordenadas: { economico: -90, autoritario: +75 },
    impactoInicial: {
      classes: { classe_de: 30, classe_ab: -35 },
      grupos: { sindicatos: 50, operarios: 45, mercado: -50, empresarios: -50, militares_seguranca: -30 },
      governabilidade: -20,
      mercadoConfianca: -40
    },
    efeitoMensalDescricao: 'Controle direto sobre setores estratégicos da economia, com bloqueios financeiros do exterior e boicote do grande empresariado.'
  },

  trabalhismo: {
    id: 'trabalhismo',
    nome: 'Trabalhismo Getulista / Nacional-Populismo',
    rotuloCurto: 'Trabalhismo',
    espectro: 'centro_esquerda',
    cor: '#c2410c',
    icone: '🏭',
    descricao: 'Defesa das leis trabalhistas (CLT), industrialização pesada impulsionada pelo Estado e valorização da cultura e souveraineté nacional.',
    buffs: [
      '🛠️ Proteção CLT: +35 com Operários e +30 na Classe D/E.',
      '🏭 Apoio à Indústria Nacional: Incentivos à produção fabril e substituição de importações.'
    ],
    debuffs: [
      '📉 Desconfiança Neoliberal: Relação morna com analistas de mercado da Faria Lima.',
      '💸 Pressão por Encargos: Empresas reclamam do peso das obrigações trabalhistas.'
    ],
    partidosCompativeis: ['PDT', 'PT', 'PSB', 'SOLIDARIEDADE / AVANTE'],
    espectroCoordenadas: { economico: -50, autoritario: +30 },
    impactoInicial: {
      classes: { classe_de: 25, classe_c: 15, classe_ab: -10 },
      grupos: { operarios: 35, sindicatos: 30, professores: 20, mercado: -15 },
      governabilidade: 10,
      mercadoConfianca: -10
    },
    efeitoMensalDescricao: 'Forte carisma popular e valorização do trabalho formal com constantes demandas por reajuste do piso salarial.'
  },

  desenvolvimentismo: {
    id: 'desenvolvimentismo',
    nome: 'Desenvolvimentismo Nacional / Neokeynesianismo',
    rotuloCurto: 'Desenvolvimentista',
    espectro: 'centro_esquerda',
    cor: '#d97706',
    icone: '🏗️',
    descricao: 'Grandes obras de infraestrutura, investimento público maciço e cooperação pública-privada para acelerar o crescimento do PIB.',
    buffs: [
      '🏗️ Canteiros de Obras: Aumento da oferta de empregos na construção civil e infraestrutura.',
      '🤝 Aliança Industrial: Boa aprovação da indústria pesada e empreiteiras.'
    ],
    debuffs: [
      '📊 Alerta do Teto de Gastos: Risco constante de déficit público e pressão inflacionária.'
    ],
    partidosCompativeis: ['MDB', 'PSD', 'PT', 'PDT', 'PSB'],
    espectroCoordenadas: { economico: -40, autoritario: +10 },
    impactoInicial: {
      classes: { classe_c: 20, classe_de: 15 },
      grupos: { empresarios: 15, operarios: 25, mercado: -10 },
      governabilidade: 15,
      mercadoConfianca: -5
    },
    efeitoMensalDescricao: 'Aceleração de projetos de infraestrutura regional e forte geração de vagas de trabalho.'
  },

  anarquismo: {
    id: 'anarquismo',
    nome: 'Anarco-Capitalismo / Agorismo Anti-Estatista',
    rotuloCurto: 'Anarco-Capitalismo',
    espectro: 'direita',
    cor: '#ca8a04',
    icone: '🏴',
    descricao: 'Abolição completa do Estado, descentralização radical, tributação zero e mercado inteiramente autorregulado por contratos privados.',
    buffs: [
      '⚡ Zero Carga Tributária: Aprovação máxima de investidores crypto e livre mercado.',
      '🔓 Liberdade Contratual Absoluta: Fim total de burocracias e regulações.'
    ],
    debuffs: [
      '🏛️ Paralisação Institucional: Oposição ferrenha de todos os três Poderes da República.'
    ],
    partidosCompativeis: ['NOVO', 'PRTB'],
    espectroCoordenadas: { economico: +95, autoritario: -95 },
    impactoInicial: {
      classes: { classe_ab: 35, classe_de: -25 },
      grupos: { mercado: 50, servidores: -50, sindicatos: -40 },
      governabilidade: -30,
      mercadoConfianca: 45
    },
    efeitoMensalDescricao: 'Inovação privada vertiginosa acompanhada de crise institucional iminente com os poderes constituídos.'
  },

  nacionalismo: {
    id: 'nacionalismo',
    nome: 'Nacional-Conservadorismo Patriótico',
    rotuloCurto: 'Nacionalista',
    espectro: 'direita',
    cor: '#1e40af',
    icone: '🇧🇷',
    descricao: 'Defesa intransigente das fronteiras nacionais, soberania econômica, forças de defesa e incentivo ao produto brasileiro.',
    buffs: [
      '🎖️ Apoio Militar & Policial: +40 de lealdade das forças armadas e de segurança pública.',
      '🛡️ Proteção do Mercadão Interno: Barreiras tarifárias em favor das fábricas nacionais.'
    ],
    debuffs: [
      '🌐 Atrito Diplomático: Dificuldades em acórdos comerciais multilaterais e globais.'
    ],
    partidosCompativeis: ['PL', 'PRTB', 'PP', 'UNIÃO'],
    espectroCoordenadas: { economico: +10, autoritario: +60 },
    impactoInicial: {
      classes: { classe_c: 15, classe_ab: 10 },
      grupos: { militares_seguranca: 40, agro: 25, empresarios: 20 },
      governabilidade: 10
    },
    efeitoMensalDescricao: 'Forte coesão nacionalista e apoio militar sólido, enfrentando ressalvas de organismos internacionais.'
  },

  teocracia: {
    id: 'teocracia',
    nome: 'Teocracia Conservadora / Estado Confessional',
    rotuloCurto: 'Teocrático',
    espectro: 'extrema_direita',
    cor: '#581c87',
    icone: '✝️',
    descricao: 'Leis pautadas estritamente em preceitos religiosos, apoio às bancadas evangélicas e católicas tradicionais e defesa dos costumes.',
    buffs: [
      '⛪ Base Religiosa Fervorosa: +50 com lideranças evangélicas e comunidades tradicionais.'
    ],
    debuffs: [
      '⚖️ Guerra Aberta com o Judiciário: Choque constante com decisões laicas da Suprema Corte.'
    ],
    partidosCompativeis: ['REPUBLICANOS', 'PL', 'PRTB'],
    espectroCoordenadas: { economico: +20, autoritario: +85 },
    impactoInicial: {
      classes: { classe_c: 20 },
      grupos: { evangelicos: 50, professores: -35, advogados: -30 },
      governabilidade: 5,
      stfHarmonia: -25
    },
    efeitoMensalDescricao: 'Mobilização fervorosa nas igrejas e templos, com protestos contínuos de setores acadêmicos e do STF.'
  },

  integralismo: {
    id: 'integralismo',
    nome: 'Integralismo Nacional / Corporativismo Social',
    rotuloCurto: 'Integralismo',
    espectro: 'extrema_direita',
    cor: '#15803d',
    icone: 'Σ',
    descricao: 'Lema "Deus, Pátria e Família", corporativismo de classes sob tutela do Estado e forte mobilização cívico-nacionalista.',
    buffs: [
      '🛡️ Disciplina Civil e Ordem: Alta estabilidade interna e forte combate à criminalidade urbana.'
    ],
    debuffs: [
      '🌐 Rejeição Internacional Massiva: Isolamento diplomático e sanções econômicas severas.'
    ],
    partidosCompativeis: ['PRTB', 'PL'],
    espectroCoordenadas: { economico: -10, autoritario: +85 },
    impactoInicial: {
      classes: { classe_c: 15, classe_ab: -10 },
      grupos: { militares_seguranca: 35, evangelicos: 30, sindicatos: -35 },
      governabilidade: -10,
      stfHarmonia: -30
    },
    efeitoMensalDescricao: 'Estatização corporativa do diálogo com sindicatos sob supervisão rígida das forças de ordem.'
  },

  fascismo: {
    id: 'fascismo',
    nome: 'Fascismo Corporativo / Estado Totalitário',
    rotuloCurto: 'Fascismo',
    espectro: 'extrema_direita',
    cor: '#18181b',
    icone: '🦅',
    descricao: 'Estado totalitário militarizado, culto supremo à liderança do Chefe de Estado, controle da imprensa e partido único nacional.',
    buffs: [
      '⚡ Poder Executivo Absoluto: Veto soberano sobre decisões parlamentares e judiciais.'
    ],
    debuffs: [
      '💥 Risco de Insurreição e Guerra Civil: Rejeição social extrema em capitais e universidades.'
    ],
    partidosCompativeis: ['PRTB'],
    espectroCoordenadas: { economico: 0, autoritario: +95 },
    impactoInicial: {
      classes: { classe_ab: -25, classe_de: -25 },
      grupos: { militares_seguranca: 45, professores: -50, sindicatos: -50, advogados: -40 },
      governabilidade: -25,
      stfHarmonia: -45
    },
    efeitoMensalDescricao: 'Mobilização e repressão centralizada, sob permanente vigilância de organismos internacionais de direitos humanos.'
  }
};

export const PROFESSION_PROFILES: Record<string, ProfessionProfile> = {
  politico: {
    id: 'politico',
    nome: 'Político Profissional / Parlamentar de Carreira',
    icone: '🏛️',
    categoria: 'Política & Gestão',
    descricao: 'Veterano das raposas de Brasília. Conhece o regimento interno da Câmara, os corredores ministeriais e os bastidores das comissões temáticas.',
    buffs: [
      '🤝 Mestre do Parlamento: +20 de relação inicial com o Presidente da Câmara e do Senado.',
      '💵 Fisiologia Barata: Custo de negociação de emendas com partidos do Centrão reduzido em 15%.',
      '📜 Trâmite Acelerado: Leis prioritárias do governo avançam com menor resistência na Mesa Diretora.'
    ],
    debuffs: [
      '📉 Estigma da "Velha Política": Rejeição popular base +5% e cobrança maior em casos de crise ética.',
      '💼 Cobrança de Faturas: Partidos aliados exigem cargos e emendas de forma mais rápida e assertiva.'
    ],
    impactoInicial: {
      governabilidade: 20,
      classes: { classe_c: 0, classe_de: 0, classe_ab: 0 },
      grupos: { advogados: 10 }
    },
    efeitoMensalDescricao: 'Garante excelente ritmo nas votações do Congresso, mas precisa alimentar a base aliada com recursos de emendas constantemente.'
  },

  empresario: {
    id: 'empresario',
    nome: 'Empresário / Industrial / Executivo',
    icone: '💼',
    categoria: 'Economia & Produção',
    descricao: 'Acostumado à gestão corporativa de resultados, corte de custos, produtividade e atração de investimentos privados.',
    buffs: [
      '📈 Confiança do Mercado: +25 com Empresários e +20 com o Mercado Financeiro.',
      '💵 Eficiência Produtiva: Bônus de +0.2% ao ano no crescimento natural do PIB.',
      '🏢 Investimento Privado: Maior facilidade para atrair parcerias público-privadas (PPPs).'
    ],
    debuffs: [
      '✊ Tensão Trabalhista: -20 com Sindicatos e -10 com a Classe D/E.',
      '🔍 Vigilância de Conflitos: Oposição e MPF fiscalizam contratos públicos de sua pasta com rigor dobrado.'
    ],
    impactoInicial: {
      classes: { classe_ab: 15, classe_de: -10 },
      grupos: {
        empresarios: 25,
        mercado: 20,
        sindicatos: -20,
        operarios: -10
      },
      mercadoConfianca: 20
    },
    efeitoMensalDescricao: 'Mercado financeiro e setor produtivo operam com otimismo, mas sindicatos realizam mobilizações frequentes contra políticas de desregulamentação.'
  },

  militar: {
    id: 'militar',
    nome: 'Militar das Forças Armadas / Oficial de Carreira',
    icone: '🎖️',
    categoria: 'Segurança & Justiça',
    descricao: 'Formação rígida na caserna, foco na disciplina, hierarquia, soberania territorial nacional e logística estratégica.',
    buffs: [
      '🛡️ Lealdade da Caserna: +35 com Militares & Forças de Segurança Pública.',
      '🚚 Logística e Resposta Rápida: Eficiência 25% maior na contenção de desastres naturais e crises.',
      '🇧🇷 Sentimento Patriótico: Forte adesão no interior do país, Centro-Oeste e Sul (+15).'
    ],
    debuffs: [
      '🎓 Tensão com a Academia: -20 com Professores e -15 com Servidores Civis.',
      '⚖️ Relação Fria com o STF: -10 de Harmonia inicial com a Suprema Corte.',
      '⚡ Resistência de Partidos de Esquerda: Oposição firme de bancadas progressistas.'
    ],
    impactoInicial: {
      grupos: {
        militares_seguranca: 35,
        professores: -20,
        servidores: -15,
        mercado: 5
      },
      stfHarmonia: -10
    },
    efeitoMensalDescricao: 'Segurança institucional firme e prestígio com as forças armadas, acompanhada de constante desconfiança do meio acadêmico e sindical.'
  },

  professor: {
    id: 'professor',
    nome: 'Professor / Pesquisador / Intelectual',
    icone: '🎓',
    categoria: 'Social & Acadêmico',
    descricao: 'Dedicado à ciência, à educação pública de qualidade, ao pensamento crítico e à formulação de políticas públicas estruturantes.',
    buffs: [
      '📚 Prestígio Educacional: +35 com Professores e +15 com Servidores Públicos.',
      '🧠 Salto em Capital Humano: Crescimento 20% mais rápido do IDH nacional e qualificação técnica.',
      '🤝 Conexão com a Juventude: Alta aprovação entre estudantes universitários e classe média urbana.'
    ],
    debuffs: [
      '🏦 Ceticismo da Faria Lima: -15 no Mercado Financeiro por receio de gastos públicos excessivos.',
      '🏛️ Inexperiência no Balcão de Negócios: -10 de governabilidade inicial com o Centrão fisiológico.'
    ],
    impactoInicial: {
      classes: { classe_c: 10 },
      grupos: {
        professores: 35,
        servidores: 15,
        mercado: -15,
        empresarios: -10
      },
      governabilidade: -10
    },
    efeitoMensalDescricao: 'Gera avanços expressivos nos indicadores sociais e educacionais da nação, mas sofre resistência do mercado em planos de ajuste fiscal.'
  },

  advogado: {
    id: 'advogado',
    nome: 'Advogado / Jurista Constitucionalista',
    icone: '⚖️',
    categoria: 'Segurança & Justiça',
    descricao: 'Profundo conhecedor do ordenamento jurídico, da Constituição de 1988, dos trâmites legais e da segurança jurídica das decisões governamentais.',
    buffs: [
      '📜 Segurança Jurídica: +30 com Advogados e +15 de Harmonia inicial com o STF.',
      '🛡️ Blindagem Constitucional: Risco praticamente nulo de decretos presidenciais serem derrubados pela Justiça.',
      '🏛️ Trânsito na CCJ: Facilidade máxima para aprovar a admissibilidade de projetos nas comissões de Justiça.'
    ],
    debuffs: [
      '📦 Burocracia Excessiva: Leis e reformas podem tramitar de forma mais lenta devido ao excesso de zelo técnico.',
      '👥 Distanciamento do Povo Humilde: Menor apelo emocional e carismático junto à Classe D/E (-5).'
    ],
    impactoInicial: {
      classes: { classe_ab: 10, classe_c: 5 },
      grupos: {
        advogados: 30,
        servidores: 10
      },
      stfHarmonia: 15
    },
    efeitoMensalDescricao: 'Harmonia com os tribunais superiores e sólida blindagem jurídica contra decisões monocráticas do Judiciário.'
  },

  trabalhador: {
    id: 'trabalhador',
    nome: 'Líder Sindical / Operário do Chão de Fábrica',
    icone: '✊',
    categoria: 'Social & Acadêmico',
    descricao: 'Forjado nas assembleias de greve, nas lutas por melhores condições de trabalho e no contato direto com a classe operária brasileira.',
    buffs: [
      '🏭 Base Operária Maciça: +35 com Operários, +35 com Sindicatos e +15 na Classe D/E.',
      '📢 Mobilização Popular de Rua: Povo sai às ruas em defesa do governo caso haja ameaça de impeachment.',
      '🥖 Valorização Salarial: Eficácia máxima no aumento do poder de compra e expansão do salário mínimo.'
    ],
    debuffs: [
      '📉 Pânico no Mercado: -20 com o Mercado Financeiro e -20 com Empresários.',
      '💵 Pressão Inflacionária: Cobrança diária por reajustes que podem pressionar os custos das empresas.'
    ],
    impactoInicial: {
      classes: { classe_de: 15, classe_c: 8, classe_ab: -15 },
      grupos: {
        operarios: 35,
        sindicatos: 35,
        mercado: -20,
        empresarios: -20
      },
      mercadoConfianca: -20
    },
    efeitoMensalDescricao: 'Mantém apoio popular estrondoso entre os trabalhadores mais vulneráveis, convivendo com a pressão constante do mercado por aperto fiscal.'
  },

  religioso: {
    id: 'religioso',
    nome: 'Líder Religioso / Pastor / Padre',
    icone: '⛪',
    categoria: 'Social & Acadêmico',
    descricao: 'Voz influente com forte liderança moral sobre milhões de fiéis, congregações comunitárias e instituições de caridade social.',
    buffs: [
      '🙏 Força da Fé: +40 com Evangélicos e comunidades religiosas de todo o país.',
      '🎙️ Carisma Popular: Capacidade de manter a aprovação popular alta mesmo em períodos de aperto econômico.',
      '🛡️ Bancada Evangélica Fiel: Apoio consolidado de dezenas de parlamentares da frente religiosa (+15).'
    ],
    debuffs: [
      '⚡ Resistência Secular: -20 com Professores, Acadêmicos e movimentos progressistas.',
      '⚖️ Fricção com o STF: Tensão em temas de costumes e decisões sobre laicidade do Estado.'
    ],
    impactoInicial: {
      grupos: {
        evangelicos: 40,
        professores: -20,
        sindicatos: -15
      },
      stfHarmonia: -10
    },
    efeitoMensalDescricao: 'Gera lealdade incondicional nas comunidades de fé e igrejas, enfrentando fortes contrapontos no meio acadêmico e judiciário.'
  },

  medico: {
    id: 'medico',
    nome: 'Médico / Profissional de Saúde Pública',
    icone: '🩺',
    categoria: 'Social & Acadêmico',
    descricao: 'Conhece de perto o sofrimento humano, as filas dos hospitais, a realidade do SUS e a importância vital da prevenção de epidemias.',
    buffs: [
      '🏥 Paixão Popular pela Saúde: +15 de aprovação geral inicial e +15 na Classe C e D/E.',
      '💉 Gestão Eficiente do SUS: Bônus em programas sanitários, vacinação e redução de filas de cirurgias.',
      '🤝 Aliança com Servidores da Saúde: +20 com o funcionalismo da rede hospitalar.'
    ],
    debuffs: [
      '💸 Pressão Orçamentária em Saúde: Dificuldade moral em cortar despesas da área social para cumprir superávit.',
      '🏦 Cobrança da Faria Lima: Mercado exige responsabilidade fiscal para além da área de saúde (-10).'
    ],
    impactoInicial: {
      classes: { classe_de: 15, classe_c: 10 },
      grupos: {
        servidores: 20,
        professores: 10,
        mercado: -10
      },
      orcamento: 0
    },
    efeitoMensalDescricao: 'Melhora sensível na qualidade de vida e expectativa de vida da população, exigindo vigilância orçamentária para custear a rede pública.'
  },

  produtor_rural: {
    id: 'produtor_rural',
    nome: 'Produtor Rural / Agropecuarista',
    icone: '🌾',
    categoria: 'Economia & Produção',
    descricao: 'Empresário do agronegócio exportador, especialista em commodities agrícolas, sustentabilidade da safra e cadeias de suprimentos globais.',
    buffs: [
      '🚜 Gigante do Agro: +40 com o Agronegócio e suporte irrestrito da Frente Parlamentar da Agropecuária (FPA).',
      '💵 Balança Comercial Positiva: Favorecimento cambial que impulsiona o ingresso de dólares no país.',
      '🇧🇷 Domínio Regional: Apoio avassalador no Centro-Oeste (+25) e Sul (+15).'
    ],
    debuffs: [
      '🌳 Resistência Ambiental: -30 com setores ambientalistas e acadêmicos.',
      '⚠️ Cesta Básica Sensível: Risco de inflação de alimentos no mercado interno se a produção for toda exportada.'
    ],
    impactoInicial: {
      classes: { classe_ab: 15, classe_de: -5 },
      grupos: {
        agro: 40,
        empresarios: 20,
        mercado: 15,
        professores: -25,
        sindicatos: -20
      },
      mercadoConfianca: 15
    },
    efeitoMensalDescricao: 'Exportações e superávits comerciais robustos geram riqueza no interior, demandando atenção para o preço da cesta básica nas capitais.'
  },

  delegado_policial: {
    id: 'delegado_policial',
    nome: 'Delegado de Polícia / Agente de Segurança Pública',
    icone: '👮',
    categoria: 'Segurança & Justiça',
    descricao: 'Experiente no combate ao crime organizado, investigações policiais complexas, combate ao narcotráfico e defesa da ordem pública.',
    buffs: [
      '🛡️ Lei e Ordem: +35 com Militares & Segurança e +15 com a Classe Média (C) cansada da violência.',
      '🔍 Tolerância Zero com a Corrupção: Redução em 25% no risco de escândalos em ministérios.',
      '📉 Repressão ao Crime: Queda acelerada nos índices nacionais de criminalidade urbana.'
    ],
    debuffs: [
      '⚡ Atrito com Movimentos Sociais: -20 com Sindicatos e organizações civis de direitos humanos.',
      '🏛️ Frio na Espinha do Congresso: Parlamentares temem investigações e exigem mais garantias (-10 governabilidade inicial).'
    ],
    impactoInicial: {
      classes: { classe_c: 15, classe_ab: 10 },
      grupos: {
        militares_seguranca: 35,
        sindicatos: -20,
        professores: -15
      },
      governabilidade: -10
    },
    efeitoMensalDescricao: 'Excelente sensação de segurança pública e ordem urbana, com relação cautelosa e tensa com as raposas do parlamento.'
  },

  juiz_magistrado: {
    id: 'juiz_magistrado',
    nome: 'Juiz / Magistrado / Procurador de Justiça',
    icone: '👨‍⚖️',
    categoria: 'Segurança & Justiça',
    descricao: 'Altos escalões do Poder Judiciário, prestígio institucional, respeito à liturgia do cargo e rigor no cumprimento das leis e sentenças.',
    buffs: [
      '🏛️ Harmonia com o STF & PGR: +25 de apoio do STF, PGR e OAB (+20 com Advogados).',
      '🛡️ Blindagem Contra CPIs: Oposição tem enorme dificuldade para abrir comissões de inquérito contra o governo.',
      '📈 Segurança Jurídica: Facilidade para atrair investimentos estrangeiros de longo prazo.'
    ],
    debuffs: [
      '🏛️ Aversão ao Fisiologismo: Relutância em participar do "toma-lá-dá-cá" reduz em 15 a relação inicial com o Centrão.',
      '📉 Votos Mais Caros: Sem loteamento de cargos, partidos cobram mais emendas para votar propostas.'
    ],
    impactoInicial: {
      classes: { classe_ab: 15, classe_c: 10 },
      grupos: {
        advogados: 25,
        servidores: 15,
        mercado: 10
      },
      stfHarmonia: 25,
      governabilidade: -15
    },
    efeitoMensalDescricao: 'Paz absoluta com o Poder Judiciário e Ministério Público, compensada pela necessidade de hábil articulação política para vencer resistências no Congresso.'
  },

  economista: {
    id: 'economista',
    nome: 'Economista / Banqueiro / Analista Financeiro',
    icone: '📊',
    categoria: 'Economia & Produção',
    descricao: 'Formação de ponta em macroeconomia, política monetária, controle de inflação, câmbio e equilíbrio da dívida pública.',
    buffs: [
      '🏦 Queridinho dos Mercados Globais: +35 com o Mercado Financeiro e +25 com Empresários.',
      '📉 Domínio do IPCA: Bônus de controle na taxa de inflação e menor taxa de juros Selic de equilíbrio.',
      '💵 Eficiência nas Contas: Bônus inicial de +R$ 5 Bi no Orçamento Livre por otimização de gastos.'
    ],
    debuffs: [
      '👥 Risco de Frieza Social: -15 na Classe D/E por receio de tesouradas fiscais e reformas duras.',
      '🏛️ Impaciência Parlamentar: Dificuldade para ceder a despesas eleitoreiras dos deputados.'
    ],
    impactoInicial: {
      classes: { classe_ab: 25, classe_de: -15 },
      grupos: {
        mercado: 35,
        empresarios: 25,
        servidores: -15,
        sindicatos: -20
      },
      mercadoConfianca: 35,
      orcamento: 5
    },
    efeitoMensalDescricao: 'Inflação e contas públicas sob controle matemático, exigindo sensibilidade para não perder apoio nas camadas de menor renda.'
  },

  comunicador: {
    id: 'comunicador',
    nome: 'Jornalista / Comunicador / Apresentador',
    icone: '📢',
    categoria: 'Comunicação & Diplomacia',
    descricao: 'Mestre da comunicação de massa, das redes sociais, da empatia popular e da oratória que mobiliza a opinião pública.',
    buffs: [
      '🎙️ Poder de Oratória: Pronunciamentos em Rede Nacional e posts têm o dobro de impacto positivo.',
      '🛡️ Resiliência Popular: Perdas de popularidade em crises são amortecidas em 25%.',
      '📱 Conexão com o Povo: +15 de aprovação geral e empatia imediata com a Classe Média (C).'
    ],
    debuffs: [
      '📉 Desconfiança Técnica: Mercado e ministros técnicos exigem demonstrações constantes de rigor.',
      '🔍 Escrutínio Feroz da Mídia: Jornalistas cobram coerência de cada fala e exploram deslizes com intensidade.'
    ],
    impactoInicial: {
      classes: { classe_c: 15, classe_de: 10 },
      grupos: {
        professores: 10,
        mercado: -10,
        empresarios: -5
      }
    },
    efeitoMensalDescricao: 'Excelente carisma e capacidade de pautar o debate nacional com facilidade, lidando com cobranças diárias sobre consistência técnica.'
  },

  diplomata: {
    id: 'diplomata',
    nome: 'Diplomata de Carreira / Embaixador',
    icone: '🌐',
    categoria: 'Comunicação & Diplomacia',
    descricao: 'Treinado no Itamaraty na arte da alta negociação, moderação de crises geopolíticas, etiqueta de Estado e construção de consensos.',
    buffs: [
      '🕊️ Resolução Pacífica de Conflitos: Reduz atritos institucionais com governadores e STF em 30%.',
      '🌎 Prestígio Internacional: Aumento das reservas cambiais em dólares e atração de investimento direto.',
      '📜 Acordos Sólidos: Alianças partidárias firmadas têm durabilidade maior e menor traição.'
    ],
    debuffs: [
      '⚡ Falta de Base de Massas: Mais distante do apelo eleitoral populista de rua (-5% popularidade base).',
      '🏛️ Vulnerável ao Truco do Congresso: Pode ser pressionado duramente por parlamentares agressivos do Centrão.'
    ],
    impactoInicial: {
      classes: { classe_ab: 15 },
      grupos: {
        advogados: 15,
        servidores: 10,
        mercado: 10
      },
      stfHarmonia: 20
    },
    efeitoMensalDescricao: 'Imagem externa invejável e pacificação entre poderes em Brasília, necessitando de firmeza para não ser engolido pelo jogo pesado do parlamento.'
  },

  engenheiro: {
    id: 'engenheiro',
    nome: 'Engenheiro / Construtor / Tecnólogo',
    icone: '🏗️',
    categoria: 'Economia & Produção',
    descricao: 'Raciocínio lógico e pragmático, focado na entrega de obras de infraestrutura, logística de transporte, energia e aumento da produtividade fabril.',
    buffs: [
      '🚜 Eficiência em Obras: Obras de infraestrutura têm custo 15% menor e geram 20% mais empregos.',
      '🏭 Produtividade Industrial: Bônus nos setores de Construção Civil, Energia e Mineração.',
      '🤝 Aliança com Governadores: Governadores de todos os estados ganham +15 de afinidade por entrega de obras.'
    ],
    debuffs: [
      '🎙️ Comunicação Seca: Menor carisma pessoal e ganhos menores em discursos políticos.',
      '👥 Distanciamento de Pautas Identitárias: Dificuldade de diálogo com movimentos sociais e sindicais (-10).'
    ],
    impactoInicial: {
      classes: { classe_c: 10, classe_ab: 10 },
      grupos: {
        empresarios: 20,
        operarios: 15,
        mercado: 10,
        sindicatos: -10
      }
    },
    efeitoMensalDescricao: 'Entregas concretas de pontes, rodovias, ferrovias e saneamento sustentam a aprovação do governo com governadores e prefeitos.'
  }
};

/**
 * Lista padronizada de partidos para seleção no jogo, com seus respectivos espectros.
 */
export interface SelectablePartyOption {
  sigla: string;
  nome: string;
  espectro: string;
  espectroLabel: string;
}

export const SELECTABLE_PARTIES: SelectablePartyOption[] = [
  { sigla: 'PT', nome: 'Partido dos Trabalhadores (FE Brasil)', espectro: 'esquerda', espectroLabel: 'Esquerda Trabalhista' },
  { sigla: 'PSOL / REDE', nome: 'Federação PSOL REDE', espectro: 'extrema_esquerda', espectroLabel: 'Socialismo / Verde' },
  { sigla: 'UP', nome: 'Unidade Popular', espectro: 'extrema_esquerda', espectroLabel: 'Extrema-Esquerda' },
  { sigla: 'PDT', nome: 'Partido Democrático Trabalhista', espectro: 'centro_esquerda', espectroLabel: 'Trabalhista' },
  { sigla: 'PSB', nome: 'Partido Socialista Brasileiro', espectro: 'centro_esquerda', espectroLabel: 'Social-Democracia' },
  { sigla: 'PSD', nome: 'Partido Social Democrático', espectro: 'centro', espectroLabel: 'Centro Democrático' },
  { sigla: 'MDB', nome: 'Movimento Democrático Brasileiro', espectro: 'centro', espectroLabel: 'Centro Histórico' },
  { sigla: 'PSDB / CIDADANIA', nome: 'Federação PSDB Cidadania', espectro: 'centro', espectroLabel: 'Social-Democracia / Centro' },
  { sigla: 'UNIÃO', nome: 'União Brasil', espectro: 'centro_direita', espectroLabel: 'Centro-Direita' },
  { sigla: 'PP', nome: 'Progressistas', espectro: 'centro_direita', espectroLabel: 'Centro-Direita' },
  { sigla: 'PODE', nome: 'Podemos', espectro: 'centro', espectroLabel: 'Centro' },
  { sigla: 'REPUBLICANOS', nome: 'Republicanos', espectro: 'direita', espectroLabel: 'Conservador' },
  { sigla: 'PL', nome: 'Partido Liberal', espectro: 'direita', espectroLabel: 'Direita Conservadora' },
  { sigla: 'NOVO', nome: 'Partido Novo', espectro: 'liberal', espectroLabel: 'Liberal Econômico' },
  { sigla: 'PRTB', nome: 'Partido Renovador Trabalhista Brasileiro', espectro: 'extrema_direita', espectroLabel: 'Nacionalista Radical' },
  { sigla: 'Missão', nome: 'Missão (MBL)', espectro: 'liberal', espectroLabel: 'Liberal / Direita' },
  { sigla: 'SOLIDARIEDADE / AVANTE', nome: 'Solidariedade / Avante', espectro: 'centro', espectroLabel: 'Centro Pragmático' }
];

/**
 * Retorna as siglas dos partidos compatíveis para uma determinada ideologia.
 * Um partido de centro-esquerda/social-democrata não aceita extrema-direita, e vice-versa.
 */
export function getPartidosCompativeisPorIdeologia(ideologia: Ideology): string[] {
  const profile = IDEOLOGY_PROFILES[ideologia];
  if (!profile) return ['PSD', 'MDB', 'UNIÃO'];
  return profile.partidosCompativeis;
}

/**
 * Retorna a lista de objetos SelectablePartyOption compatíveis com a ideologia dada.
 */
export function getPartidosDisponiveisParaIdeologia(ideologia: Ideology): SelectablePartyOption[] {
  return SELECTABLE_PARTIES.filter(p => isPartidoCompativelComIdeologia(p.sigla, ideologia));
}

/**
 * Verifica se um partido específico aceita um candidato de dada ideologia.
 */
export function isPartidoCompativelComIdeologia(partidoSiglaOuId: string, ideologia: Ideology): boolean {
  const compativeis = getPartidosCompativeisPorIdeologia(ideologia);
  const clean = partidoSiglaOuId.trim().toLowerCase();
  return compativeis.some(p => {
    const pClean = p.trim().toLowerCase();
    return clean === pClean || clean.includes(pClean) || pClean.includes(clean);
  });
}
