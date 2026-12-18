import { GameState, Ideology, PoliticalParty } from '../types';
import { PRESET_CHARACTER_IDS } from '../types/politician';
import { syncAllNumericCharacterIds } from '../utils/politicianGenerator';
import { initializeCongressOfficeSlots } from '../utils/congress';
import { INITIAL_MINISTERS } from './ministers';
import { BRAZIL_GOVERNORS } from './governors';
import { INITIAL_STF } from './stf';
import { JURISTAS_DATABASE } from './juristasDatabase';
import { BANCO_SUPLENTES_DATABASE } from './bancoSuplentes';
import { CATALOG_LAWS } from './laws';
import { POOL_DECISIONS } from './events';
import { INITIAL_PARTIES } from './parties';
import { INITIAL_COUNTRIES } from './countries';
import { gerarBancoDeputados } from './deputados';
import { gerarBancoSenadores } from './senadores';
import { INITIAL_ECONOMY_SEGMENTS } from './economySegmentsData';
import { initAnnualBudgetPlan } from '../utils/annualBudgetLogic';
import { calculateSocialClassesForSM } from '../utils/economySimulation';
import { rollActions } from '../utils/actionLogic';
import { getInitialPreexistingSlots } from '../utils/industrySlotLogic';
import { getPoliticianDynamicAge, getPoliticianDynamicHealth } from '../utils/politicianEvaluator';
import { bindEntityToOffice } from '../utils/entityResolver';
import { getSavedBaseGameParameters } from '../utils/storage';
import customEntitiesJson from './customEntities.json';
import customTraitsJson from './customTraits.json';
import customSymbolsJson from './customSymbols.json';
import customPhotosJson from './customPhotos.json';

export interface PresetScenario {
  id: string;
  nome: string;
  subtitulo: string;
  descricao: string;
  dificuldade: 'facil' | 'realista' | 'hardcore';
  presidenteDefault: {
    characterId?: number;
    nome: string;
    sobrenome: string;
    partido: string;
    ideologia: Ideology;
    foto: string;
    slogan: string;
    reputacao: string;
  };
  modificadores: {
    popularidadeGeral: number;
    baseCongresso: number;
    oposicaoCongresso: number;
    pibGrowth: number;
    inflation: number;
    selic: number;
    dolar: number;
    orcamentoLivre: number;
  };
}

