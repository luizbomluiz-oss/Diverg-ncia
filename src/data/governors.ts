import { Governor } from '../types';
import { TITLE_IDS } from '../types/office';
import { EXPLICIT_PORTRAITS } from '../utils/governorApi';
import customEntitiesJson from './customEntities.json';
import customBaseParametersJson from './customBaseParameters.json';

const RAW_BRAZIL_GOVERNORS: Governor[] = [
  // SUDESTE
  {
    id: 'gov-sp',
    characterId: 6001,
    titleId: TITLE_IDS.TITLE_GOVERNOR,
    uf: 'SP',
    estado: 'São Paulo',
    regiao: 'sudeste',
    nome: 'Tarcísio de Freitas',
    partido: 'Republicanos',
    aprovacaoLocal: 68,
    afinidadeGoverno: 25,
    relacaoPresidente: 25,
    traits: ['engenheiro_militar', 'infraestruturista', 'technocrat', 'conservative', 'meritocratic']
  },
  {
    id: 'gov-rj',
    characterId: 6002,
    titleId: TITLE_IDS.TITLE_GOVERNOR,
    uf: 'RJ',
    estado: 'Rio de Janeiro',
    regiao: 'sudeste',
    nome: 'Cláudio Castro',
    partido: 'PL',
    aprovacaoLocal: 42,
    afinidadeGoverno: 20,
    relacaoPresidente: 20,
    traits: ['lawyer', 'conservative', 'security_focus', 'anti_establishment']
  },
  {
    id: 'gov-mg',
    characterId: 6003,
    titleId: TITLE_IDS.TITLE_GOVERNOR,
    uf: 'MG',
    estado: 'Minas Gerais',
    regiao: 'sudeste',
    nome: 'Romeu Zema',
    partido: 'NOVO',
    aprovacaoLocal: 64,
    afinidadeGoverno: 15,
    relacaoPresidente: 15,
    traits: ['businessman', 'austerity_focused', 'meritocratic', 'liberal', 'anarcho_capitalist', 'fiscal_hawk']
  },
  {
    id: 'gov-es',
    characterId: 6004,
    titleId: TITLE_IDS.TITLE_GOVERNOR,
    uf: 'ES',
    estado: 'Espírito Santo',
    regiao: 'sudeste',
    nome: 'Renato Casagrande',
    partido: 'PSB',
    aprovacaoLocal: 72,
    afinidadeGoverno: 80,
    relacaoPresidente: 80,
    traits: ['technocrat', 'conciliator', 'pragmatic']
  },

  // SUL
  {
    id: 'gov-rs',
    characterId: 6005,
    titleId: TITLE_IDS.TITLE_GOVERNOR,
    uf: 'RS',
    estado: 'Rio Grande do Sul',
    regiao: 'sul',
    nome: 'Eduardo Leite',
    partido: 'PSDB',
    aprovacaoLocal: 58,
    afinidadeGoverno: 45,
    relacaoPresidente: 45,
    traits: ['lawyer', 'technocrat', 'conciliator', 'meritocratic', 'liberal']
  },
  {
    id: 'gov-pr',
    characterId: 6006,
    titleId: TITLE_IDS.TITLE_GOVERNOR,
    uf: 'PR',
    estado: 'Paraná',
    regiao: 'sul',
    nome: 'Ratinho Junior',
    partido: 'PSD',
    aprovacaoLocal: 74,
    afinidadeGoverno: 40,
    relacaoPresidente: 40,
    traits: ['businessman', 'dynasty', 'popular', 'conservative', 'ruralist']
  },
  {
    id: 'gov-sc',
    characterId: 6007,
    titleId: TITLE_IDS.TITLE_GOVERNOR,
    uf: 'SC',
    estado: 'Santa Catarina',
    regiao: 'sul',
    nome: 'Jorginho Mello',
    partido: 'PL',
    aprovacaoLocal: 66,
    afinidadeGoverno: 10,
    relacaoPresidente: 10,
    traits: ['lawyer', 'conservative', 'anti_establishment', 'meritocratic', 'ruralist']
  },

  // NORDESTE
  {
    id: 'gov-ba',
    characterId: 6008,
    titleId: TITLE_IDS.TITLE_GOVERNOR,
    uf: 'BA',
    estado: 'Bahia',
    regiao: 'nordeste',
    nome: 'Jerônimo Rodrigues',
    partido: 'PT',
    aprovacaoLocal: 59,
    afinidadeGoverno: 95,
    relacaoPresidente: 95,
    traits: ['professor', 'ruralist', 'pragmatic']
  },
  {
    id: 'gov-pe',
    characterId: 6009,
    titleId: TITLE_IDS.TITLE_GOVERNOR,
    uf: 'PE',
    estado: 'Pernambuco',
    regiao: 'nordeste',
    nome: 'Raquel Lyra',
    partido: 'PSDB',
    aprovacaoLocal: 52,
    afinidadeGoverno: 60,
    relacaoPresidente: 60,
    traits: ['magistrate', 'lawyer', 'technocrat', 'institutionalist']
  },
  {
    id: 'gov-ce',
    characterId: 6010,
    titleId: TITLE_IDS.TITLE_GOVERNOR,
    uf: 'CE',
    estado: 'Ceará',
    regiao: 'nordeste',
    nome: 'Elmano de Freitas',
    partido: 'PT',
    aprovacaoLocal: 61,
    afinidadeGoverno: 92,
    relacaoPresidente: 92,
    traits: ['lawyer', 'sindicalista', 'progressive']
  },
  {
    id: 'gov-ma',
    characterId: 6011,
    titleId: TITLE_IDS.TITLE_GOVERNOR,
    uf: 'MA',
    estado: 'Maranhão',
    regiao: 'nordeste',
    nome: 'Carlos Brandão',
    partido: 'PSB',
    aprovacaoLocal: 63,
    afinidadeGoverno: 88,
    relacaoPresidente: 88,
    traits: ['technocrat', 'conciliator', 'coronel']
  },
  {
    id: 'gov-pb',
    characterId: 6012,
    titleId: TITLE_IDS.TITLE_GOVERNOR,
    uf: 'PB',
    estado: 'Paraíba',
    regiao: 'nordeste',
    nome: 'João Azevêdo',
    partido: 'PSB',
    aprovacaoLocal: 68,
    afinidadeGoverno: 90,
    relacaoPresidente: 90,
    traits: ['technocrat', 'infraestruturista']
  },
  {
    id: 'gov-rn',
    characterId: 6013,
    titleId: TITLE_IDS.TITLE_GOVERNOR,
    uf: 'RN',
    estado: 'Rio Grande do Norte',
    regiao: 'nordeste',
    nome: 'Fátima Bezerra',
    partido: 'PT',
    aprovacaoLocal: 49,
    afinidadeGoverno: 96,
    relacaoPresidente: 96,
    traits: ['professor', 'sindicalista', 'progressive']
  },
  {
    id: 'gov-al',
    characterId: 6014,
    titleId: TITLE_IDS.TITLE_GOVERNOR,
    uf: 'AL',
    estado: 'Alagoas',
    regiao: 'nordeste',
    nome: 'Paulo Dantas',
    partido: 'MDB',
    aprovacaoLocal: 60,
    afinidadeGoverno: 85,
    relacaoPresidente: 85,
    traits: ['ruralist', 'dynasty', 'pragmatic']
  },
  {
    id: 'gov-pi',
    characterId: 6015,
    titleId: TITLE_IDS.TITLE_GOVERNOR,
    uf: 'PI',
    estado: 'Piauí',
    regiao: 'nordeste',
    nome: 'Rafael Fonteles',
    partido: 'PT',
    aprovacaoLocal: 72,
    afinidadeGoverno: 95,
    relacaoPresidente: 95,
    traits: ['professor', 'technocrat', 'austerity_focused']
  },
  {
    id: 'gov-se',
    characterId: 6016,
    titleId: TITLE_IDS.TITLE_GOVERNOR,
    uf: 'SE',
    estado: 'Sergipe',
    regiao: 'nordeste',
    nome: 'Fábio Mitidieri',
    partido: 'PSD',
    aprovacaoLocal: 62,
    afinidadeGoverno: 75,
    relacaoPresidente: 75,
    traits: ['businessman', 'dynasty', 'pragmatic']
  },

  // CENTRO-OESTE
  {
    id: 'gov-go',
    characterId: 6017,
    titleId: TITLE_IDS.TITLE_GOVERNOR,
    uf: 'GO',
    estado: 'Goiás',
    regiao: 'centro_oeste',
    nome: 'Ronaldo Caiado',
    partido: 'União Brasil',
    aprovacaoLocal: 82,
    afinidadeGoverno: 15,
    relacaoPresidente: 15,
    traits: ['doctor', 'ruralist', 'conservative', 'coronel', 'anti_establishment']
  },
  {
    id: 'gov-mt',
    characterId: 6018,
    titleId: TITLE_IDS.TITLE_GOVERNOR,
    uf: 'MT',
    estado: 'Mato Grosso',
    regiao: 'centro_oeste',
    nome: 'Mauro Mendes',
    partido: 'União Brasil',
    aprovacaoLocal: 70,
    afinidadeGoverno: 25,
    relacaoPresidente: 25,
    traits: ['businessman', 'infraestruturista', 'technocrat', 'meritocratic', 'fiscal_hawk', 'ruralist', 'liberal']
  },
  {
    id: 'gov-ms',
    characterId: 6019,
    titleId: TITLE_IDS.TITLE_GOVERNOR,
    uf: 'MS',
    estado: 'Mato Grosso do Sul',
    regiao: 'centro_oeste',
    nome: 'Eduardo Riedel',
    partido: 'PSDB',
    aprovacaoLocal: 67,
    afinidadeGoverno: 50,
    relacaoPresidente: 50,
    traits: ['ruralist', 'technocrat', 'businessman', 'meritocratic', 'conservative']
  },
  {
    id: 'gov-df',
    characterId: 6020,
    titleId: TITLE_IDS.TITLE_GOVERNOR,
    uf: 'DF',
    estado: 'Distrito Federal',
    regiao: 'centro_oeste',
    nome: 'Ibaneis Rocha',
    partido: 'MDB',
    aprovacaoLocal: 50,
    afinidadeGoverno: 45,
    relacaoPresidente: 45,
    traits: ['lawyer', 'businessman', 'pragmatic']
  },

  // NORTE
  {
    id: 'gov-pa',
    characterId: 6021,
    titleId: TITLE_IDS.TITLE_GOVERNOR,
    uf: 'PA',
    estado: 'Pará',
    regiao: 'norte',
    nome: 'Helder Barbalho',
    partido: 'MDB',
    aprovacaoLocal: 76,
    afinidadeGoverno: 85,
    relacaoPresidente: 85,
    traits: ['dynasty', 'popular', 'pragmatic']
  },
  {
    id: 'gov-am',
    characterId: 6022,
    titleId: TITLE_IDS.TITLE_GOVERNOR,
    uf: 'AM',
    estado: 'Amazonas',
    regiao: 'norte',
    nome: 'Wilson Lima',
    partido: 'União Brasil',
    aprovacaoLocal: 56,
    afinidadeGoverno: 45,
    relacaoPresidente: 45,
    traits: ['popular', 'charismatic', 'pragmatic', 'conservative']
  },
  {
    id: 'gov-ro',
    characterId: 6023,
    titleId: TITLE_IDS.TITLE_GOVERNOR,
    uf: 'RO',
    estado: 'Rondônia',
    regiao: 'norte',
    nome: 'Coronel Marcos Rocha',
    partido: 'União Brasil',
    aprovacaoLocal: 58,
    afinidadeGoverno: 15,
    relacaoPresidente: 15,
    traits: ['military', 'conservative', 'security_focus', 'anti_establishment']
  },
  {
    id: 'gov-to',
    characterId: 6024,
    titleId: TITLE_IDS.TITLE_GOVERNOR,
    uf: 'TO',
    estado: 'Tocantins',
    regiao: 'norte',
    nome: 'Wanderlei Barbosa',
    partido: 'Republicanos',
    aprovacaoLocal: 64,
    afinidadeGoverno: 65,
    relacaoPresidente: 65,
    traits: ['coronel', 'pragmatic', 'popular']
  },
  {
    id: 'gov-ac',
    characterId: 6025,
    titleId: TITLE_IDS.TITLE_GOVERNOR,
    uf: 'AC',
    estado: 'Acre',
    regiao: 'norte',
    nome: 'Gladson Cameli',
    partido: 'PP',
    aprovacaoLocal: 54,
    afinidadeGoverno: 35,
    relacaoPresidente: 35,
    traits: ['dynasty', 'infraestruturista', 'businessman', 'conservative']
  },
  {
    id: 'gov-ap',
    characterId: 6026,
    titleId: TITLE_IDS.TITLE_GOVERNOR,
    uf: 'AP',
    estado: 'Amapá',
    regiao: 'norte',
    nome: 'Clécio Luís',
    partido: 'Solidariedade',
    aprovacaoLocal: 65,
    afinidadeGoverno: 80,
    relacaoPresidente: 80,
    traits: ['professor', 'progressive', 'pragmatic']
  },
  {
    id: 'gov-rr',
    characterId: 6027,
    titleId: TITLE_IDS.TITLE_GOVERNOR,
    uf: 'RR',
    estado: 'Roraima',
    regiao: 'norte',
    nome: 'Antonio Denarium',
    partido: 'PP',
    aprovacaoLocal: 61,
    afinidadeGoverno: 15,
    relacaoPresidente: 15,
    traits: ['ruralist', 'businessman', 'conservative', 'meritocratic', 'anti_establishment']
  }
];

