import { ComissaoPermanente } from '../types';

export const COMISSOES_PERMANENTES: ComissaoPermanente[] = [
  {
    sigla: 'CCJC',
    nome: 'Comissão de Constituição e Justiça e de Cidadania',
    area: 'Constitucionalidade, Jurídico e Cidadania',
    descricao: 'A mais importante comissão da Câmara. Examina a admissibilidade constitucional, legalidade, técnica legislativa e redação final de todas as propostas (Art. 54, I do RICD).',
    icone: '⚖️',
    setorChave: 'advogados',
    partidoPresidente: 'PL'
  },
  {
    sigla: 'CFT',
    nome: 'Comissão de Finanças e Tributação',
    area: 'Finanças, Orçamento e Sistema Tributário',
    descricao: 'Examina a adequação financeira e orçamentária de todas as matérias com impacto na receita ou despesa pública da União (Art. 54, II do RICD).',
    icone: '💰',
    setorChave: 'mercado',
    partidoPresidente: 'PT'
  },
  {
    sigla: 'CAPADR',
    nome: 'Comissão de Agricultura, Pecuária, Abastecimento e Des. Rural',
    area: 'Agronegócio e Política Agrícola',
    descricao: 'Delibera sobre política agrícola, crédito rural, regularização fundiária, agroecologia e fomento ao agronegócio nacional.',
    icone: '🚜',
    setorChave: 'agro',
    partidoPresidente: 'PP'
  },
  {
    sigla: 'CDE',
    nome: 'Comissão de Desenvolvimento Econômico',
    area: 'Atividade Econômica e Mercado',
    descricao: 'Analisa política econômica, livre iniciativa, investimentos privados, comércio exterior, micro e pequenas empresas e regulação de mercados.',
    icone: '📈',
    setorChave: 'empresarios',
    partidoPresidente: 'UNIÃO'
  },
  {
    sigla: 'CICS',
    nome: 'Comissão de Indústria, Comércio e Serviços',
    area: 'Parque Fabril e Setor Terciário',
    descricao: 'Foca no fortalecimento da indústria nacional, infraestrutura fabril, qualificação da mão de obra industrial e serviços.',
    icone: '🏭',
    setorChave: 'operarios',
    partidoPresidente: 'MDB'
  },
  {
    sigla: 'CE',
    nome: 'Comissão de Educação',
    area: 'Educação Básica, Superior e Magistério',
    descricao: 'Trata do Fundeb, piso nacional dos professores, ensino superior, bolsas universitárias, creches e diretrizes da educação pública.',
    icone: '📚',
    setorChave: 'professores',
    partidoPresidente: 'PT'
  },
  {
    sigla: 'CSAUDE',
    nome: 'Comissão de Saúde',
    area: 'SUS, Hospitais e Saúde Pública',
    descricao: 'Responsável pelas políticas do Sistema Único de Saúde, hospitais filantrópicos, piso da enfermagem e programas de vacinação e medicamentos.',
    icone: '🏥',
    setorChave: 'servidores',
    partidoPresidente: 'PSD'
  },
  {
    sigla: 'CSPCCO',
    nome: 'Comissão de Segurança Pública e Combate ao Crime Organizado',
    area: 'Polícias, SUSP e Segurança Pública',
    descricao: 'Examina a legislação penal, combate às facções criminosas, reaparelhamento das polícias civil, militar e federal e sistema penitenciário.',
    icone: '🎖️',
    setorChave: 'militares_seguranca',
    partidoPresidente: 'PL'
  },
  {
    sigla: 'CTRAB',
    nome: 'Comissão de Trabalho',
    area: 'Relações de Trabalho e Emprego',
    descricao: 'Delibera sobre CLT, salário mínimo, negociação coletiva, relações sindicais, terceirização e proteção aos trabalhadores.',
    icone: '👷',
    setorChave: 'sindicatos',
    partidoPresidente: 'PDT'
  },
  {
    sigla: 'CMADS',
    nome: 'Comissão de Meio Ambiente e Desenvolvimento Sustentável',
    area: 'Ecologia, Clima e Transição Verde',
    descricao: 'Trata de código florestal, créditos de carbono, desmatamento, licenciamento ambiental, proteção aos biomas e transição energética.',
    icone: '🌿',
    setorChave: 'professores',
    partidoPresidente: 'PSOL'
  },
  {
    sigla: 'CME',
    nome: 'Comissão de Minas e Energia',
    area: 'Petróleo, Gás, Energia Elétrica e Mineração',
    descricao: 'Analisa o marco da energia solar e eólica, regulação de combustíveis, exploração de minérios, Petrobras e matriz elétrica.',
    icone: '⚡',
    setorChave: 'empresarios',
    partidoPresidente: 'REPUBLICANOS'
  },
  {
    sigla: 'CDHM',
    nome: 'Comissão de Direitos Humanos, Minorias e Igualdade Racial',
    area: 'Direitos Fundamentais e Minorias',
    descricao: 'Fiscaliza a garantia dos direitos humanos, proteção a populações vulneráveis, combate ao racismo e intolerância.',
    icone: '🕊️',
    setorChave: 'advogados',
    partidoPresidente: 'PT'
  },
  {
    sigla: 'CREDN',
    nome: 'Comissão de Relações Exteriores e de Defesa Nacional',
    area: 'Diplomacia, Forças Armadas e Tratados',
    descricao: 'Aprecia tratados internacionais, comércio exterior multilateral, modernização das Forças Armadas e soberania das fronteiras.',
    icone: '🌐',
    setorChave: 'militares_seguranca',
    partidoPresidente: 'PL'
  },
  {
    sigla: 'CCTI',
    nome: 'Comissão de Ciência, Tecnologia e Inovação',
    area: 'Pesquisa, Inteligência Artificial e Inovação',
    descricao: 'Incentiva a pesquisa científica, investimentos em semicondutores, inteligência artificial, startups e parque tecnológico nacional.',
    icone: '🔬',
    setorChave: 'professores',
    partidoPresidente: 'PSD'
  },
  {
    sigla: 'CCULT',
    nome: 'Comissão de Cultura',
    area: 'Artes, Patrimônio e Fomento Cultural',
    descricao: 'Delibera sobre Leis Paulo Gustavo e Aldir Blanc, patrimônio histórico, setor audiovisual, festivais e incentivo cultural.',
    icone: '🎭',
    setorChave: 'professores',
    partidoPresidente: 'PCdoB'
  },
  {
    sigla: 'CCOM',
    nome: 'Comissão de Comunicação',
    area: 'Radiodifusão, Internet e Redes Sociais',
    descricao: 'Examina a regulação de plataformas digitais, liberdade de expressão, outorgas de rádio e TV, telecomunicações e 5G.',
    icone: '📡',
    setorChave: 'evangelicos',
    partidoPresidente: 'REPUBLICANOS'
  },
  {
    sigla: 'CVT',
    nome: 'Comissão de Viação e Transportes',
    area: 'Rodovias, Ferrovias, Portos e Aviação',
    descricao: 'Avalia a malha rodoviária federal, concessões ferroviárias, infraestrutura portuária, trânsito e aviação civil.',
    icone: '🛣️',
    setorChave: 'agro',
    partidoPresidente: 'MDB'
  },
  {
    sigla: 'CDU',
    nome: 'Comissão de Desenvolvimento Urbano',
    area: 'Cidades, Habitação e Saneamento Básico',
    descricao: 'Cuida do programa Minha Casa Minha Vida, marco legal do saneamento, transporte coletivo e planejamento metropolitano.',
    icone: '🏙️',
    setorChave: 'operarios',
    partidoPresidente: 'UNIÃO'
  },
  {
    sigla: 'CPREV',
    nome: 'Comissão de Previdência, Assistência Social e Família',
    area: 'INSS, BPC, Bolsa Família e Valores',
    descricao: 'Delibera sobre regras da Previdência Social, LOAS/BPC, proteção integral à infância e assistência às famílias de baixa renda.',
    icone: '👨‍👩‍👧',
    setorChave: 'evangelicos',
    partidoPresidente: 'PL'
  },
  {
    sigla: 'CMULHER',
    nome: 'Comissão de Defesa dos Direitos da Mulher',
    area: 'Equidade de Gênero e Lei Maria da Penha',
    descricao: 'Combate à violência contra a mulher, igualdade salarial, licença-maternidade e incentivo ao empreendedorismo feminino.',
    icone: '👩',
    setorChave: 'servidores',
    partidoPresidente: 'PT'
  },
  {
    sigla: 'CPD',
    nome: 'Comissão de Defesa dos Direitos das Pessoas com Deficiência',
    area: 'Acessibilidade e Inclusão Social',
    descricao: 'Garante o Estatuto da Pessoa com Deficiência, cotas de trabalho, transporte adaptado e acesso à saúde e educação especial.',
    icone: '♿',
    setorChave: 'servidores',
    partidoPresidente: 'SOLIDARIEDADE'
  },
  {
    sigla: 'CIDOSO',
    nome: 'Comissão de Defesa dos Direitos da Pessoa Idosa',
    area: 'Estatuto do Idoso e Longevidade',
    descricao: 'Proteção aos aposentados, gratuidade no transporte, prioridade no atendimento e cuidados integrados de saúde para a terceira idade.',
    icone: '👴',
    setorChave: 'servidores',
    partidoPresidente: 'AVANTE'
  },
  {
    sigla: 'CINDIG',
    nome: 'Comissão da Amazônia e dos Povos Originários',
    area: 'Demarcação, Amazônia e Terras Indígenas',
    descricao: 'Proteção das reservas indígenas, preservação das florestas, combate ao garimpo ilegal e apoio a comunidades ribeirinhas.',
    icone: '🏹',
    setorChave: 'professores',
    partidoPresidente: 'REDE'
  },
  {
    sigla: 'CTUR',
    nome: 'Comissão de Turismo',
    area: 'Ecoturismo, Hotelaria e Eventos',
    descricao: 'Fomenta o ecoturismo nos estados, infraestrutura de hotéis, cruzeiros marítimos e atração de turistas internacionais.',
    icone: '🏖️',
    setorChave: 'empresarios',
    partidoPresidente: 'PSD'
  },
  {
    sigla: 'CESP',
    nome: 'Comissão do Esporte',
    area: 'Bolsa Atleta, Clubes e Prática Esportiva',
    descricao: 'Desenvolve a Lei Geral do Esporte, programas de formação de atletas de alto rendimento e infraestrutura esportiva comunitária.',
    icone: '⚽',
    setorChave: 'operarios',
    partidoPresidente: 'PP'
  },
  {
    sigla: 'CFFC',
    nome: 'Comissão de Fiscalização Financeira e Controle',
    area: 'Auditoria de Contas e TCU',
    descricao: 'Convoca ministros de Estado para prestar esclarecimentos sobre gastos públicos e fiscaliza contratos federais junto ao TCU.',
    icone: '🔍',
    setorChave: 'advogados',
    partidoPresidente: 'PL'
  },
  {
    sigla: 'CDC',
    nome: 'Comissão de Defesa do Consumidor',
    area: 'Código de Defesa do Consumidor e Procons',
    descricao: 'Protege direitos dos consumidores em face de concessionárias de energia, companhias aéreas, bancos e planos de saúde.',
    icone: '🛒',
    setorChave: 'advogados',
    partidoPresidente: 'REPUBLICANOS'
  },
  {
    sigla: 'CLP',
    nome: 'Comissão de Legislação Participativa',
    area: 'Iniciativas Populares e Sociedade Civil',
    descricao: 'Canal direto para que ONGs, sindicatos, associações de classe e cidadãos apresentem projetos de lei diretamente à Câmara.',
    icone: '🤝',
    setorChave: 'sindicatos',
    partidoPresidente: 'PT'
  },
  {
    sigla: 'CRI',
    nome: 'Comissão de Integração Nacional e Des. Regional',
    area: 'Semiárido, Sudene, Sudam e Transposição',
    descricao: 'Analisa obras de transposição do São Francisco, fundos constitucionais regionais (FNE, FNO, FCO) e redução de desigualdades.',
    icone: '🗺️',
    setorChave: 'agro',
    partidoPresidente: 'MDB'
  },
  {
    sigla: 'CAPPO',
    nome: 'Comissão de Administração e Serviço Público',
    area: 'Carreiras Federais e Concursos Públicos',
    descricao: 'Trata de planos de cargos e salários dos servidores públicos civis da União, concursos federais e modernização administrativa.',
    icone: '🏛️',
    setorChave: 'servidores',
    partidoPresidente: 'PT'
  }
];

export function getComissaoBySigla(sigla: string): ComissaoPermanente | undefined {
  return COMISSOES_PERMANENTES.find(c => c.sigla.toUpperCase() === sigla.toUpperCase());
}