export const PRESET_SCENARIOS: PresetScenario[] = [
  {
    id: 'lula_2026',
    nome: 'Luiz Inácio Lula da Silva',
    subtitulo: 'A Continuidade Democrática',
    descricao: 'Reeleito pelo Partido dos Trabalhadores, busca consolidar programas sociais no terceiro mandato consecutivo. A oposição continua ferrenha.',
    dificuldade: 'realista',
    presidenteDefault: {
      characterId: PRESET_CHARACTER_IDS.LULA,
      nome: 'Luiz Inácio',
      sobrenome: 'Lula da Silva',
      partido: 'PT',
      ideologia: 'social_democrata',
      foto: 'https://upload.wikimedia.org/wikipedia/commons/f/f9/Foto_oficial_de_Luiz_In%C3%A1cio_Lula_da_Silva_%28ombros%29.jpg',
      slogan: 'O Brasil Feliz de Novo',
      reputacao: 'Negociador Histórico'
    },
    modificadores: {
      popularidadeGeral: 49,
      baseCongresso: 140,
      oposicaoCongresso: 190,
      pibGrowth: 2.2,
      inflation: 4.5,
      selic: 10.5,
      dolar: 5.45,
      orcamentoLivre: 45
    }
  },
  {
    id: 'flavio_2026',
    nome: 'Flávio Bolsonaro',
    subtitulo: 'A Herança Conservadora',
    descricao: 'Assumindo o legado da direita pelo PL, seu foco é o conservadorismo e o liberalismo econômico, mas enfrentará forte oposição da esquerda.',
    dificuldade: 'realista',
    presidenteDefault: {
      characterId: PRESET_CHARACTER_IDS.BOLSONARO,
      nome: 'Flávio',
      sobrenome: 'Bolsonaro',
      partido: 'PL',
      ideologia: 'conservador',
      foto: 'https://upload.wikimedia.org/wikipedia/commons/a/ad/Foto_oficial_do_senador_Fl%C3%A1vio_Bolsonaro_%28v._AgSen%29.jpg',
      slogan: 'Deus, Pátria, Família',
      reputacao: 'Herdeiro Político'
    },
    modificadores: {
      popularidadeGeral: 46,
      baseCongresso: 210,
      oposicaoCongresso: 140,
      pibGrowth: 2.1,
      inflation: 4.2,
      selic: 11.0,
      dolar: 5.60,
      orcamentoLivre: 40
    }
  },
  {
    id: 'marcal_2026',
    nome: 'Pablo Marçal',
    subtitulo: 'A Disrupção',
    descricao: 'Eleito de forma surpreendente, promete destravar a mentalidade do país. Terá que lidar com a absoluta falta de base tradicional no Congresso.',
    dificuldade: 'hardcore',
    presidenteDefault: {
      characterId: PRESET_CHARACTER_IDS.MARCAL,
      nome: 'Pablo',
      sobrenome: 'Marçal',
      partido: 'PRTB',
      ideologia: 'direita',
      foto: 'https://upload.wikimedia.org/wikipedia/commons/d/df/Pablo_Mar%C3%A7al.png',
      slogan: 'Destravando a Nação',
      reputacao: 'Outsider Digital'
    },
    modificadores: {
      popularidadeGeral: 42,
      baseCongresso: 30,
      oposicaoCongresso: 180,
      pibGrowth: 2.0,
      inflation: 4.8,
      selic: 11.5,
      dolar: 5.80,
      orcamentoLivre: 30
    }
  },
  {
    id: 'zema_2026',
    nome: 'Romeu Zema',
    subtitulo: 'Gestão e Eficiência',
    descricao: 'O ex-governador de Minas assume pelo Partido Novo com promessa de austeridade brutal. O funcionalismo público e a oposição prometem greves.',
    dificuldade: 'realista',
    presidenteDefault: {
      characterId: PRESET_CHARACTER_IDS.ZEMA,
      nome: 'Romeu',
      sobrenome: 'Zema',
      partido: 'NOVO',
      ideologia: 'liberal',
      foto: 'https://upload.wikimedia.org/wikipedia/commons/b/bd/Romeu_Zema%2C_December_2024_%28cropped%29.jpg',
      slogan: 'Um Brasil Eficiente',
      reputacao: 'Gestor Austero'
    },
    modificadores: {
      popularidadeGeral: 45,
      baseCongresso: 90,
      oposicaoCongresso: 150,
      pibGrowth: 2.5,
      inflation: 3.8,
      selic: 9.5,
      dolar: 5.20,
      orcamentoLivre: 35
    }
  },
  {
    id: 'caiado_2026',
    nome: 'Ronaldo Caiado',
    subtitulo: 'Segurança e Agro',
    descricao: 'Pelo PSD, com forte base no agronegócio e discurso focado em segurança pública. Tem apoio de setores moderados e de direita.',
    dificuldade: 'realista',
    presidenteDefault: {
      characterId: PRESET_CHARACTER_IDS.CAIADO,
      nome: 'Ronaldo',
      sobrenome: 'Caiado',
      partido: 'PSD',
      ideologia: 'conservador',
      foto: 'https://upload.wikimedia.org/wikipedia/commons/2/27/Ronaldo_Caiado_%28cropped%29.jpg',
      slogan: 'Ordem e Trabalho',
      reputacao: 'Líder Ruralista'
    },
    modificadores: {
      popularidadeGeral: 47,
      baseCongresso: 180,
      oposicaoCongresso: 140,
      pibGrowth: 2.6,
      inflation: 4.0,
      selic: 10.0,
      dolar: 5.30,
      orcamentoLivre: 40
    }
  },
  {
    id: 'renan_2026',
    nome: 'Renan Santos',
    subtitulo: 'A Nova Direita',
    descricao: 'Representando o Partido Missão, chega à presidência prometendo renovação e embate cultural, mas precisará provar que sabe negociar com a velha política.',
    dificuldade: 'hardcore',
    presidenteDefault: {
      characterId: PRESET_CHARACTER_IDS.RENAN_SANTOS,
      nome: 'Renan',
      sobrenome: 'Santos',
      partido: 'Missão',
      ideologia: 'liberal',
      foto: 'https://upload.wikimedia.org/wikipedia/commons/d/d3/Renan_Santos.jpg',
      slogan: 'A Verdadeira Renovação',
      reputacao: 'Ativista e Estrategista'
    },
    modificadores: {
      popularidadeGeral: 38,
      baseCongresso: 40,
      oposicaoCongresso: 170,
      pibGrowth: 2.1,
      inflation: 4.5,
      selic: 11.0,
      dolar: 5.50,
      orcamentoLivre: 35
    }
  },
  {
    id: 'cury_2026',
    nome: 'Augusto Cury',
    subtitulo: 'A Gestão da Emoção',
    descricao: 'Candidato pelo Avante, prometeu cuidar da saúde mental da nação e surpreendeu nas urnas. Falta base política e experiência executiva.',
    dificuldade: 'hardcore',
    presidenteDefault: {
      characterId: PRESET_CHARACTER_IDS.CURY,
      nome: 'Augusto',
      sobrenome: 'Cury',
      partido: 'Avante',
      ideologia: 'centro',
      foto: 'https://upload.wikimedia.org/wikipedia/commons/a/af/Augusto_Cury.jpg',
      slogan: 'Saúde Mental para o Brasil',
      reputacao: 'Escritor e Psiquiatra'
    },
    modificadores: {
      popularidadeGeral: 55,
      baseCongresso: 25,
      oposicaoCongresso: 100,
      pibGrowth: 1.5,
      inflation: 5.0,
      selic: 10.5,
      dolar: 5.40,
      orcamentoLivre: 45
    }
  },
  {
    id: 'samara_2026',
    nome: 'Samara Martins',
    subtitulo: 'O Poder Popular',
    descricao: 'A candidata da Unidade Popular (UP) venceu contra todas as expectativas. Vai tentar estatizar bancos e fazer reforma agrária sob ameaça de impeachment imediato.',
    dificuldade: 'hardcore',
    presidenteDefault: {
      characterId: PRESET_CHARACTER_IDS.SAMARA_MARTINS,
      nome: 'Samara',
      sobrenome: 'Martins',
      partido: 'UP',
      ideologia: 'esquerda',
      foto: 'https://upload.wikimedia.org/wikipedia/commons/d/d9/Samara_Martins_UP.jpg',
      slogan: 'O Brasil dos Trabalhadores',
      reputacao: 'Militante Socialista'
    },
    modificadores: {
      popularidadeGeral: 35,
      baseCongresso: 15,
      oposicaoCongresso: 280,
      pibGrowth: 0.5,
      inflation: 6.5,
      selic: 14.0,
      dolar: 6.50,
      orcamentoLivre: 20
    }
  }
];