export const getBrazilGovernors = (): (Governor & { titleId: number; cargo: string; foto: string })[] => {
  let list = RAW_BRAZIL_GOVERNORS.map(g => ({
    ...g,
    titleId: g.titleId || TITLE_IDS.TITLE_GOVERNOR,
    cargo: `Governador de ${g.estado}`,
    foto: EXPLICIT_PORTRAITS[g.uf] || EXPLICIT_PORTRAITS[g.id] || `/photos/governador_generic.jpg`
  }));

  const baseParams = customBaseParametersJson as any;
  if (baseParams && typeof baseParams === 'object') {
    if (Array.isArray(baseParams.governadores) && baseParams.governadores.length > 0) {
      list = baseParams.governadores.map((g: any) => ({
        ...g,
        titleId: g.titleId || TITLE_IDS.TITLE_GOVERNOR,
        cargo: g.cargo || `Governador de ${g.estado || g.uf}`,
        foto: g.foto || `/photos/governador_generic.jpg`
      }));
    }
  }

  if (Array.isArray(customEntitiesJson) && customEntitiesJson.length > 0) {
    const map = new Map<string, Governor & { titleId: number; cargo: string; foto: string }>();
    list.forEach(g => map.set(g.uf || g.id, g));
    customEntitiesJson.forEach((e: any) => {
      const isGov = e && (
        e.category === 'governador' || 
        e.category === 'governadores' || 
        (e.cargo && typeof e.cargo === 'string' && e.cargo.toLowerCase().includes('governador'))
      );
      if (isGov) {
        const key = e.uf || e.estado || e.id;
        const govObj = {
          id: String(e.id || `gov-${key}`),
          characterId: e.characterId || 6000,
          titleId: TITLE_IDS.TITLE_GOVERNOR,
          uf: e.uf || e.estado || 'SP',
          estado: e.estado || e.uf || 'São Paulo',
          regiao: e.regiao || 'sudeste',
          nome: e.nome,
          partido: e.partido || e.partidoId || 'Sem Partido',
          aprovacaoLocal: e.aprovacaoLocal ?? 60,
          afinidadeGoverno: e.lealdade ?? 50,
          relacaoPresidente: e.lealdade ?? 50,
          traits: Array.isArray(e.traits) ? e.traits : [],
          cargo: e.cargo || `Governador de ${e.estado || e.uf}`,
          foto: e.foto || `/photos/governador_generic.jpg`
        };
        map.set(key, govObj);
      }
    });
    list = Array.from(map.values());
  }

  return list;
};

export const BRAZIL_GOVERNORS = getBrazilGovernors();
