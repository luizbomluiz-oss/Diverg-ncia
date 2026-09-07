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
    afinidadeGoverno: 45
  },
  {
    uf: 'RJ',
    estado: 'Rio de Janeiro',
    regiao: 'sudeste',
    nome: 'Cláudio Castrista',
    partido: 'PL',
    aprovacaoLocal: 42,
    afinidadeGoverno: 35
  },
  {
    uf: 'MG',
    estado: 'Minas Gerais',
    regiao: 'sudeste',
    nome: 'Romeu Zemazinho',
    partido: 'NOVO',
    aprovacaoLocal: 64,
    afinidadeGoverno: 30
  },
  {
    uf: 'ES',
    estado: 'Espírito Santo',
    regiao: 'sudeste',
    nome: 'Renato Casagrandão',
    partido: 'PSB',
    aprovacaoLocal: 72,
    afinidadeGoverno: 80
  },

  // SUL
  {
    uf: 'RS',
    estado: 'Rio Grande do Sul',
    regiao: 'sul',
    nome: 'Eduardo Leitinho',
    partido: 'PSDB',
    aprovacaoLocal: 58,
    afinidadeGoverno: 60
  },
  {
    uf: 'PR',
    estado: 'Paraná',
    regiao: 'sul',
    nome: 'Ratinho Juniores',
    partido: 'PSD',
    aprovacaoLocal: 74,
    afinidadeGoverno: 50
  },
  {
    uf: 'SC',
    estado: 'Santa Catarina',
    regiao: 'sul',
    nome: 'Jorginho Mello',
    partido: 'PL',
    aprovacaoLocal: 66,
    afinidadeGoverno: 25
  },

  // NORDESTE
  {
    uf: 'BA',
    estado: 'Bahia',
    regiao: 'nordeste',
    nome: 'Jerônimo Rodrigues',
    partido: 'PT',
    aprovacaoLocal: 59,
    afinidadeGoverno: 95
  },
  {
    uf: 'PE',
    estado: 'Pernambuco',
    regiao: 'nordeste',
    nome: 'Raquel Lira',
    partido: 'PSDB',
    aprovacaoLocal: 52,
    afinidadeGoverno: 70
  },
  {
    uf: 'CE',
    estado: 'Ceará',
    regiao: 'nordeste',
    nome: 'Elmano de Freitas',
    partido: 'PT',
    aprovacaoLocal: 61,
    afinidadeGoverno: 92
  },
  {
    uf: 'MA',
    estado: 'Maranhão',
    regiao: 'nordeste',
    nome: 'Carlos Brandão',
    partido: 'PSB',
    aprovacaoLocal: 63,
    afinidadeGoverno: 88
  },
  {
    uf: 'PB',
    estado: 'Paraíba',
    regiao: 'nordeste',
    nome: 'João Azevêdo',
    partido: 'PSB',
    aprovacaoLocal: 68,
    afinidadeGoverno: 90
  },
  {
    uf: 'RN',
    estado: 'Rio Grande do Norte',
    regiao: 'nordeste',
    nome: 'Fátima Bezerra',
    partido: 'PT',
    aprovacaoLocal: 49,
    afinidadeGoverno: 96
  },
  {
    uf: 'AL',
    estado: 'Alagoas',
    regiao: 'nordeste',
    nome: 'Paulo Dantas',
    partido: 'MDB',
    aprovacaoLocal: 60,
    afinidadeGoverno: 85
  },
  {
    uf: 'PI',
    estado: 'Piauí',
    regiao: 'nordeste',
    nome: 'Rafael Fonteles',
    partido: 'PT',
    aprovacaoLocal: 72,
    afinidadeGoverno: 95
  },
  {
    uf: 'SE',
    estado: 'Sergipe',
    regiao: 'nordeste',
    nome: 'Fábio Mitidieri',
    partido: 'PSD',
    aprovacaoLocal: 62,
    afinidadeGoverno: 75
  },

  // CENTRO-OESTE
  {
    uf: 'GO',
    estado: 'Goiás',
    regiao: 'centro_oeste',
    nome: 'Ronaldo Caiadão',
    partido: 'União Brasil',
    aprovacaoLocal: 82,
    afinidadeGoverno: 40
  },
  {
    uf: 'MT',
    estado: 'Mato Grosso',
    regiao: 'centro_oeste',
    nome: 'Mauro Mendes',
    partido: 'União Brasil',
    aprovacaoLocal: 70,
    afinidadeGoverno: 45
  },
  {
    uf: 'MS',
    estado: 'Mato Grosso do Sul',
    regiao: 'centro_oeste',
    nome: 'Eduardo Riedel',
    partido: 'PSDB',
    aprovacaoLocal: 67,
    afinidadeGoverno: 65
  },
  {
    uf: 'DF',
    estado: 'Distrito Federal',
    regiao: 'centro_oeste',
    nome: 'Ibaneis Rocha',
    partido: 'MDB',
    aprovacaoLocal: 50,
    afinidadeGoverno: 50
  },

  // NORTE
  {
    uf: 'PA',
    estado: 'Pará',
    regiao: 'norte',
    nome: 'Helder Barbalho',
    partido: 'MDB',
    aprovacaoLocal: 76,
    afinidadeGoverno: 85
  },
  {
    uf: 'AM',
    estado: 'Amazonas',
    regiao: 'norte',
    nome: 'Wilson Lima',
    partido: 'União Brasil',
    aprovacaoLocal: 56,
    afinidadeGoverno: 55
  },
  {
    uf: 'RO',
    estado: 'Rondônia',
    regiao: 'norte',
    nome: 'Coronel Marcos Rocha',
    partido: 'União Brasil',
    aprovacaoLocal: 58,
    afinidadeGoverno: 35
  },
  {
    uf: 'TO',
    estado: 'Tocantins',
    regiao: 'norte',
    nome: 'Wanderlei Barbosa',
    partido: 'Republicanos',
    aprovacaoLocal: 64,
    afinidadeGoverno: 65
  },
  {
    uf: 'AC',
    estado: 'Acre',
    regiao: 'norte',
    nome: 'Gladson Cameli',
    partido: 'PP',
    aprovacaoLocal: 54,
    afinidadeGoverno: 45
  },
  {
    uf: 'AP',
    estado: 'Amapá',
    regiao: 'norte',
    nome: 'Clécio Luís',
    partido: 'Solidariedade',
    aprovacaoLocal: 65,
    afinidadeGoverno: 80
  },
  {
    uf: 'RR',
    estado: 'Roraima',
    regiao: 'norte',
    nome: 'Antonio Denarium',
    partido: 'PP',
    aprovacaoLocal: 61,
    afinidadeGoverno: 30
  }
];