import { rehydratePresetTraitsInState } from './presetPoliticians';

export function createInitialGameState(scenarioId: string = 'frente_ampla_equilibrio'): GameState {
  const scenario = PRESET_SCENARIOS.find(s => s.id === scenarioId) || PRESET_SCENARIOS[0];
  const mods = scenario.modificadores;

    // Configurar alinhamento partidário inicial de acordo com o presidente
    const initialParties: PoliticalParty[] = JSON.parse(JSON.stringify(INITIAL_PARTIES)).map((p: PoliticalParty) => {
      const isPlayerParty = p.sigla.toLowerCase().includes(scenario.presidenteDefault.partido.toLowerCase()) || 
                            p.id === scenario.presidenteDefault.partido.toLowerCase();
      
      if (isPlayerParty) {
        p.posicaoAtual = 'base';
        p.lealdade = 95;
        return p;
      }

      const ideol = scenario.presidenteDefault.ideologia;
      if (ideol === 'esquerda' || ideol === 'social_democrata') {
        if (['pt', 'psol_rede', 'psb', 'pdt'].includes(p.id)) {
          p.posicaoAtual = 'base';
          p.lealdade = p.id === 'pt' ? 95 : (p.id === 'psb' ? 85 : 75);
        } else if (['psd', 'mdb', 'uniao', 'pp', 'republicanos', 'pode', 'outros'].includes(p.id)) {
          p.posicaoAtual = 'centrao';
          p.lealdade = ['psd', 'mdb'].includes(p.id) ? 65 : 48;
        } else {
          p.posicaoAtual = 'oposicao';
          p.lealdade = 15;
        }
      } else if (ideol === 'conservador' || ideol === 'direita') {
        if (['pl', 'republicanos', 'novo'].includes(p.id)) {
          p.posicaoAtual = 'base';
          p.lealdade = p.id === 'pl' ? 95 : 80;
        } else if (['pp', 'uniao', 'psd', 'mdb', 'pode', 'psdb_cid', 'outros'].includes(p.id)) {
          p.posicaoAtual = 'centrao';
          p.lealdade = ['pp', 'uniao'].includes(p.id) ? 70 : 50;
        } else {
          p.posicaoAtual = 'oposicao';
          p.lealdade = 10;
        }
      } else if (ideol === 'liberal') {
        if (['novo', 'psdb_cid', 'uniao'].includes(p.id)) {
          p.posicaoAtual = 'base';
          p.lealdade = 85;
        } else if (['pl', 'pp', 'psd', 'mdb', 'republicanos', 'pode', 'outros'].includes(p.id)) {
          p.posicaoAtual = 'centrao';
          p.lealdade = 55;
        } else {
          p.posicaoAtual = 'oposicao';
          p.lealdade = 20;
        }
      } else {
        // Centro
        if (['psd', 'mdb', 'pode', 'psdb_cid'].includes(p.id)) {
          p.posicaoAtual = 'base';
          p.lealdade = 80;
        } else if (['uniao', 'pp', 'psb', 'pdt', 'republicanos', 'outros'].includes(p.id)) {
          p.posicaoAtual = 'centrao';
          p.lealdade = 55;
        } else {
          p.posicaoAtual = 'oposicao';
          p.lealdade = 25;
        }
      }
      return p;
    });

    const calculatedBaseDeputados = initialParties.filter(p => p.posicaoAtual === 'base').reduce((acc, p) => acc + p.deputados, 0);
    const calculatedCentraoDeputados = initialParties.filter(p => p.posicaoAtual === 'centrao').reduce((acc, p) => acc + p.deputados, 0);
    const calculatedOposicaoDeputados = initialParties.filter(p => p.posicaoAtual === 'oposicao').reduce((acc, p) => acc + p.deputados, 0);

    const calculatedBaseSenadores = initialParties.filter(p => p.posicaoAtual === 'base').reduce((acc, p) => acc + p.senadores, 0);
    const calculatedOposicaoSenadores = 81 - calculatedBaseSenadores;

    const initialActionsRoll = rollActions('jogando');

  let initialGameState: GameState = {
    id: crypto.randomUUID ? crypto.randomUUID() : Date.now().toString(),
    debugMode: true,
    lastSavedAt: Date.now(),
    mes: 1,
    ano: 1,
    presidente: { id: 'pres-001', ...scenario.presidenteDefault },
    dificuldade: scenario.dificuldade,
    isNegotiatingMinisterios: true,
    negotiationState: null,
    acoesMaximasTurno: initialActionsRoll.total,
    acoesRestantes: initialActionsRoll.total,
    d6RoladoEsteTurno: initialActionsRoll.total,
    detalhesRolagemAcoes: initialActionsRoll.detalhes,
    economia: {
      pibGrowth: mods.pibGrowth,
      inflation: mods.inflation,
      selic: mods.selic,
      unemployment: 7.6,
      dolar: mods.dolar,
      dividaPib: 76.5,
      orcamentoLivre: mods.orcamentoLivre,
      superavitDeficit: -32.5,
      reservaInternacional: 355,
      confiancaEmpresarial: 58,
      salarioMinimo: 1518,
      politicaSalarioMinimo: 'inflacao_pib',
      reajusteSalarioMinimoPct: 6.8,
      custoPrevidenciaAnualBi: 40.2,
      pressaoFolhaEmpresasPct: 9.0,
      populacaoMilhoes: 215.0,
      faixasEtarias: {
        populacaoPorIdade: Array.from({ length: 101 }, (_, i) => {
          if (i <= 14) return 2.81; // 0-14 children
          if (i >= 15 && i < 65) return 2.80; // 15-64 active workforce
          return Math.max(0.1, 1.4 - (i - 65) * 0.035); // 65-100 elderly tapering off
        }),
        criancasMilhoes: 42.2, // 0-14
        ativasMilhoes: 139.8,  // 15-64
        idososMilhoes: 20.5,   // 65+
        nascimentosAnoAtual: 2.6,
      },
      idadeAposentadoria: 65,
      taxaNatalidadePerMil: 13.5,
      politicaNatalidade: 'neutra',
      poderCompraIndice: 100.0,
      indicePrecosAcumulado: 1.0,
      idh: 0.760,
      expectativaVidaAnos: 76.5,
      qualificacaoTecnicaPct: 32.0,
      ensinoSuperiorPct: 21.0,
      mobilidadeUrbanaIndice: 70.0,
      classesSociais: calculateSocialClassesForSM(1518)
    },
    indicadoresSociais: {
      idh: 0.765,
      saudePublica: 58,
      educacaoIdeb: 60,
      criminalidade: 64,
      meioAmbiente: 52,
      infraestrutura: 48,
      pobrezaExtrema: 5.6
    },
    popularidade: {
      geral: mods.popularidadeGeral,
      rejeicao: 100 - mods.popularidadeGeral - 12,
      regioes: {
        nordeste: scenario.presidenteDefault.ideologia === 'social_democrata' || scenario.presidenteDefault.ideologia === 'esquerda' ? 68 : 42,
        sudeste: 52,
        sul: scenario.presidenteDefault.ideologia === 'conservador' || scenario.presidenteDefault.ideologia === 'liberal' ? 64 : 44,
        centro_oeste: scenario.presidenteDefault.ideologia === 'conservador' ? 68 : 46,
        norte: 55
      },
      classes: {
        classe_ab: scenario.presidenteDefault.ideologia === 'liberal' ? 62 : 46,
        classe_c: 54,
        classe_de: scenario.presidenteDefault.ideologia === 'social_democrata' || scenario.presidenteDefault.ideologia === 'esquerda' ? 64 : 45
      },
      grupos: {
        mercado: scenario.presidenteDefault.ideologia === 'liberal' ? 75 : 50,
        empresarios: scenario.presidenteDefault.ideologia === 'liberal' ? 82 : (scenario.presidenteDefault.ideologia === 'conservador' ? 76 : 46),
        agro: scenario.presidenteDefault.ideologia === 'conservador' ? 82 : 55,
        evangelicos: scenario.presidenteDefault.ideologia === 'conservador' ? 78 : 48,
        sindicatos: scenario.presidenteDefault.ideologia === 'social_democrata' || scenario.presidenteDefault.ideologia === 'esquerda' ? 80 : 35,
        operarios: scenario.presidenteDefault.ideologia === 'social_democrata' || scenario.presidenteDefault.ideologia === 'esquerda' ? 78 : 48,
        professores: scenario.presidenteDefault.ideologia === 'social_democrata' || scenario.presidenteDefault.ideologia === 'esquerda' ? 80 : 42,
        advogados: scenario.presidenteDefault.ideologia === 'liberal' ? 68 : 56,
        servidores: scenario.presidenteDefault.ideologia === 'social_democrata' || scenario.presidenteDefault.ideologia === 'esquerda' ? 66 : 52,
        militares_seguranca: scenario.presidenteDefault.ideologia === 'conservador' ? 76 : 52
      },
      historico: [
        {
          mes: 1,
          ano: 1,
          aprovacao: mods.popularidadeGeral,
          rejeicao: 100 - mods.popularidadeGeral - 12,
          pib: mods.pibGrowth,
          inflacao: mods.inflation
        }
      ]
    },
    congresso: {
      deputadosBase: calculatedBaseDeputados || mods.baseCongresso,
      deputadosCentrao: calculatedCentraoDeputados || (513 - mods.baseCongresso - mods.oposicaoCongresso),
      deputadosOposicao: calculatedOposicaoDeputados || mods.oposicaoCongresso,
      senadoresBase: calculatedBaseSenadores || Math.floor(mods.baseCongresso * 0.2),
      senadoresOposicao: calculatedOposicaoSenadores || (81 - Math.floor(mods.baseCongresso * 0.2)),
      relacaoPresidenteCamara: 60,
      relacaoPresidenteSenado: 65,
      governabilidade: Math.round(((calculatedBaseDeputados || mods.baseCongresso) / 513) * 100),
      emendasPagasAno: 0,
      emendasOrcamentoTotal: 25,
      climaCPI: 20,
      riscoImpeachment: 15
    },
    partidos: initialParties,
    deputados: gerarBancoDeputados(),
    senadores: gerarBancoSenadores(),
    ministros: JSON.parse(JSON.stringify(INITIAL_MINISTERS)),
    governadores: JSON.parse(JSON.stringify(BRAZIL_GOVERNORS)),
    stf: {
      ministros: JSON.parse(JSON.stringify(INITIAL_STF)),
      climaHarmonia: 70
    },
    bancoJuristas: JSON.parse(JSON.stringify(JURISTAS_DATABASE)),
    bancoSuplentes: JSON.parse(JSON.stringify(BANCO_SUPLENTES_DATABASE)),
    pgr: {
      id: 'pgr-paulo-gonet',
      nome: 'Paulo Gonet Branco',
      cargo: 'Procurador-Geral da República',
      idade: 63,
      tempoCarreiraMPF: 36,
      perfil: 'institucionalista',
      mesInicioMandato: 1,
      mandatoTerminoMes: 24,
      mesesMandatoCumpridos: 0,
      mandatosCumpridos: 1,
      origemEscolha: 'fora_da_lista',
      alinhamentoGoverno: 68,
      autonomia: 86,
      reputacaoMPF: 90,
      investigacoesAtivas: [],
      foto: '/photos/paulo_gonet.jpg',
      biografia: 'Subprocurador-Geral da República com perfil técnico e constitucionalista, mantendo discrição, rigor processual e prudência institucional.',
      acoesPropostasSTFCount: 2
    },
    leis: JSON.parse(JSON.stringify(CATALOG_LAWS)),
    decisoesPendentes: [],
    decisoesTomadas: [],
    feedSocial: [
      {
        id: 'post_init_1',
        autor: 'G1 Política',
        arroba: '@g1politica',
        avatar: '📰',
        conteudo: `Posse presidencial em Brasília: ${scenario.presidenteDefault.nome} ${scenario.presidenteDefault.sobrenome} sobe a rampa do Planalto sob aplausos e promete mandato histórico.`,
        curtidas: '45.2k',
        retweets: '8.4k',
        horario: 'Agora',
        tipo: 'noticia'
      },
      {
        id: 'post_init_2',
        autor: 'Faria Lima Elevator',
        arroba: '@FariaLimaElevator',
        avatar: '💼',
        conteudo: 'Ibovespa abre em alta com expectativa do anúncio da equipe econômica. Dólar opera cotado a R$ 5,35.',
        curtidas: '18.9k',
        retweets: '3.1k',
        horario: 'Há 15 min',
        tipo: 'apoio'
      },
      {
        id: 'post_init_3',
        autor: 'Cidadão Vigilante',
        arroba: '@brasileiro_puto',
        avatar: '🇧🇷',
        conteudo: 'Quero ver baixar o preço da picanha e da gasolina, o resto é conversa fiada de político!',
        curtidas: '9.3k',
        retweets: '2.2k',
        horario: 'Há 32 min',
        tipo: 'meme'
      }
    ],
    noticiasRecentes: [
      {
        manchete: 'Presidente assume Planalto com foco em estabilidade e crescimento',
        jornal: 'Folha de S.Paulo',
        tipo: 'boa'
      },
      {
        manchete: 'Centrão mapeia ministérios e avisa que cobrará caro por apoio no Congresso',
        jornal: 'O Globo',
        tipo: 'neutra'
      }
    ],
    emendasDisponibilizadasEsteMes: 0,
    aliquotaImposto: 33,
    impostoConsumo: 15,
    impostoIndustria: 10,
    impostoRenda: 8,
    impostoUnicoAtivo: false,
    investimentoInfra: 22,
    promessas: [],
    acordosBarganha: [],
    custoBarganhaMultiplicador: 1.0,
    historicoOrcamentosAnuais: [],
    countries: JSON.parse(JSON.stringify(INITIAL_COUNTRIES)),
    economiaSegmentos: JSON.parse(JSON.stringify(INITIAL_ECONOMY_SEGMENTS)),
    construcoesEmAndamento: [],
    slotsOcupados: getInitialPreexistingSlots(),
    aprovacaoMunicipal: {},
    pibRegional: {},
    statusJogo: 'jogando',
    vicePresident: {
      nome: 'Geraldo',
      sobrenome: 'Alckmin',
      partido: 'PSB',
      ideologia: scenario.presidenteDefault.ideologia === 'esquerda' || scenario.presidenteDefault.ideologia === 'social_democrata' ? 'centro' : 'direita',
      traco: 'Articulador',
      apoioCongressoBonus: 10,
      apoioRegiaoId: 'sudeste',
      apoioRegiaoBonus: 15,
      lealdade: 90,
      descricao: 'Político experiente de São Paulo, ex-governador e ex-adversário. Atua como pilar de estabilidade na articulação política nacional.'
    }
  };

  initialGameState.planoOrcamentarioAnual = initAnnualBudgetPlan(initialGameState, 1);
  initialGameState = bindEntityToOffice(initialGameState);
  syncAllNumericCharacterIds(initialGameState);
  initializeCongressOfficeSlots(initialGameState);
  rehydratePresetTraitsInState(initialGameState);

  // Inicializa a Idade e Saúde dinâmicas calculadas pelo motor para todos os atores políticos
  const updateInitialEntityAgeAndHealth = (entity: any) => {
    if (!entity) return;
    entity.idade = getPoliticianDynamicAge(entity, 2026, 1);
    entity.saude = getPoliticianDynamicHealth(entity, initialGameState);
  };

  if (initialGameState.presidente) updateInitialEntityAgeAndHealth(initialGameState.presidente);
  if (initialGameState.pgr) updateInitialEntityAgeAndHealth(initialGameState.pgr);
  if (Array.isArray(initialGameState.deputados)) initialGameState.deputados.forEach(updateInitialEntityAgeAndHealth);
  if (Array.isArray(initialGameState.ministros)) initialGameState.ministros.forEach(updateInitialEntityAgeAndHealth);
  if (Array.isArray(initialGameState.governadores)) initialGameState.governadores.forEach(updateInitialEntityAgeAndHealth);
  if (Array.isArray(initialGameState.bancoSuplentes)) initialGameState.bancoSuplentes.forEach(updateInitialEntityAgeAndHealth);
  if (initialGameState.stf?.ministros) initialGameState.stf.ministros.forEach(updateInitialEntityAgeAndHealth);

  // Reconcilia e aplica parâmetros base salvos no Modo Debug pelo jogador
  const customBaseParams = getSavedBaseGameParameters();
  if (customBaseParams) {
    if (typeof customBaseParams.debugMode === 'boolean') {
      initialGameState.debugMode = customBaseParams.debugMode;
    }
    if (Array.isArray(customBaseParams.partidos) && customBaseParams.partidos.length > 0) {
      initialGameState.partidos = customBaseParams.partidos;
    }
    if (customBaseParams.countryFlag) initialGameState.countryFlag = customBaseParams.countryFlag;
    if (customBaseParams.countryName) initialGameState.countryName = customBaseParams.countryName;
    if (customBaseParams.countryCoatOfArms) initialGameState.countryCoatOfArms = customBaseParams.countryCoatOfArms;
    if (customBaseParams.customSymbols) initialGameState.customSymbols = customBaseParams.customSymbols;
    if (customBaseParams.deletedSymbolIds) initialGameState.deletedSymbolIds = customBaseParams.deletedSymbolIds;
    if (customBaseParams.deletedTraitIds) initialGameState.deletedTraitIds = customBaseParams.deletedTraitIds;
    if (customBaseParams.deletedEntityIds) initialGameState.deletedEntityIds = customBaseParams.deletedEntityIds;
    if (customBaseParams.deletedPhotoIds) initialGameState.deletedPhotoIds = customBaseParams.deletedPhotoIds;
    if (customBaseParams.photoLibrary) initialGameState.photoLibrary = customBaseParams.photoLibrary;
    if (customBaseParams.customTraits) initialGameState.customTraits = customBaseParams.customTraits;
    if (customBaseParams.customEntities) initialGameState.customEntities = customBaseParams.customEntities;
    if (Array.isArray(customEntitiesJson) && customEntitiesJson.length > 0) {
      if (!Array.isArray(initialGameState.customEntities)) initialGameState.customEntities = [];
      customEntitiesJson.forEach((e: any) => {
        if (e && !initialGameState.customEntities!.some(c => c.id === e.id)) {
          initialGameState.customEntities!.push(e);
        }
      });
    }
    if (customTraitsJson && typeof customTraitsJson === 'object' && Object.keys(customTraitsJson).length > 0) {
      initialGameState.customTraits = {
        ...(initialGameState.customTraits || {}),
        ...(customTraitsJson as any)
      };
    }
    if (Array.isArray(customSymbolsJson) && customSymbolsJson.length > 0) {
      if (!Array.isArray(initialGameState.customSymbols)) initialGameState.customSymbols = [];
      customSymbolsJson.forEach((s: any) => {
        if (s && !initialGameState.customSymbols!.some(x => x.id === s.id)) {
          initialGameState.customSymbols!.push(s);
        }
      });
    }
    if (Array.isArray(customPhotosJson) && customPhotosJson.length > 0) {
      if (!Array.isArray(initialGameState.photoLibrary)) initialGameState.photoLibrary = [];
      customPhotosJson.forEach((p: any) => {
        if (p && !initialGameState.photoLibrary!.some(x => x.id === p.id)) {
          initialGameState.photoLibrary!.push(p);
        }
      });
    }
    if (customBaseParams.characters) {
      initialGameState.characters = {
        ...(initialGameState.characters || {}),
        ...customBaseParams.characters
      };
    }
    if (Array.isArray(customBaseParams.deputados) && customBaseParams.deputados.length > 0) {
      initialGameState.deputados = customBaseParams.deputados;
    }
    if (Array.isArray(customBaseParams.senadores) && customBaseParams.senadores.length > 0) {
      initialGameState.senadores = customBaseParams.senadores;
    }
    if (Array.isArray(customBaseParams.leis) && customBaseParams.leis.length > 0) {
      initialGameState.leis = customBaseParams.leis;
    }
    if (customBaseParams.popularidade) initialGameState.popularidade = { ...initialGameState.popularidade, ...customBaseParams.popularidade };
    if (customBaseParams.economia) initialGameState.economia = { ...initialGameState.economia, ...customBaseParams.economia };
    if (customBaseParams.stf) initialGameState.stf = { ...initialGameState.stf, ...customBaseParams.stf };
    if (customBaseParams.pgr) initialGameState.pgr = { ...initialGameState.pgr, ...customBaseParams.pgr };
    if (customBaseParams.bancoSuplentes) initialGameState.bancoSuplentes = customBaseParams.bancoSuplentes;
    if (customBaseParams.bancoJuristas) initialGameState.bancoJuristas = customBaseParams.bancoJuristas;
    if (customBaseParams.bancoDeputados) initialGameState.bancoDeputados = customBaseParams.bancoDeputados;
    if (customBaseParams.bancoSenadores) initialGameState.bancoSenadores = customBaseParams.bancoSenadores;
    if (customBaseParams.bancoGovernadores) initialGameState.bancoGovernadores = customBaseParams.bancoGovernadores;
    if (customBaseParams.bancoPrefeitos) initialGameState.bancoPrefeitos = customBaseParams.bancoPrefeitos;
    if (customBaseParams.prefeitos) initialGameState.prefeitos = customBaseParams.prefeitos;
    if (customBaseParams.governadores) initialGameState.governadores = customBaseParams.governadores;
    if (customBaseParams.ministros) initialGameState.ministros = customBaseParams.ministros;
    if (customBaseParams.parametrosFabricasCustom) initialGameState.parametrosFabricasCustom = customBaseParams.parametrosFabricasCustom;
    if (customBaseParams.formulasEconomicasCustom) initialGameState.formulasEconomicasCustom = customBaseParams.formulasEconomicasCustom;
    if (customBaseParams.fatorProducaoGlobalPorNivel !== undefined) initialGameState.fatorProducaoGlobalPorNivel = customBaseParams.fatorProducaoGlobalPorNivel;
    if (customBaseParams.fatorMargemLucroGlobal !== undefined) initialGameState.fatorMargemLucroGlobal = customBaseParams.fatorMargemLucroGlobal;
    if (customBaseParams.fatorArrecadacaoImpostoGlobal !== undefined) initialGameState.fatorArrecadacaoImpostoGlobal = customBaseParams.fatorArrecadacaoImpostoGlobal;
    if (customBaseParams.fatorCrescimentoPibBase !== undefined) initialGameState.fatorCrescimentoPibBase = customBaseParams.fatorCrescimentoPibBase;
    if (customBaseParams.fatorSensibilidadeSelicPib !== undefined) initialGameState.fatorSensibilidadeSelicPib = customBaseParams.fatorSensibilidadeSelicPib;
    if (customBaseParams.fatorSensibilidadeInflacaoPib !== undefined) initialGameState.fatorSensibilidadeInflacaoPib = customBaseParams.fatorSensibilidadeInflacaoPib;
    if (customBaseParams.fatorSensibilidadeImpostosPib !== undefined) initialGameState.fatorSensibilidadeImpostosPib = customBaseParams.fatorSensibilidadeImpostosPib;
    if (customBaseParams.aliquotaImposto !== undefined) initialGameState.aliquotaImposto = customBaseParams.aliquotaImposto;

    // Purge deleted entities if any
    if (Array.isArray(customBaseParams.deletedEntityIds) && customBaseParams.deletedEntityIds.length > 0) {
      const delSet = new Set(customBaseParams.deletedEntityIds.map(String));
      const filterOut = (list?: any[]) => {
        if (!Array.isArray(list)) return list;
        return list.filter(item => !delSet.has(String(item.id)) && !delSet.has(String(item.characterId)) && !delSet.has(String(item.nome)));
      };
      if (initialGameState.deputados) initialGameState.deputados = filterOut(initialGameState.deputados) || [];
      if (initialGameState.senadores) initialGameState.senadores = filterOut(initialGameState.senadores) || [];
      if (initialGameState.ministros) initialGameState.ministros = filterOut(initialGameState.ministros) || [];
      if (initialGameState.governadores) initialGameState.governadores = filterOut(initialGameState.governadores) || [];
      if (initialGameState.bancoSuplentes) initialGameState.bancoSuplentes = filterOut(initialGameState.bancoSuplentes) || [];
      if (initialGameState.bancoJuristas) initialGameState.bancoJuristas = filterOut(initialGameState.bancoJuristas) || [];
      if (initialGameState.stf?.ministros) initialGameState.stf.ministros = filterOut(initialGameState.stf.ministros) || [];
      if (initialGameState.prefeitos && typeof initialGameState.prefeitos === 'object') {
        const nextPref: Record<string, any> = {};
        for (const [k, p] of Object.entries(initialGameState.prefeitos)) {
          if (!delSet.has(String((p as any).id)) && !delSet.has(String((p as any).characterId)) && !delSet.has(String((p as any).nome)) && !delSet.has(k)) {
            nextPref[k] = p;
          }
        }
        initialGameState.prefeitos = nextPref;
      }
    }

    // Purge deleted traits if any
    if (Array.isArray(customBaseParams.deletedTraitIds) && customBaseParams.deletedTraitIds.length > 0) {
      const delTraitSet = new Set(customBaseParams.deletedTraitIds.map(String));
      const cleanTraits = (traits?: string[]) => {
        if (!Array.isArray(traits)) return traits;
        return traits.filter(t => !delTraitSet.has(String(t)));
      };
      if (initialGameState.presidente?.traits) initialGameState.presidente.traits = cleanTraits(initialGameState.presidente.traits) || [];
      if (initialGameState.deputados) initialGameState.deputados.forEach(d => { if (d.traits) d.traits = cleanTraits(d.traits); });
      if (initialGameState.senadores) initialGameState.senadores.forEach(s => { if (s.traits) s.traits = cleanTraits(s.traits); });
      if (initialGameState.ministros) initialGameState.ministros.forEach(m => { if (m.traits) m.traits = cleanTraits(m.traits); });
      if (initialGameState.governadores) initialGameState.governadores.forEach(g => { if (g.traits) g.traits = cleanTraits(g.traits); });
      if (initialGameState.stf?.ministros) initialGameState.stf.ministros.forEach(j => { if (j.traits) j.traits = cleanTraits(j.traits); });
      if (initialGameState.bancoSuplentes) initialGameState.bancoSuplentes.forEach(s => { if (s.traits) s.traits = cleanTraits(s.traits); });
    }
  }

  return initialGameState;
}
