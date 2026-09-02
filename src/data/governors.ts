import { Governor } from '../types';

export const BRAZIL_GOVERNORS: Governor[] = [
  // SUDESTE
  {
    uf: 'SP',
    estado: 'São Paulo',
    regiao: 'sudeste',
    nome: 'Tarcísio da Freitas',
    partido: 'Republicanos',
    aprovacaoLocal: 68,
    afinidadeGoverno: 45,
    demandaAtual: 'Extensão do Trem Intercidades e renegociação dos indexadores da dívida paulista com a União.',
    atendida: false
  },
  {
    uf: 'RJ',
    estado: 'Rio de Janeiro',
    regiao: 'sudeste',
    nome: 'Cláudio Castrista',
    partido: 'PL',
    aprovacaoLocal: 42,
    afinidadeGoverno: 35,
    demandaAtual: 'Regime de Recuperação Fiscal e apoio da Força Nacional contra milícias e narcotráfico.',
    atendida: false
  },
  {
    uf: 'MG',
    estado: 'Minas Gerais',
    regiao: 'sudeste',
    nome: 'Romeu Zemazinho',
    partido: 'NOVO',
    aprovacaoLocal: 64,
    afinidadeGoverno: 30,
    demandaAtual: 'Federalização de estatais (Cemig e Copasa) para abater R$ 160 bilhões da dívida com o Tesouro.',
    atendida: false
  },
  {
    uf: 'ES',
    estado: 'Espírito Santo',
    regiao: 'sudeste',
    nome: 'Renato Casagrandão',
    partido: 'PSB',
    aprovacaoLocal: 72,
    afinidadeGoverno: 80,
    demandaAtual: 'Duplicação da BR-101 e manutenção dos incentivos fiscais portuários na Reforma Tributária.',
    atendida: false
  },

  // SUL
  {
    uf: 'RS',
    estado: 'Rio Grande do Sul',
    regiao: 'sul',
    nome: 'Eduardo Leitinho',
    partido: 'PSDB',
    aprovacaoLocal: 58,
    afinidadeGoverno: 60,
    demandaAtual: 'Fundo federal permanente de reconstrução e prevenção climática contra enchentes.',
    atendida: false
  },
  {
    uf: 'PR',
    estado: 'Paraná',
    regiao: 'sul',
    nome: 'Ratinho Juniores',
    partido: 'PSD',
    aprovacaoLocal: 74,
    afinidadeGoverno: 50,
    demandaAtual: 'Concessões de pedágio do Anel de Integração e ampliação da Ferroeste.',
    atendida: false
  },
  {
    uf: 'SC',
    estado: 'Santa Catarina',
    regiao: 'sul',
    nome: 'Jorginho Mello',
    partido: 'PL',
    aprovacaoLocal: 66,
    afinidadeGoverno: 25,
    demandaAtual: 'Obras de dragagem nos portos e repasse emergencial para contenção de cheias no Vale do Itajaí.',
    atendida: false
  },

  // NORDESTE
  {
    uf: 'BA',
    estado: 'Bahia',
    regiao: 'nordeste',
    nome: 'Jerônimo Rodrigues',
    partido: 'PT',
    aprovacaoLocal: 59,
    afinidadeGoverno: 95,
    demandaAtual: 'Conclusão da FIOL (Ferrovia Oeste-Leste) e incentivos federais para a fábrica da BYD em Camaçari.',
    atendida: false
  },
  {
    uf: 'PE',
    estado: 'Pernambuco',
    regiao: 'nordeste',
    nome: 'Raquel Lira',
    partido: 'PSDB',
    aprovacaoLocal: 52,
    afinidadeGoverno: 70,
    demandaAtual: 'Recursos para a Adutora do Agreste e conclusão da Ferrovia Transnordestina no trecho de Suape.',
    atendida: false
  },
  {
    uf: 'CE',
    estado: 'Ceará',
    regiao: 'nordeste',
    nome: 'Elmano de Freitas',
    partido: 'PT',
    aprovacaoLocal: 61,
    afinidadeGoverno: 92,
    demandaAtual: 'Incentivos para o Hub de Hidrogênio Verde no Porto do Pecém e segurança nas divisas.',
    atendida: false
  },
  {
    uf: 'MA',
    estado: 'Maranhão',
    regiao: 'nordeste',
    nome: 'Carlos Brandão',
    partido: 'PSB',
    aprovacaoLocal: 63,
    afinidadeGoverno: 88,
    demandaAtual: 'Pavimentação de rodovias federais e ampliação do Bolsa Família nas comunidades ribeirinhas.',
    atendida: false
  },
  {
    uf: 'PB',
    estado: 'Paraíba',
    regiao: 'nordeste',
    nome: 'João Azevêdo',
    partido: 'PSB',
    aprovacaoLocal: 68,
    afinidadeGoverno: 90,
    demandaAtual: 'Ramal do Rio Piancó da Transposição do São Francisco.',
    atendida: false
  },
  {
    uf: 'RN',
    estado: 'Rio Grande do Norte',
    regiao: 'nordeste',
    nome: 'Fátima Bezerra',
    partido: 'PT',
    aprovacaoLocal: 49,
    afinidadeGoverno: 96,
    demandaAtual: 'Leilões federais de energia eólica offshore e recuperação de estradas estaduais.',
    atendida: false
  },
  {
    uf: 'AL',
    estado: 'Alagoas',
    regiao: 'nordeste',
    nome: 'Paulo Dantas',
    partido: 'MDB',
    aprovacaoLocal: 60,
    afinidadeGoverno: 85,
    demandaAtual: 'Repasses do SUS para o Hospital do Coração e ampliação do Canal do Sertão.',
    atendida: false
  },
  {
    uf: 'PI',
    estado: 'Piauí',
    regiao: 'nordeste',
    nome: 'Rafael Fonteles',
    partido: 'PT',
    aprovacaoLocal: 72,
    afinidadeGoverno: 95,
    demandaAtual: 'Porto de Luís Correia e instalação do polo de Inteligência Artificial e energia solar.',
    atendida: false
  },
  {
    uf: 'SE',
    estado: 'Sergipe',
    regiao: 'nordeste',
    nome: 'Fábio Mitidieri',
    partido: 'PSD',
    aprovacaoLocal: 62,
    afinidadeGoverno: 75,
    demandaAtual: 'Projetos do gás no mar de Sergipe pela Petrobras e ponte Neópolis-Penedo.',
    atendida: false
  },

  // CENTRO-OESTE
  {
    uf: 'GO',
    estado: 'Goiás',
    regiao: 'centro_oeste',
    nome: 'Ronaldo Caiadão',
    partido: 'União Brasil',
    aprovacaoLocal: 82,
    afinidadeGoverno: 40,
    demandaAtual: 'Preservação da autonomia de segurança pública e veto a restrições de pesticidas agrícolas.',
    atendida: false
  },
  {
    uf: 'MT',
    estado: 'Mato Grosso',
    regiao: 'centro_oeste',
    nome: 'Mauro Mendes',
    partido: 'União Brasil',
    aprovacaoLocal: 70,
    afinidadeGoverno: 45,
    demandaAtual: 'Conclusão da Ferrogrão e licença ambiental para pavimentação da BR-163 e BR-242.',
    atendida: false
  },
  {
    uf: 'MS',
    estado: 'Mato Grosso do Sul',
    regiao: 'centro_oeste',
    nome: 'Eduardo Riedel',
    partido: 'PSDB',
    aprovacaoLocal: 67,
    afinidadeGoverno: 65,
    demandaAtual: 'Obras da Rota Bioceânica ligando o estado aos portos do Oceano Pacífico via Paraguai e Chile.',
    atendida: false
  },
  {
    uf: 'DF',
    estado: 'Distrito Federal',
    regiao: 'centro_oeste',
    nome: 'Ibaneis Rocha',
    partido: 'MDB',
    aprovacaoLocal: 50,
    afinidadeGoverno: 50,
    demandaAtual: 'Manutenção integral do Fundo Constitucional do Distrito Federal (FCDF) sem cortes.',
    atendida: false
  },

  // NORTE
  {
    uf: 'PA',
    estado: 'Pará',
    regiao: 'norte',
    nome: 'Helder Barbalho',
    partido: 'MDB',
    aprovacaoLocal: 76,
    afinidadeGoverno: 85,
    demandaAtual: 'Recursos massivos da União para a COP30 em Belém e concessões florestais de crédito de carbono.',
    atendida: false
  },
  {
    uf: 'AM',
    estado: 'Amazonas',
    regiao: 'norte',
    nome: 'Wilson Lima',
    partido: 'União Brasil',
    aprovacaoLocal: 56,
    afinidadeGoverno: 55,
    demandaAtual: 'Preservação das vantagens tributárias da Zona Franca de Manaus e pavimentação da BR-319.',
    atendida: false
  },
  {
    uf: 'RO',
    estado: 'Rondônia',
    regiao: 'norte',
    nome: 'Coronel Marcos Rocha',
    partido: 'União Brasil',
    aprovacaoLocal: 58,
    afinidadeGoverno: 35,
    demandaAtual: 'Construção da ponte internacional de Guajará-Mirim com a Bolívia e regularização fundiária.',
    atendida: false
  },
  {
    uf: 'TO',
    estado: 'Tocantins',
    regiao: 'norte',
    nome: 'Wanderlei Barbosa',
    partido: 'Republicanos',
    aprovacaoLocal: 64,
    afinidadeGoverno: 65,
    demandaAtual: 'Pontes sobre o Rio Araguaia e polos agroindustriais no MATOPIBA.',
    atendida: false
  },
  {
    uf: 'AC',
    estado: 'Acre',
    regiao: 'norte',
    nome: 'Gladson Cameli',
    partido: 'PP',
    aprovacaoLocal: 54,
    afinidadeGoverno: 45,
    demandaAtual: 'Socorro financeiro a desabrigados de enchentes do Rio Acre e integração com o Peru.',
    atendida: false
  },
  {
    uf: 'AP',
    estado: 'Amapá',
    regiao: 'norte',
    nome: 'Clécio Luís',
    partido: 'Solidariedade',
    aprovacaoLocal: 65,
    afinidadeGoverno: 80,
    demandaAtual: 'Liberação do Ibama para pesquisa e perfuração de petróleo na Margem Equatorial.',
    atendida: false
  },
  {
    uf: 'RR',
    estado: 'Roraima',
    regiao: 'norte',
    nome: 'Antonio Denarium',
    partido: 'PP',
    aprovacaoLocal: 61,
    afinidadeGoverno: 30,
    demandaAtual: 'Linha de transmissão Manaus-Boa Vista (Linhão de Tucuruí) e acolhimento federal de imigrantes.',
    atendida: false
  }
];
