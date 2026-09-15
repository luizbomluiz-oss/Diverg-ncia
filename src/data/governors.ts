import { Governor } from '../types';

export const BRAZIL_GOVERNORS: Governor[] = [
  // SUDESTE
  {
    id: 'gov-sp',
    uf: 'SP',
    estado: 'São Paulo',
    regiao: 'sudeste',
    nome: 'Tarcísio da Freitas',
    partido: 'Republicanos',
    aprovacaoLocal: 68,
    afinidadeGoverno: 25,
    traits: ['engenheiro_militar', 'infraestruturista', 'technocrat', 'conservative', 'meritocratic']
  },
  {
    id: 'gov-rj',
    uf: 'RJ',
    estado: 'Rio de Janeiro',
    regiao: 'sudeste',
    nome: 'Cláudio Castrista',
    partido: 'PL',
    aprovacaoLocal: 42,
    afinidadeGoverno: 20,
    traits: ['lawyer', 'conservative', 'security_focus', 'anti_establishment']
  },
  {
    id: 'gov-mg',
    uf: 'MG',
    estado: 'Minas Gerais',
    regiao: 'sudeste',
    nome: 'Romeu Zemazinho',
    partido: 'NOVO',
    aprovacaoLocal: 64,
    afinidadeGoverno: 15,
    traits: ['businessman', 'austerity_focused', 'meritocratic', 'liberal', 'anarcho_capitalist', 'fiscal_hawk']
  },
  {
    id: 'gov-es',
    uf: 'ES',
    estado: 'Espírito Santo',
    regiao: 'sudeste',
    nome: 'Renato Casagrandão',
    partido: 'PSB',
    aprovacaoLocal: 72,
    afinidadeGoverno: 80,
    traits: ['technocrat', 'conciliator', 'pragmatic']
  },

  // SUL
  {
    id: 'gov-rs',
    uf: 'RS',
    estado: 'Rio Grande do Sul',
    regiao: 'sul',
    nome: 'Eduardo Leitinho',
    partido: 'PSDB',
    aprovacaoLocal: 58,
    afinidadeGoverno: 45,
    traits: ['lawyer', 'technocrat', 'conciliator', 'meritocratic', 'liberal']
  },
  {
    id: 'gov-pr',
    uf: 'PR',
    estado: 'Paraná',
    regiao: 'sul',
    nome: 'Ratinho Juniores',
    partido: 'PSD',
    aprovacaoLocal: 74,
    afinidadeGoverno: 40,
    traits: ['businessman', 'dynasty', 'popular', 'conservative', 'ruralist']
  },
  {
    id: 'gov-sc',
    uf: 'SC',
    estado: 'Santa Catarina',
    regiao: 'sul',
    nome: 'Jorginho Mello',
    partido: 'PL',
    aprovacaoLocal: 66,
    afinidadeGoverno: 10,
    traits: ['lawyer', 'conservative', 'anti_establishment', 'meritocratic', 'ruralist']
  },

  // NORDESTE
  {
    id: 'gov-ba',
    uf: 'BA',
    estado: 'Bahia',
    regiao: 'nordeste',
    nome: 'Jerônimo Rodrigues',
    partido: 'PT',
    aprovacaoLocal: 59,
    afinidadeGoverno: 95,
    traits: ['professor', 'ruralist', 'pragmatic']
  },
  {
    id: 'gov-pe',
    uf: 'PE',
    estado: 'Pernambuco',
    regiao: 'nordeste',
    nome: 'Raquel Lira',
    partido: 'PSDB',
    aprovacaoLocal: 52,
    afinidadeGoverno: 60,
    traits: ['magistrate', 'lawyer', 'technocrat', 'institutionalist']
  },
  {
    id: 'gov-ce',
    uf: 'CE',
    estado: 'Ceará',
    regiao: 'nordeste',
    nome: 'Elmano de Freitas',
    partido: 'PT',
    aprovacaoLocal: 61,
    afinidadeGoverno: 92,
    traits: ['lawyer', 'sindicalista', 'progressive']
  },
  {
    id: 'gov-ma',
    uf: 'MA',
    estado: 'Maranhão',
    regiao: 'nordeste',
    nome: 'Carlos Brandão',
    partido: 'PSB',
    aprovacaoLocal: 63,
    afinidadeGoverno: 88,
    traits: ['technocrat', 'conciliator', 'coronel']
  },
  {
    id: 'gov-pb',
    uf: 'PB',
    estado: 'Paraíba',
    regiao: 'nordeste',
    nome: 'João Azevêdo',
    partido: 'PSB',
    aprovacaoLocal: 68,
    afinidadeGoverno: 90,
    traits: ['technocrat', 'infraestruturista']
  },
  {
    id: 'gov-rn',
    uf: 'RN',
    estado: 'Rio Grande do Norte',
    regiao: 'nordeste',
    nome: 'Fátima Bezerra',
    partido: 'PT',
    aprovacaoLocal: 49,
    afinidadeGoverno: 96,
    traits: ['professor', 'sindicalista', 'progressive']
  },
  {
    id: 'gov-al',
    uf: 'AL',
    estado: 'Alagoas',
    regiao: 'nordeste',
    nome: 'Paulo Dantas',
    partido: 'MDB',
    aprovacaoLocal: 60,
    afinidadeGoverno: 85,
    traits: ['ruralist', 'dynasty', 'pragmatic']
  },
  {
    id: 'gov-pi',
    uf: 'PI',
    estado: 'Piauí',
    regiao: 'nordeste',
    nome: 'Rafael Fonteles',
    partido: 'PT',
    aprovacaoLocal: 72,
    afinidadeGoverno: 95,
    traits: ['professor', 'technocrat', 'austerity_focused']
  },
  {
    id: 'gov-se',
    uf: 'SE',
    estado: 'Sergipe',
    regiao: 'nordeste',
    nome: 'Fábio Mitidieri',
    partido: 'PSD',
    aprovacaoLocal: 62,
    afinidadeGoverno: 75,
    traits: ['businessman', 'dynasty', 'pragmatic']
  },

  // CENTRO-OESTE
  {
    id: 'gov-go',
    uf: 'GO',
    estado: 'Goiás',
    regiao: 'centro_oeste',
    nome: 'Ronaldo Caiadão',
    partido: 'União Brasil',
    aprovacaoLocal: 82,
    afinidadeGoverno: 15,
    traits: ['doctor', 'ruralist', 'conservative', 'coronel', 'anti_establishment']
  },
  {
    id: 'gov-mt',
    uf: 'MT',
    estado: 'Mato Grosso',
    regiao: 'centro_oeste',
    nome: 'Mauro Mendes',
    partido: 'União Brasil',
    aprovacaoLocal: 70,
    afinidadeGoverno: 25,
    traits: ['businessman', 'infraestruturista', 'technocrat', 'meritocratic', 'fiscal_hawk', 'ruralist', 'liberal']
  },
  {
    id: 'gov-ms',
    uf: 'MS',
    estado: 'Mato Grosso do Sul',
    regiao: 'centro_oeste',
    nome: 'Eduardo Riedel',
    partido: 'PSDB',
    aprovacaoLocal: 67,
    afinidadeGoverno: 50,
    traits: ['ruralist', 'technocrat', 'businessman', 'meritocratic', 'conservative']
  },
  {
    id: 'gov-df',
    uf: 'DF',
    estado: 'Distrito Federal',
    regiao: 'centro_oeste',
    nome: 'Ibaneis Rocha',
    partido: 'MDB',
    aprovacaoLocal: 50,
    afinidadeGoverno: 45,
    traits: ['lawyer', 'businessman', 'pragmatic']
  },

  // NORTE
  {
    id: 'gov-pa',
    uf: 'PA',
    estado: 'Pará',
    regiao: 'norte',
    nome: 'Helder Barbalho',
    partido: 'MDB',
    aprovacaoLocal: 76,
    afinidadeGoverno: 85,
    traits: ['dynasty', 'popular', 'pragmatic']
  },
  {
    id: 'gov-am',
    uf: 'AM',
    estado: 'Amazonas',
    regiao: 'norte',
    nome: 'Wilson Lima',
    partido: 'União Brasil',
    aprovacaoLocal: 56,
    afinidadeGoverno: 45,
    traits: ['popular', 'charismatic', 'pragmatic', 'conservative']
  },
  {
    id: 'gov-ro',
    uf: 'RO',
    estado: 'Rondônia',
    regiao: 'norte',
    nome: 'Coronel Marcos Rocha',
    partido: 'União Brasil',
    aprovacaoLocal: 58,
    afinidadeGoverno: 15,
    traits: ['military', 'conservative', 'security_focus', 'anti_establishment']
  },
  {
    id: 'gov-to',
    uf: 'TO',
    estado: 'Tocantins',
    regiao: 'norte',
    nome: 'Wanderlei Barbosa',
    partido: 'Republicanos',
    aprovacaoLocal: 64,
    afinidadeGoverno: 65,
    traits: ['coronel', 'pragmatic', 'popular']
  },
  {
    id: 'gov-ac',
    uf: 'AC',
    estado: 'Acre',
    regiao: 'norte',
    nome: 'Gladson Cameli',
    partido: 'PP',
    aprovacaoLocal: 54,
    afinidadeGoverno: 35,
    traits: ['dynasty', 'infraestruturista', 'businessman', 'conservative']
  },
  {
    id: 'gov-ap',
    uf: 'AP',
    estado: 'Amapá',
    regiao: 'norte',
    nome: 'Clécio Luís',
    partido: 'Solidariedade',
    aprovacaoLocal: 65,
    afinidadeGoverno: 80,
    traits: ['professor', 'progressive', 'pragmatic']
  },
  {
    id: 'gov-rr',
    uf: 'RR',
    estado: 'Roraima',
    regiao: 'norte',
    nome: 'Antonio Denarium',
    partido: 'PP',
    aprovacaoLocal: 61,
    afinidadeGoverno: 15,
    traits: ['ruralist', 'businessman', 'conservative', 'meritocratic', 'anti_establishment']
  }
];
