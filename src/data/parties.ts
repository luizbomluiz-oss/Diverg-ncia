import { PoliticalParty } from '../types';
import customPartiesJson from './customParties.json';

export const BUILTIN_PARTIES: PoliticalParty[] = [
  {
    id: 'pl',
    sigla: 'PL',
    simbolo: '🦅',
    nomeCompleto: 'Partido Liberal',
    numeroEleitoral: 22,
    fundacaoAno: 1985,
    sedeNacional: 'Brasília - DF (Complexo Brasil 21)',
    membrosFiliadosAprox: 820000,
    governadoresCount: 2,
    prefeitosCount: 512,
    caixaTotal: 185.0,
    fundoPartidarioAnual: 158.4,
    fundoEleitoral: 886.5,
    caixaParalelo: 85.0,
    arrecadacaoPrivadaMensal: 5.8,
    custoOperacionalMensal: 4.2,
    cor: '#1d4ed8',
    deputados: 99,
    senadores: 14,
    espectro: 'direita',
    posicaoAtual: 'oposicao',
    liderBancada: 'Altineu Côrtes (RJ)',
    presidentePartido: 'Valdemar Costa Neto',
    perfilPresidente: 'Veterano e pragmático articulador partidário. Prioriza fundo partidário, bancada forte, agronegócio e defesa do eleitorado conservador.',
    humorPresidente: -15,
    historiaResumo: 'Fundado originalmente na redemocratização e refundado em 2006 (fusão PL e Prona). Em 2021 filiou Jair Bolsonaro, transformando-se na maior bancada conservadora do Congresso Nacional.',
    faccoesInternas: [
      {
        nome: 'Ala Bolsonarista Raiz & Pauta de Costumes',
        lider: 'Nikolas Ferreira / Eduardo Bolsonaro',
        orientacao: 'Direita Conservadora Antissistema',
        pesoPct: 60,
        descricao: 'Focada em mobilização de redes sociais, pautas morais, oposição frontal ao governo e enfrentamento ao STF.'
      },
      {
        nome: 'Ala Valdemar & Centrão Fisiológico',
        lider: 'Valdemar Costa Neto / Altineu Côrtes',
        orientacao: 'Pragmatismo Orçamentário',
        pesoPct: 40,
        descricao: 'Prioriza controle de emendas, fundos eleitorais bilionários e negociação pragmática de verbas para bases regionais.'
      }
    ],
    escandalosHistoricos: [
      {
        id: 'pl-esc-01',
        titulo: 'Inquérito das Joias e Contas do Partido',
        descricao: 'Investigação da Polícia Federal e TSE sobre uso de recursos da sigla para custeio de viagens e assessorias paralelas de figuras da cúpula.',
        ano: 2023,
        valorDesviadoMi: 18.5,
        statusInvestigacao: 'denuncia_pgr',
        riscoCassacao: 'alto',
        envolvidosPrincipais: ['Valdemar Costa Neto', 'Ex-Assessores Presidenciais']
      },
      {
        id: 'pl-esc-02',
        titulo: 'Mensalão e Condenações Históricas',
        descricao: 'Repasses clandestinos de recursos do valerioduto na Câmara dos Deputados em 2005 envolvendo a cúpula da legenda.',
        ano: 2005,
        valorDesviadoMi: 35.0,
        statusInvestigacao: 'condenado',
        riscoCassacao: 'baixo',
        envolvidosPrincipais: ['Valdemar Costa Neto', 'Bispo Rodrigues']
      }
    ],
    interessesEstrategicos: [
      'Preservar isenções e créditos tributários do Agronegócio',
      'Liberação recorde de Emendas Pix e de Comissão',
      'Veto a pautas progressistas, regulação de mídia e aumento de impostos',
      'Controle de diretorias em estatais ou Ministério da Agricultura'
    ],
    lealdade: 25,
    pautasPrioritarias: [
      'Pauta de costumes conservadora e defesa dos valores tradicionais',
      'Garantia ampla de posse e porte de armas de fogo para cidadãos',
      'Defesa contundente do agronegócio e marco temporal de terras',
      'Redução do tamanho do Estado, corte de gastos e privatizações',
      'Limitação de decisões monocráticas e poderes de ministros do STF'
    ],
    alinhamentoEstratos: {
      classe_ab: 84,
      classe_c: 58,
      classe_de: 32
    },
    alinhamentoSetores: {
      operarios: 35,
      advogados: 42,
      professores: 20,
      empresarios: 88,
      mercado: 76,
      agro: 95,
      servidores: 28,
      militares_seguranca: 96,
      evangelicos: 95,
      sindicatos: 12
    },
    descricao: 'Maior bancada da Câmara dos Deputados. Principal força da direita e oposição conservadora, com base fortíssima no agronegócio, lideranças evangélicas e setores de segurança.',
    exigenciaMinisterio: 'Ministério da Agricultura ou Minas e Energia'
  },
  {
    id: 'pt',
    sigla: 'PT (FE Brasil)',
    simbolo: '⭐️',
    nomeCompleto: 'Federação Brasil da Esperança (PT, PCdoB, PV)',
    numeroEleitoral: 13,
    fundacaoAno: 1980,
    sedeNacional: 'Brasília - DF (SCS Quadra 2)',
    membrosFiliadosAprox: 1650000,
    governadoresCount: 4,
    prefeitosCount: 252,
    caixaTotal: 160.0,
    fundoPartidarioAnual: 142.5,
    fundoEleitoral: 614.8,
    caixaParalelo: 55.0,
    arrecadacaoPrivadaMensal: 4.9,
    custoOperacionalMensal: 3.8,
    cor: '#dc2626',
    deputados: 81,
    senadores: 9,
    espectro: 'esquerda',
    posicaoAtual: 'base',
    liderBancada: 'José Guimarães (CE)',
    presidentePartido: 'Gleisi Hoffmann',
    perfilPresidente: 'Combativa articuladora e dirigente partidária. Fiel defensora da soberania nacional, investimentos públicos e justiça tributária.',
    humorPresidente: 35,
    historiaResumo: 'Fundado em 1980 no Colégio Sion por sindicalistas, intelectuais e católicos progressistas. Eleito para a Presidência em 2002, 2006, 2010, 2014 e 2022, sendo a espinha dorsal da esquerda no Brasil.',
    faccoesInternas: [
      {
        nome: 'Construindo um Novo Brasil (CNB)',
        lider: 'Gleisi Hoffmann / José Guimarães / Lula',
        orientacao: 'Majoritária Moderada / Governista',
        pesoPct: 58,
        descricao: 'Comanda o partido e as articulações palacianas, privilegiando governabilidade, alianças amplas e investimentos sociais.'
      },
      {
        nome: 'Democracia Socialista & Esquerda Petista',
        lider: 'Lindbergh Farias / Rogério Carvalho',
        orientacao: 'Socialismo Democrático / Mobilização',
        pesoPct: 42,
        descricao: 'Pressiona o Palácio do Planalto por reformas econômicas profundas, fim do arrocho fiscal e rompimento com o Centrão.'
      }
    ],
    escandalosHistoricos: [
      {
        id: 'pt-esc-01',
        titulo: 'Operação Lava Jato & Esquema Petrobras',
        descricao: 'Megainvestigação sobre contratos superfaturados em refinarias da Petrobras e pagamentos para abastecer campanhas eleitorais.',
        ano: 2014,
        valorDesviadoMi: 420.0,
        statusInvestigacao: 'arquivado',
        riscoCassacao: 'baixo',
        envolvidosPrincipais: ['Ex-Dirigentes da Petrobras', 'Ex-Tesoureiros']
      },
      {
        id: 'pt-esc-02',
        titulo: 'Ação Penal 470 (Mensalão)',
        descricao: 'Esquema de compra de apoio parlamentar e pagamento de mesadas a deputados da base aliada durante o primeiro mandato.',
        ano: 2005,
        valorDesviadoMi: 101.5,
        statusInvestigacao: 'condenado',
        riscoCassacao: 'baixo',
        envolvidosPrincipais: ['José Dirceu', 'José Genoino', 'Delúbio Soares']
      }
    ],
    interessesEstrategicos: [
      'Hegemonia nos ministérios da área social e econômica (Fazenda, Casa Civil, MEC)',
      'Manutenção de investimentos do PAC e fortalecimento do BNDES',
      'Apoio a candidaturas petistas em prefeituras e governos estaduais',
      'Veto a privatizações de estatais estratégicas (Petrobras, Caixa, BB)'
    ],
    lealdade: 92,
    pautasPrioritarias: [
      'Aumento real do salário mínimo anual acima da inflação',
      'Tributação progressiva sobre super-ricos, dividendos e heranças',
      'Fortalecimento do Bolsa Família, SUS e Piso Nacional da Educação',
      'Investimento em infraestrutura pública via PAC e crédito pelo BNDES',
      'Proteção trabalhista à classe operária e motoristas de aplicativo'
    ],
    alinhamentoEstratos: {
      classe_ab: 28,
      classe_c: 54,
      classe_de: 92
    },
    alinhamentoSetores: {
      operarios: 94,
      advogados: 62,
      professores: 95,
      empresarios: 38,
      mercado: 32,
      agro: 25,
      servidores: 90,
      militares_seguranca: 30,
      evangelicos: 38,
      sindicatos: 98
    },
    descricao: 'Segunda maior bancada da Câmara e núcleo histórico da esquerda. Defende o Estado indutor do desenvolvimento, justiça distributiva e forte atuação em políticas sociais.',
    exigenciaMinisterio: 'Ministério da Fazenda ou Casa Civil'
  },
  {
    id: 'uniao',
    sigla: 'UNIÃO',
    simbolo: '🛡️',
    nomeCompleto: 'União Brasil',
    numeroEleitoral: 44,
    fundacaoAno: 2021,
    sedeNacional: 'Brasília - DF (Edifício Venâncio Shopping)',
    membrosFiliadosAprox: 1100000,
    governadoresCount: 4,
    prefeitosCount: 580,
    caixaTotal: 155.0,
    fundoPartidarioAnual: 124.0,
    fundoEleitoral: 536.5,
    caixaParalelo: 75.0,
    arrecadacaoPrivadaMensal: 3.9,
    custoOperacionalMensal: 3.1,
    cor: '#0284c7',
    deputados: 59,
    senadores: 8,
    espectro: 'centro_direita',
    posicaoAtual: 'centrao',
    liderBancada: 'Elmar Nascimento (BA)',
    presidentePartido: 'Antonio Rueda',
    perfilPresidente: 'Negociador implacável dos cofres partidários e cargos regionais. Prioriza recursos para obras e alianças de poder nos estados.',
    humorPresidente: 10,
    historiaResumo: 'Fruto da megafusão entre o Democratas (ex-PFL) e o PSL em 2021, reunindo a maior fatia de fundo partidário do país e lideranças regionais de alta envergadura.',
    faccoesInternas: [
      {
        nome: 'Ala Tradicional (Ex-DEM)',
        lider: 'ACM Neto / Ronaldo Caiado / Efraim Filho',
        orientacao: 'Liberal Conservador Tradicional',
        pesoPct: 52,
        descricao: 'Detém governos estaduais consolidados e foca em gestão fiscal, segurança pública e expansão agropecuária.'
      },
      {
        nome: 'Ala Operacional (Ex-PSL & Diretórios)',
        lider: 'Antonio Rueda / Elmar Nascimento',
        orientacao: 'Centrão Puro e Pragmatismo',
        pesoPct: 48,
        descricao: 'Controla a chave do cofre partidário, negociações com a Esplanada e liberação de emendas para prefeitos.'
      }
    ],
    escandalosHistoricos: [
      {
        id: 'uniao-esc-01',
        titulo: 'Esquema Codevasf & Emendas de Pavimentação',
        descricao: 'Inquérito da PF sobre superfaturamento de obras de asfalto contratadas pela Codevasf com verbas de emendas parlamentares.',
        ano: 2023,
        valorDesviadoMi: 85.0,
        statusInvestigacao: 'em_apuracao_pf',
        riscoCassacao: 'medio',
        envolvidosPrincipais: ['Empiteiros Regionais', 'Lideranças Parlamentares']
      },
      {
        id: 'uniao-esc-02',
        titulo: 'Laranjas do PSL em Minas e Pernambuco',
        descricao: 'Desvio de repasses do Fundo Eleitoral feminino para gráficas de fachada nas eleições de 2018.',
        ano: 2018,
        valorDesviadoMi: 12.0,
        statusInvestigacao: 'denuncia_pgr',
        riscoCassacao: 'medio',
        envolvidosPrincipais: ['Ex-Dirigentes do PSL']
      }
    ],
    interessesEstrategicos: [
      'Comando de ministérios com grande orçamento de obras (Integração, Cidades, Turismo)',
      'Controle da Codevasf, Dnit e superintendências regionais',
      'Liberação volumosa de emendas individuais e de bancada',
      'Autonomia de voto em pautas ideológicas e de costumes'
    ],
    lealdade: 58,
    pautasPrioritarias: [
      'Emendas parlamentares impositivas e controle orçamentário no Congresso',
      'Desoneração permanente da folha de pagamentos para setores produtivos',
      'Marco regulatório de infraestrutura e concessões à iniciativa privada',
      'Crédito rural e incentivo à agroindústria regional',
      'Autonomia dos municípios com fortalecimento do Fundo de Participação (FPM)'
    ],
    alinhamentoEstratos: {
      classe_ab: 76,
      classe_c: 56,
      classe_de: 48
    },
    alinhamentoSetores: {
      operarios: 45,
      advogados: 66,
      professores: 40,
      empresarios: 82,
      mercado: 74,
      agro: 86,
      servidores: 50,
      militares_seguranca: 76,
      evangelicos: 72,
      sindicatos: 30
    },
    descricao: 'Gigante do Centrão nascido da fusão entre DEM e PSL. Controla fundos partidários bilionários, bancadas regionais decisivas e cargos estratégicos em estatais.',
    exigenciaMinisterio: 'Ministério da Integração Nacional ou Comunicações'
  },
  {
    id: 'pp',
    sigla: 'PP',
    simbolo: '🌾',
    nomeCompleto: 'Progressistas',
    numeroEleitoral: 11,
    fundacaoAno: 1995,
    sedeNacional: 'Brasília - DF (Edifício CNC)',
    membrosFiliadosAprox: 1320000,
    governadoresCount: 2,
    prefeitosCount: 750,
    caixaTotal: 172.0,
    fundoPartidarioAnual: 95.8,
    fundoEleitoral: 417.2,
    caixaParalelo: 95.0,
    arrecadacaoPrivadaMensal: 3.6,
    custoOperacionalMensal: 2.8,
    cor: '#2563eb',
    deputados: 50,
    senadores: 7,
    espectro: 'centro_direita',
    posicaoAtual: 'centrao',
    liderBancada: 'Dr. Luizinho (RJ) / Arthur Lira (AL)',
    presidentePartido: 'Ciro Nogueira / Arthur Lira',
    perfilPresidente: 'Mestres do xadrez parlamentar em Brasília. Não dão ponto sem nó: exigem contrapartidas concretas em orçamento e ministérios.',
    humorPresidente: 5,
    historiaResumo: 'Herdeiro político da ARENA e do PDS. É a espinha dorsal do Centrão no Congresso Nacional há mais de três décadas.',
    faccoesInternas: [
      {
        nome: 'Ala Alagoas & Presidência da Câmara',
        lider: 'Arthur Lira',
        orientacao: 'Controle de Pauta & Orçamento',
        pesoPct: 55,
        descricao: 'Comanda a articulação das comissões, emendas impositivas e tramitação de PECs prioritárias.'
      },
      {
        nome: 'Ala Piauí & Senado',
        lider: 'Ciro Nogueira / Tereza Cristina',
        orientacao: 'Articulação Partidária Nacional & Agro',
        pesoPct: 45,
        descricao: 'Controla a executiva partidária, o fundo partidário e a interlocução com o agronegócio exportador.'
      }
    ],
    escandalosHistoricos: [
      {
        id: 'pp-esc-01',
        titulo: 'Orçamento Secreto & Emendas de Relator (RP9)',
        descricao: 'Distribuição opaca de dezenas de bilhões de reais em emendas para compra de fidelidade parlamentar em votações estratégicas.',
        ano: 2021,
        valorDesviadoMi: 350.0,
        statusInvestigacao: 'denuncia_pgr',
        riscoCassacao: 'medio',
        envolvidosPrincipais: ['Mesa Diretora da Câmara', 'Lideranças do Centrão']
      },
      {
        id: 'pp-esc-02',
        titulo: 'Inquérito dos Kits Robótica em Alagoas',
        descricao: 'Apurou superfaturamento milionário em contratos municipais de kits pedagógicos financiados com recursos do FNDE.',
        ano: 2023,
        valorDesviadoMi: 33.7,
        statusInvestigacao: 'reu_stf',
        riscoCassacao: 'alto',
        envolvidosPrincipais: ['Assessores da Presidência da Câmara']
      }
    ],
    interessesEstrategicos: [
      'Presidência da Caixa Econômica Federal e diretorias financeiras',
      'Comando das comissões mais ricas do Congresso (CMO e CCJ)',
      'Emendas parlamentares de custeio para saúde municipal (SUS)',
      'Palanque garantido para reeleição de governadores do PP no Nordeste e Sul'
    ],
    lealdade: 55,
    pautasPrioritarias: [
      'Comando das principais comissões temáticas da Câmara (CCJ, CMO, Saúde)',
      'Liberação tempestiva de Emendas de Relator e Transferências Especiais (Pix)',
      'Segurança jurídica e desonerações para o agronegócio exportador',
      'Incentivos fiscais a empresas regionais e recursos para a saúde municipal'
    ],
    alinhamentoEstratos: {
      classe_ab: 78,
      classe_c: 55,
      classe_de: 46
    },
    alinhamentoSetores: {
      operarios: 40,
      advogados: 62,
      professores: 35,
      empresarios: 85,
      mercado: 76,
      agro: 92,
      servidores: 45,
      militares_seguranca: 78,
      evangelicos: 75,
      sindicatos: 25
    },
    descricao: 'Pilar do fisiologismo pragmático em Brasília. Especialista na negociação de espaços no primeiro escalão em troca de votos em matérias econômicas.',
    exigenciaMinisterio: 'Ministério do Esporte ou Caixa Econômica Federal'
  },
  {
    id: 'psd',
    sigla: 'PSD',
    simbolo: '💼',
    nomeCompleto: 'Partido Social Democrático',
    numeroEleitoral: 55,
    fundacaoAno: 2011,
    sedeNacional: 'Brasília - DF (Setor Comercial Sul)',
    membrosFiliadosAprox: 420000,
    governadoresCount: 2,
    prefeitosCount: 885,
    caixaTotal: 130.0,
    fundoPartidarioAnual: 90.2,
    fundoEleitoral: 420.0,
    caixaParalelo: 45.0,
    arrecadacaoPrivadaMensal: 3.4,
    custoOperacionalMensal: 2.6,
    cor: '#ea580c',
    deputados: 45,
    senadores: 15,
    espectro: 'centro',
    posicaoAtual: 'base',
    liderBancada: 'Antonio Brito (BA)',
    presidentePartido: 'Gilberto Kassab',
    perfilPresidente: 'O grande estrategista do centro moderado brasileiro. Especialista em construir pontes com governos de qualquer matiz ideológica.',
    humorPresidente: 20,
    historiaResumo: 'Fundado em 2011 por Gilberto Kassab com o lema de não ser "nem de direita, nem de esquerda, nem de centro". Hoje comanda a maior bancada do Senado Federal.',
    faccoesInternas: [
      {
        nome: 'Ala Senado & Institucional',
        lider: 'Rodrigo Pacheco / Otto Alencar',
        orientacao: 'Mediação Institucional e STF',
        pesoPct: 50,
        descricao: 'Comanda a pauta do Senado Federal e mantém relações republicanas e equilibradas com a Suprema Corte.'
      },
      {
        nome: 'Ala Municipalista & São Paulo',
        lider: 'Gilberto Kassab / Tarcísio (Aliado)',
        orientacao: 'Pragmatismo Eleitoral Municipal',
        pesoPct: 50,
        descricao: 'Focada em dominar centenas de prefeituras no estado de São Paulo e no Centro-Sul.'
      }
    ],
    escandalosHistoricos: [
      {
        id: 'psd-esc-01',
        titulo: 'Delação JBS & Mesadas Partidárias',
        descricao: 'Investigações sobre repasses de executivos do grupo JBS para viabilizar apoio político e criação de diretórios.',
        ano: 2017,
        valorDesviadoMi: 58.0,
        statusInvestigacao: 'arquivado',
        riscoCassacao: 'baixo',
        envolvidosPrincipais: ['Dirigentes Nacionais do PSD']
      }
    ],
    interessesEstrategicos: [
      'Manutenção da Presidência do Senado Federal e comissões do Senado',
      'Espaço de destaque em Ministérios de Infraestrutura e Agricultura',
      'Expansão do partido em prefeituras do Sudeste (SP, MG, RJ)',
      'Estabilidade institucional e equilíbrio entre os Poderes'
    ],
    lealdade: 70,
    pautasPrioritarias: [
      'Pacto federativo e ampliação de repasses para prefeituras e governadores',
      'Segurança institucional e mediação de conflitos entre STF e Congresso',
      'Incentivo a energias renováveis, conectividade e cidades inteligentes',
      'Reforma tributária com autonomia federativa de estados e municípios'
    ],
    alinhamentoEstratos: {
      classe_ab: 72,
      classe_c: 66,
      classe_de: 52
    },
    alinhamentoSetores: {
      operarios: 55,
      advogados: 86,
      professores: 62,
      empresarios: 78,
      mercado: 80,
      agro: 72,
      servidores: 68,
      militares_seguranca: 60,
      evangelicos: 62,
      sindicatos: 48
    },
    descricao: 'Maior bancada do Senado Federal. Liderado por Gilberto Kassab e Rodrigo Pacheco, é o fiel da balança moderado e institucional da República.',
    exigenciaMinisterio: 'Ministério de Minas e Energia ou Agricultura'
  },
  {
    id: 'mdb',
    sigla: 'MDB',
    simbolo: '⚖️',
    nomeCompleto: 'Movimento Democrático Brasileiro',
    numeroEleitoral: 15,
    fundacaoAno: 1966,
    sedeNacional: 'Brasília - DF (Edifício Ulysses Guimarães)',
    membrosFiliadosAprox: 2080000,
    governadoresCount: 3,
    prefeitosCount: 840,
    caixaTotal: 145.0,
    fundoPartidarioAnual: 88.5,
    fundoEleitoral: 404.3,
    caixaParalelo: 70.0,
    arrecadacaoPrivadaMensal: 3.3,
    custoOperacionalMensal: 2.7,
    cor: '#16a34a',
    deputados: 44,
    senadores: 11,
    espectro: 'centro',
    posicaoAtual: 'base',
    liderBancada: 'Isnaldo Bulhões (AL)',
    presidentePartido: 'Baleia Rossi',
    perfilPresidente: 'Político institucional e negociador ponderado. Autor da PEC da Reforma Tributária, foca na estabilidade econômica e força municipalista.',
    humorPresidente: 25,
    historiaResumo: 'Maior partido histórico do Brasil. Foi a frente ampla de oposição durante a ditadura militar e base de sustentação de quase todos os presidentes da Nova República.',
    faccoesInternas: [
      {
        nome: 'MDB do Senado (Ala Tradicional)',
        lider: 'Renan Calheiros / Eduardo Braga / Jader Barbalho',
        orientacao: 'Centro-Esquerda / Pragmática',
        pesoPct: 50,
        descricao: 'Mais alinhada com o Planalto, controla relatorias de leis vitais e comissões senatórias.'
      },
      {
        nome: 'MDB da Câmara & São Paulo',
        lider: 'Baleia Rossi / Michel Temer',
        orientacao: 'Centro Liberal / Reformista',
        pesoPct: 50,
        descricao: 'Defende equilíbrio fiscal, Reforma Tributária, parcerias público-privadas e descentralização.'
      }
    ],
    escandalosHistoricos: [
      {
        id: 'mdb-esc-01',
        titulo: 'Inquérito do Quadrilhão do MDB',
        descricao: 'Denúncia da PGR sobre organização criminosa para desvio de recursos em estatais como Furnas, Petrobras e Transpetro.',
        ano: 2017,
        valorDesviadoMi: 290.0,
        statusInvestigacao: 'denuncia_pgr',
        riscoCassacao: 'medio',
        envolvidosPrincipais: ['Ex-Senadores', 'Ex-Ministros do MDB']
      }
    ],
    interessesEstrategicos: [
      'Ministérios fortes de planejamento, cidades e infraestrutura urbana',
      'Avanço de reformas econômicas estruturantes (Tributária e Fiscal)',
      'Verbas para cidades geridas por prefeitos emedebistas',
      'Preservação de cargos nos ministérios já ocupados (Planejamento, Cidades, Transportes)'
    ],
    lealdade: 68,
    pautasPrioritarias: [
      'Equilíbrio fiscal responsável e segurança aos investimentos privados',
      'Reforma Administrativa gradual para modernizar o serviço público',
      'Obras de infraestrutura viária, saneamento e habitação popular',
      'Descentralização de políticas públicas e governabilidade estável'
    ],
    alinhamentoEstratos: {
      classe_ab: 70,
      classe_c: 65,
      classe_de: 54
    },
    alinhamentoSetores: {
      operarios: 52,
      advogados: 84,
      professores: 60,
      empresarios: 76,
      mercado: 78,
      agro: 84,
      servidores: 66,
      militares_seguranca: 62,
      evangelicos: 64,
      sindicatos: 45
    },
    descricao: 'Partido mais capilarizado do Brasil, com presença em milhares de prefeituras. Pragmático e experiente na condução de grandes reformas estruturantes.',
    exigenciaMinisterio: 'Ministério do Planejamento ou Cidades'
  },
  {
    id: 'republicanos',
    sigla: 'REPUBLICANOS',
    simbolo: '🏛️',
    nomeCompleto: 'Republicanos',
    numeroEleitoral: 10,
    fundacaoAno: 2005,
    sedeNacional: 'Brasília - DF (SCS Quadra 4)',
    membrosFiliadosAprox: 490000,
    governadoresCount: 2,
    prefeitosCount: 430,
    caixaTotal: 108.0,
    fundoPartidarioAnual: 68.0,
    fundoEleitoral: 343.9,
    caixaParalelo: 35.0,
    arrecadacaoPrivadaMensal: 2.6,
    custoOperacionalMensal: 2.1,
    cor: '#0369a1',
    deputados: 41,
    senadores: 4,
    espectro: 'centro_direita',
    posicaoAtual: 'centrao',
    liderBancada: 'Hugo Motta (PB)',
    presidentePartido: 'Marcos Pereira',
    perfilPresidente: 'Líder evangélico e articulador habilidoso. Combina pautas de família e liberdade religiosa com negociação assertiva de ministérios estratégicos.',
    humorPresidente: 15,
    historiaResumo: 'Fundado em 2005 (antigo PRB), consolidou-se como o braço político conservador e evangélico moderno do Congresso, conquistando ministérios e prefeituras estratégicas.',
    faccoesInternas: [
      {
        nome: 'Ala Religiosa & Pauta de Costumes',
        lider: 'Marcos Pereira / Marcelo Crivella',
        orientacao: 'Conservadorismo Evangélico',
        pesoPct: 55,
        descricao: 'Defesa irrestrita de templos religiosos, valores familiares e entidades beneficentes.'
      },
      {
        nome: 'Ala Parlamentar Pragmática',
        lider: 'Hugo Motta / Tarcísio de Freitas (Governador)',
        orientacao: 'Centrão Desenvolvimentista',
        pesoPct: 45,
        descricao: 'Articulação de grandes projetos de infraestrutura, concessões e portos.'
      }
    ],
    escandalosHistoricos: [
      {
        id: 'rep-esc-01',
        titulo: 'Inquérito das Emendas de Saúde Municipal',
        descricao: 'Apuração sobre destinação concentrada de emendas parlamentares para fornecedores médicos específicos.',
        ano: 2022,
        valorDesviadoMi: 22.0,
        statusInvestigacao: 'em_apuracao_pf',
        riscoCassacao: 'baixo',
        envolvidosPrincipais: ['Ex-Prefeitos e Parlamentares']
      }
    ],
    interessesEstrategicos: [
      'Ministério dos Portos e Aeroportos ou Ministério das Comunicações',
      'Imunidade e segurança jurídica total para igrejas e templos de qualquer culto',
      'Palanque para eleição de senadores e governadores da bancada',
      'Emendas de investimento social para entidades filantrópicas'
    ],
    lealdade: 52,
    pautasPrioritarias: [
      'Liberdade religiosa e imunidade tributária para igrejas e entidades sociais',
      'Endurecimento da legislação penal e combate ostensivo a facções criminosas',
      'Apoio a microempreendedores individuais (MEI) e facilitação de crédito',
      'Veto a projetos que contrariem os valores da família tradicional'
    ],
    alinhamentoEstratos: {
      classe_ab: 64,
      classe_c: 72,
      classe_de: 58
    },
    alinhamentoSetores: {
      operarios: 50,
      advogados: 58,
      professores: 38,
      empresarios: 75,
      mercado: 68,
      agro: 78,
      servidores: 48,
      militares_seguranca: 86,
      evangelicos: 98,
      sindicatos: 28
    },
    descricao: 'Bancada altamente disciplinada e ligada a grandes denominações evangélicas. Combina pautas de costumes conservadoras com pragmatismo econômico.',
    exigenciaMinisterio: 'Ministério dos Portos e Aeroportos'
  },
  {
    id: 'pode',
    sigla: 'PODE',
    simbolo: '🤝',
    nomeCompleto: 'Podemos (fusão com PSC)',
    numeroEleitoral: 20,
    fundacaoAno: 1995,
    sedeNacional: 'Brasília - DF',
    membrosFiliadosAprox: 410000,
    governadoresCount: 0,
    prefeitosCount: 125,
    caixaTotal: 72.0,
    fundoPartidarioAnual: 42.0,
    fundoEleitoral: 246.5,
    caixaParalelo: 20.0,
    arrecadacaoPrivadaMensal: 1.5,
    custoOperacionalMensal: 1.4,
    cor: '#06b6d4',
    deputados: 18,
    senadores: 6,
    espectro: 'centro',
    posicaoAtual: 'centrao',
    liderBancada: 'Romero Rodrigues (PB)',
    presidentePartido: 'Renata Abreu',
    perfilPresidente: 'Líder dinâmica com foco em pautas éticas, fortalecimento de mulheres na política e defesa das classes médias urbanas.',
    humorPresidente: 10,
    interessesEstrategicos: [
      'Apoio orçamentário para municípios médios de São Paulo e Paraná',
      'Pautas de transparência e corte de privilégios de altos escalões',
      'Secretaria Especial ou Ministério do Turismo'
    ],
    lealdade: 50,
    pautasPrioritarias: [
      'Combate à corrupção, transparência orçamentária e fim do foro privilegiado',
      'Prisão após condenação em segunda instância',
      'Desoneração de impostos para pequenos empresários e profissionais liberais'
    ],
    alinhamentoEstratos: {
      classe_ab: 66,
      classe_c: 74,
      classe_de: 46
    },
    alinhamentoSetores: {
      operarios: 48,
      advogados: 76,
      professores: 56,
      empresarios: 72,
      mercado: 70,
      agro: 66,
      servidores: 56,
      militares_seguranca: 76,
      evangelicos: 70,
      sindicatos: 34
    },
    descricao: 'Partido de centro com discurso focado em ética na política, transparência pública e reformas pró-classe média.',
    exigenciaMinisterio: 'Secretaria Geral ou Ministério do Turismo'
  },
  {
    id: 'pdt',
    sigla: 'PDT',
    simbolo: '🌹',
    nomeCompleto: 'Partido Democrático Trabalhista',
    numeroEleitoral: 12,
    fundacaoAno: 1979,
    sedeNacional: 'Brasília - DF (SCS Quadra 1)',
    membrosFiliadosAprox: 1140000,
    governadoresCount: 1,
    prefeitosCount: 150,
    caixaTotal: 65.0,
    fundoPartidarioAnual: 38.0,
    fundoEleitoral: 174.5,
    caixaParalelo: 18.0,
    arrecadacaoPrivadaMensal: 1.4,
    custoOperacionalMensal: 1.3,
    cor: '#b91c1c',
    deputados: 18,
    senadores: 1,
    espectro: 'centro_esquerda',
    posicaoAtual: 'base',
    liderBancada: 'Afonso Motta (RS)',
    presidentePartido: 'Carlos Lupi',
    perfilPresidente: 'Comandante histórico do brizolismo. Inegociável na defesa dos direitos trabalhistas, previdenciários e escolas em tempo integral.',
    humorPresidente: 30,
    interessesEstrategicos: [
      'Ministério da Previdência Social e controle das políticas do INSS',
      'Fundo para ampliação da Educação Integral (CIEPs/Escolas Técnicas)',
      'Proteção contra reformas previdenciárias que aumentem idade mínima',
      'Valorização do salário mínimo e direitos do operariado'
    ],
    lealdade: 75,
    pautasPrioritarias: [
      'Revolução da Educação em Tempo Integral (CIEPs/Modelo Brizola)',
      'Defesa incondicional dos direitos trabalhistas da CLT e da indústria fabril',
      'Soberania nacional sobre recursos energéticos, minerais e hídricos',
      'Programa nacional de renegociação de dívidas das famílias trabalhadoras'
    ],
    alinhamentoEstratos: {
      classe_ab: 38,
      classe_c: 66,
      classe_de: 84
    },
    alinhamentoSetores: {
      operarios: 92,
      advogados: 70,
      professores: 94,
      empresarios: 46,
      mercado: 40,
      agro: 36,
      servidores: 86,
      militares_seguranca: 45,
      evangelicos: 42,
      sindicatos: 90
    },
    descricao: 'Histórico partido trabalhista herdeiro de Getúlio Vargas e Leonel Brizola. Tem forte ligação com professores, operários e defesa da indústria nacional.',
    exigenciaMinisterio: 'Ministério da Previdência Social'
  },
  {
    id: 'psb',
    sigla: 'PSB',
    simbolo: '🕊️',
    nomeCompleto: 'Partido Socialista Brasileiro',
    numeroEleitoral: 40,
    fundacaoAno: 1947,
    sedeNacional: 'Brasília - DF (SBN Quadra 1)',
    membrosFiliadosAprox: 640000,
    governadoresCount: 3,
    prefeitosCount: 310,
    caixaTotal: 68.0,
    fundoPartidarioAnual: 35.0,
    fundoEleitoral: 148.0,
    caixaParalelo: 22.0,
    arrecadacaoPrivadaMensal: 1.3,
    custoOperacionalMensal: 1.2,
    cor: '#e11d48',
    deputados: 14,
    senadores: 4,
    espectro: 'centro_esquerda',
    posicaoAtual: 'base',
    liderBancada: 'Gervásio Maia (PB)',
    presidentePartido: 'Carlos Siqueira',
    perfilPresidente: 'Dirigente ponderado com visão de social-democracia moderna, inovação tecnológica e sustentabilidade econômica.',
    humorPresidente: 40,
    interessesEstrategicos: [
      'Comando do Ministério do Desenvolvimento, Indústria e Comércio (MDIC)',
      'Programas de estímulo à Nova Indústria Brasil e inteligência artificial',
      'Transição energética limpa e atração de investimentos verdes globais'
    ],
    lealdade: 85,
    pautasPrioritarias: [
      'Nova Indústria Brasil, economia verde e inteligência artificial',
      'Transição energética sustentável e financiamento à inovação',
      'Ensino técnico profissionalizante integrado à rede pública',
      'Defesa das instituições republicanas e diálogo com o setor produtivo'
    ],
    alinhamentoEstratos: {
      classe_ab: 56,
      classe_c: 76,
      classe_de: 72
    },
    alinhamentoSetores: {
      operarios: 80,
      advogados: 75,
      professores: 90,
      empresarios: 65,
      mercado: 62,
      agro: 52,
      servidores: 80,
      militares_seguranca: 44,
      evangelicos: 46,
      sindicatos: 82
    },
    descricao: 'Partido de centro-esquerda pragmático e moderno, com tradição no Nordeste e laços sólidos com o vice-presidente da República.',
    exigenciaMinisterio: 'Ministério do Desenvolvimento, Indústria e Comércio'
  },
  {
    id: 'psol_rede',
    sigla: 'PSOL / REDE',
    simbolo: '🌻',
    nomeCompleto: 'Federação PSOL e Rede Sustentabilidade',
    numeroEleitoral: 50,
    fundacaoAno: 2004,
    sedeNacional: 'Brasília - DF',
    membrosFiliadosAprox: 320000,
    governadoresCount: 0,
    prefeitosCount: 5,
    caixaTotal: 42.0,
    fundoPartidarioAnual: 32.0,
    fundoEleitoral: 126.0,
    caixaParalelo: 5.0,
    arrecadacaoPrivadaMensal: 1.1,
    custoOperacionalMensal: 1.0,
    cor: '#eab308',
    deputados: 14,
    senadores: 0,
    espectro: 'extrema_esquerda',
    posicaoAtual: 'base',
    liderBancada: 'Erika Hilton (SP) / Guilherme Boulos (SP)',
    presidentePartido: 'Paula Coradi',
    perfilPresidente: 'Liderança socialista defensora de pautas radicais de direitos humanos, reforma agrária, demarcações e fim de concessões a ruralistas.',
    humorPresidente: 20,
    interessesEstrategicos: [
      'Veto total a cortes no orçamento social, SUS e Educação',
      'Avanço de demarcações de terras indígenas e proteção ambiental',
      'Apoio à campanha pelo Fim da Escala 6x1',
      'Ministério dos Povos Indígenas ou Meio Ambiente'
    ],
    lealdade: 78,
    pautasPrioritarias: [
      'Fim da escala de trabalho 6x1 e redução da jornada sem redução de salário',
      'Demarcação imediata de terras indígenas e combate ao desmatamento',
      'Auditoria cidadã da dívida pública e imposto sobre grandes fortunas',
      'Vinculação obrigatória de 10% do PIB para Saúde e Educação Públicas'
    ],
    alinhamentoEstratos: {
      classe_ab: 22,
      classe_c: 48,
      classe_de: 95
    },
    alinhamentoSetores: {
      operarios: 88,
      advogados: 65,
      professores: 98,
      empresarios: 15,
      mercado: 12,
      agro: 10,
      servidores: 94,
      militares_seguranca: 18,
      evangelicos: 25,
      sindicatos: 99
    },
    descricao: 'Ala esquerda combativa do Congresso. Lidera movimentos sociais de moradia, pautas ambientais radicais, direitos humanos e defesa dos servidores públicos.',
    exigenciaMinisterio: 'Ministério dos Povos Indígenas ou Meio Ambiente'
  },
  {
    id: 'psdb_cid',
    sigla: 'PSDB / CIDADANIA',
    simbolo: '🔷',
    nomeCompleto: 'Federação PSDB e Cidadania',
    numeroEleitoral: 45,
    fundacaoAno: 1988,
    sedeNacional: 'Brasília - DF',
    membrosFiliadosAprox: 1350000,
    governadoresCount: 3,
    prefeitosCount: 270,
    caixaTotal: 58.0,
    fundoPartidarioAnual: 30.5,
    fundoEleitoral: 147.0,
    caixaParalelo: 30.0,
    arrecadacaoPrivadaMensal: 1.2,
    custoOperacionalMensal: 1.1,
    cor: '#3b82f6',
    deputados: 13,
    senadores: 1,
    espectro: 'centro',
    posicaoAtual: 'oposicao',
    liderBancada: 'Adolfo Viana (BA)',
    presidentePartido: 'Marconi Perillo',
    perfilPresidente: 'Experiente ex-governador. Defende a reconstrução do PSDB com foco em eficiência de gestão, parcerias público-privadas e rigor nas contas.',
    humorPresidente: -10,
    interessesEstrategicos: [
      'Compromisso com metas fiscais rígidas e contenção de gastos públicos',
      'Concessões de infraestrutura rodoviária e ferroviária',
      'Espaço de diálogo técnico em agências reguladoras'
    ],
    lealdade: 35,
    pautasPrioritarias: [
      'Responsabilidade fiscal rígida, teto de gastos e metas inflacionárias',
      'Modernização da gestão pública e concessões de serviços ao setor privado',
      'Avaliação contínua de eficiência de políticas sociais e foco em resultados',
      'Defesa inegociável da estabilidade democrática e do Estado de Direito'
    ],
    alinhamentoEstratos: {
      classe_ab: 75,
      classe_c: 70,
      classe_de: 40
    },
    alinhamentoSetores: {
      operarios: 48,
      advogados: 88,
      professores: 66,
      empresarios: 82,
      mercado: 85,
      agro: 70,
      servidores: 62,
      militares_seguranca: 60,
      evangelicos: 50,
      sindicatos: 35
    },
    descricao: 'Artífice histórico do Plano Real. Defende economia de mercado liberal com regulação estatal eficiente e rigor fiscal.',
    exigenciaMinisterio: 'Ministério do Desenvolvimento Regional'
  },
  {
    id: 'novo',
    sigla: 'NOVO',
    simbolo: '🔶',
    nomeCompleto: 'Partido Novo',
    numeroEleitoral: 30,
    fundacaoAno: 2011,
    sedeNacional: 'São Paulo - SP',
    membrosFiliadosAprox: 42000,
    governadoresCount: 1,
    prefeitosCount: 18,
    caixaTotal: 25.0,
    fundoPartidarioAnual: 15.0,
    fundoEleitoral: 40.0,
    caixaParalelo: 2.0,
    arrecadacaoPrivadaMensal: 0.8,
    custoOperacionalMensal: 0.6,
    cor: '#f97316',
    deputados: 4,
    senadores: 1,
    espectro: 'direita',
    posicaoAtual: 'oposicao',
    liderBancada: 'Marcel van Hattem (RS)',
    presidentePartido: 'Eduardo Ribeiro',
    perfilPresidente: 'Liberal doutrinário. Firme contra qualquer aumento de impostos, privilégios estatais ou expansão da máquina pública.',
    humorPresidente: -30,
    interessesEstrategicos: [
      'Votação de projetos de privatização de empresas estatais',
      'Corte de gastos em ministérios e extinção de cargos comissionados',
      'Fim da estabilidade para novas contratações do serviço público'
    ],
    lealdade: 15,
    pautasPrioritarias: [
      'Privatização irrestrita de todas as estatais federais (Petrobras, BB, Caixa)',
      'Extinção imediata do Fundo Partidário e Eleitoral e corte drástico de despesas',
      'Fim da estabilidade do funcionalismo público e liberdade total de mercado',
      'Desregulamentação ampla da economia e simplificação tributária sem aumento de alíquotas'
    ],
    alinhamentoEstratos: {
      classe_ab: 96,
      classe_c: 52,
      classe_de: 15
    },
    alinhamentoSetores: {
      operarios: 22,
      advogados: 62,
      professores: 15,
      empresarios: 98,
      mercado: 99,
      agro: 88,
      servidores: 8,
      militares_seguranca: 70,
      evangelicos: 65,
      sindicatos: 5
    },
    descricao: 'Bancada liberal convicta. Alinhada de forma absoluta com a Faria Lima, investidores e empresários, faz oposição intransigente a gastos públicos.',
    exigenciaMinisterio: 'Ministério da Desestatização'
  },
  {
    id: 'outros',
    sigla: 'SOLIDARIEDADE / AVANTE',
    simbolo: '⚡',
    nomeCompleto: 'Solidariedade, Avante e Outras Legendas',
    numeroEleitoral: 77,
    fundacaoAno: 2013,
    sedeNacional: 'Brasília - DF',
    membrosFiliadosAprox: 350000,
    governadoresCount: 0,
    prefeitosCount: 160,
    caixaTotal: 48.0,
    fundoPartidarioAnual: 25.0,
    fundoEleitoral: 115.0,
    caixaParalelo: 40.0,
    arrecadacaoPrivadaMensal: 0.9,
    custoOperacionalMensal: 0.8,
    cor: '#64748b',
    deputados: 13,
    senadores: 0,
    espectro: 'centro',
    posicaoAtual: 'centrao',
    liderBancada: 'Aureo Ribeiro (RJ)',
    presidentePartido: 'Paulinho da Força / Luis Tibé',
    perfilPresidente: 'Veteranos do sindicalismo e articulação municipal. Foco direto em emendas orçamentárias e atendimento a demandas dos prefeitos.',
    humorPresidente: 15,
    interessesEstrategicos: [
      'Liberação rápida de emendas parlamentares para obras municipais',
      'Defesa de aposentadorias e direitos de trabalhadores informais',
      'Apoio eleitoral para reeleição da bancada nas capitais'
    ],
    lealdade: 55,
    pautasPrioritarias: [
      'Fomento ao microcrédito e trabalhadores informais e autônomos',
      'Liberação ágil de emendas para obras municipais em cidades médias e pequenas',
      'Defesa de direitos previdenciários básicos de trabalhadores de baixa renda'
    ],
    alinhamentoEstratos: {
      classe_ab: 45,
      classe_c: 62,
      classe_de: 70
    },
    alinhamentoSetores: {
      operarios: 75,
      advogados: 55,
      professores: 60,
      empresarios: 55,
      mercado: 50,
      agro: 50,
      servidores: 60,
      militares_seguranca: 55,
      evangelicos: 55,
      sindicatos: 75
    },
    descricao: 'Pequenas legendas do Centrão com foco em bases municipais e atendimento a pleitos pontuais de seus parlamentares.',
    exigenciaMinisterio: 'Secretaria de Relações Institucionais'
  }
];

/**
 * Partidos iniciais do jogo base, unindo os partidos nativos às customizações salvas nos arquivos do projeto.
 * Fica automaticamente disponível para todos os jogadores que acessarem o site.
 */
export const INITIAL_PARTIES: PoliticalParty[] = (() => {
  const customMap = new Map<string, PoliticalParty>();
  if (Array.isArray(customPartiesJson)) {
    customPartiesJson.forEach((p: any) => {
      if (p && p.id) customMap.set(p.id, p);
    });
  }
  return BUILTIN_PARTIES.map(p => customMap.get(p.id) || p).concat(
    Array.isArray(customPartiesJson) ? (customPartiesJson as PoliticalParty[]).filter(p => !BUILTIN_PARTIES.some(b => b.id === p.id)) : []
  );
})();
