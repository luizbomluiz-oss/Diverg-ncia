import { PRESET_CHARACTER_IDS, PoliticianProfile } from '../types/politician';
import { GameState } from '../types';
import {
  getBiographicTraitsForPolitician,
  lockAndEnsurePoliticianTraits
} from './biographicTraits';

/**
 * Dicionário de Traits Handcrafted de Políticos Conhecidos e Presets Reais
 */
export const PRESET_POLITICIANS_MAP: Record<number, PoliticianProfile> = {
  [PRESET_CHARACTER_IDS.LULA]: {
    characterId: PRESET_CHARACTER_IDS.LULA,
    nome: 'Luiz Inácio Lula da Silva',
    sobrenome: 'Lula da Silva',
    apelido: 'Lula',
    partidoPadrao: 'PT',
    cargoHistorico: 'Presidente da República',
    foto: 'https://upload.wikimedia.org/wikipedia/commons/f/f9/Foto_oficial_de_Luiz_In%C3%A1cio_Lula_da_Silva_%28ombros%29.jpg',
    traits: ['ex_president', 'sindicalista', 'populist', 'charismatic', 'master_orator']
  },
  [PRESET_CHARACTER_IDS.BOLSONARO]: {
    characterId: PRESET_CHARACTER_IDS.BOLSONARO,
    nome: 'Flávio Bolsonaro',
    sobrenome: 'Bolsonaro',
    apelido: 'Bolsonaro',
    partidoPadrao: 'PL',
    cargoHistorico: 'Senador da República',
    foto: 'https://upload.wikimedia.org/wikipedia/commons/a/ad/Foto_oficial_do_senador_Fl%C3%A1vio_Bolsonaro_%28v._AgSen%29.jpg',
    traits: ['dynasty', 'security_focus', 'conservative', 'ex_deputy']
  },
  [PRESET_CHARACTER_IDS.ZEMA]: {
    characterId: PRESET_CHARACTER_IDS.ZEMA,
    nome: 'Romeu Zema',
    sobrenome: 'Zema',
    apelido: 'Zema',
    partidoPadrao: 'NOVO',
    cargoHistorico: 'Governador de Minas Gerais',
    foto: 'https://upload.wikimedia.org/wikipedia/commons/b/bd/Romeu_Zema%2C_December_2024_%28cropped%29.jpg',
    traits: ['businessman', 'ex_governor', 'austerity_focused', 'technocrat']
  },
  [PRESET_CHARACTER_IDS.MARCAL]: {
    characterId: PRESET_CHARACTER_IDS.MARCAL,
    nome: 'Pablo Marçal',
    sobrenome: 'Marçal',
    apelido: 'Marçal',
    partidoPadrao: 'PRTB',
    cargoHistorico: 'Líder Político & Empresário',
    foto: 'https://upload.wikimedia.org/wikipedia/commons/d/df/Pablo_Mar%C3%A7al.png',
    traits: ['outsider', 'populist', 'master_orator', 'businessman']
  },
  [PRESET_CHARACTER_IDS.CAIADO]: {
    characterId: PRESET_CHARACTER_IDS.CAIADO,
    nome: 'Ronaldo Caiado',
    sobrenome: 'Caiado',
    apelido: 'Caiado',
    partidoPadrao: 'PSD',
    cargoHistorico: 'Governador de Goiás',
    foto: 'https://upload.wikimedia.org/wikipedia/commons/2/27/Ronaldo_Caiado_%28cropped%29.jpg',
    traits: ['coronel', 'ruralist', 'ex_governor', 'conservative']
  },
  [PRESET_CHARACTER_IDS.RENAN_SANTOS]: {
    characterId: PRESET_CHARACTER_IDS.RENAN_SANTOS,
    nome: 'Renan Santos',
    sobrenome: 'Santos',
    apelido: 'Renan',
    partidoPadrao: 'Missão',
    cargoHistorico: 'Estrategista Político',
    foto: 'https://upload.wikimedia.org/wikipedia/commons/d/d3/Renan_Santos.jpg',
    traits: ['outsider', 'radical', 'pragmatic']
  },
  [PRESET_CHARACTER_IDS.CURY]: {
    characterId: PRESET_CHARACTER_IDS.CURY,
    nome: 'Augusto Cury',
    sobrenome: 'Cury',
    apelido: 'Cury',
    partidoPadrao: 'Avante',
    cargoHistorico: 'Psiquiatra & Escritor',
    foto: 'https://upload.wikimedia.org/wikipedia/commons/a/af/Augusto_Cury.jpg',
    traits: ['professor', 'visionary', 'diplomat']
  },
  [PRESET_CHARACTER_IDS.SAMARA_MARTINS]: {
    characterId: PRESET_CHARACTER_IDS.SAMARA_MARTINS,
    nome: 'Samara Martins',
    sobrenome: 'Martins',
    apelido: 'Samara',
    partidoPadrao: 'UP',
    cargoHistorico: 'Militante Sindical',
    foto: 'https://upload.wikimedia.org/wikipedia/commons/d/d9/Samara_Martins_UP.jpg',
    traits: ['outsider', 'radical', 'popular']
  },
  [PRESET_CHARACTER_IDS.JAIR_BOLSONARO]: {
    characterId: PRESET_CHARACTER_IDS.JAIR_BOLSONARO,
    nome: 'Jair Bolsonaro',
    sobrenome: 'Bolsonaro',
    apelido: 'Jair',
    partidoPadrao: 'PL',
    cargoHistorico: 'Ex-Presidente da República',
    foto: 'https://upload.wikimedia.org/wikipedia/commons/7/7b/Jair_Bolsonaro_em_24_de_abril_de_2019_%28recorte%29.jpg',
    traits: ['ex_president', 'conservative', 'security_focus', 'populist', 'outsider']
  },
  [PRESET_CHARACTER_IDS.TEMER]: {
    characterId: PRESET_CHARACTER_IDS.TEMER,
    nome: 'Michel Temer',
    sobrenome: 'Temer',
    apelido: 'Temer',
    partidoPadrao: 'MDB',
    cargoHistorico: 'Ex-Presidente da República',
    traits: ['ex_president', 'lawyer', 'diplomat', 'conciliator']
  },
  [PRESET_CHARACTER_IDS.DILMA]: {
    characterId: PRESET_CHARACTER_IDS.DILMA,
    nome: 'Dilma Rousseff',
    sobrenome: 'Rousseff',
    apelido: 'Dilma',
    partidoPadrao: 'PT',
    cargoHistorico: 'Ex-Presidente da República',
    traits: ['ex_president', 'technocrat', 'inflexible']
  },
  [PRESET_CHARACTER_IDS.FHC]: {
    characterId: PRESET_CHARACTER_IDS.FHC,
    nome: 'Fernando Henrique Cardoso',
    sobrenome: 'Cardoso',
    apelido: 'FHC',
    partidoPadrao: 'PSDB',
    cargoHistorico: 'Ex-Presidente da República',
    traits: ['ex_president', 'professor', 'diplomat', 'technocrat']
  },
  [PRESET_CHARACTER_IDS.CIRO_GOMES]: {
    characterId: PRESET_CHARACTER_IDS.CIRO_GOMES,
    nome: 'Ciro Gomes',
    sobrenome: 'Gomes',
    apelido: 'Ciro',
    partidoPadrao: 'PDT',
    cargoHistorico: 'Ex-Ministro da Fazenda',
    traits: ['lawyer', 'ex_governor', 'master_orator', 'inflexible']
  },
  [PRESET_CHARACTER_IDS.ALCKMIN]: {
    characterId: PRESET_CHARACTER_IDS.ALCKMIN,
    nome: 'Geraldo Alckmin',
    sobrenome: 'Alckmin',
    apelido: 'Alckmin',
    partidoPadrao: 'PSB',
    cargoHistorico: 'Vice-Presidente da República',
    traits: ['doctor', 'ex_governor', 'technocrat', 'conciliator']
  },
  [PRESET_CHARACTER_IDS.PACHECO]: {
    characterId: PRESET_CHARACTER_IDS.PACHECO,
    nome: 'Rodrigo Pacheco',
    sobrenome: 'Pacheco',
    apelido: 'Pacheco',
    partidoPadrao: 'PSD',
    cargoHistorico: 'Presidente do Senado Federal',
    foto: '/photos/rodrigo_pacheco.jpg',
    traits: ['lawyer', 'diplomat', 'conciliator', 'ex_deputy']
  },
  [PRESET_CHARACTER_IDS.LIRA]: {
    characterId: PRESET_CHARACTER_IDS.LIRA,
    nome: 'Arthur Lira',
    sobrenome: 'Lira',
    apelido: 'Lira',
    partidoPadrao: 'PP',
    cargoHistorico: 'Presidente da Câmara dos Deputados',
    foto: '/photos/arthur_lira.jpg',
    traits: ['coronel', 'ex_deputy', 'pragmatic', 'centralizer']
  },
  [PRESET_CHARACTER_IDS.BARROSO]: {
    characterId: PRESET_CHARACTER_IDS.BARROSO,
    nome: 'Luís Roberto Barroso',
    sobrenome: 'Barroso',
    apelido: 'Barroso',
    partidoPadrao: 'STF',
    cargoHistorico: 'Ministro Presidente do STF',
    foto: '/photos/luis_roberto_barroso.jpg',
    traits: ['lawyer', 'professor', 'diplomat']
  },
  [PRESET_CHARACTER_IDS.MORAES]: {
    characterId: PRESET_CHARACTER_IDS.MORAES,
    nome: 'Alexandre de Moraes',
    sobrenome: 'Moraes',
    apelido: 'Moraes',
    partidoPadrao: 'STF',
    cargoHistorico: 'Ministro do STF',
    foto: '/photos/alexandre_de_moraes.jpg',
    traits: ['lawyer', 'professor', 'centralizer', 'inflexible']
  },
  [PRESET_CHARACTER_IDS.GONET]: {
    characterId: PRESET_CHARACTER_IDS.GONET,
    nome: 'Paulo Gonet Branco',
    sobrenome: 'Gonet Branco',
    apelido: 'Paulo Gonet',
    partidoPadrao: 'MPF',
    cargoHistorico: 'Procurador-Geral da República',
    foto: '/photos/paulo_gonet.jpg',
    traits: ['lawyer', 'diplomat', 'technocrat']
  }
};

export const PRESET_CHARACTERS_REGISTRY: Record<number, PoliticianProfile> = PRESET_POLITICIANS_MAP;

/**
 * Mapeamento complementar de nomes de figuras públicas reais não-preset ID
 */
export const KNOWN_NAMES_TRAITS_MAP: Array<{ regex: RegExp; traits: string[] }> = [
  { regex: /tarcisio/i, traits: ['engenheiro_militar', 'infraestruturista', 'technocrat'] },
  { regex: /flavio.*bolsonaro/i, traits: ['lawyer', 'dynasty', 'security_focus', 'conservative'] },
  { regex: /jair.*bolsonaro/i, traits: ['ex_president', 'military', 'conservative', 'security_focus', 'populist'] },
  { regex: /eduardo.*bolsonaro/i, traits: ['lawyer', 'dynasty', 'security_focus', 'conservative'] },
  { regex: /claudi.*castro/i, traits: ['lawyer', 'conservative', 'security_focus', 'pragmatic'] },
  { regex: /ratinho.*junior/i, traits: ['businessman', 'dynasty', 'popular'] },
  { regex: /helder.*barbalho/i, traits: ['dynasty', 'popular', 'pragmatic'] },
  { regex: /jorginho.*mello/i, traits: ['lawyer', 'conservative', 'pragmatic'] },
  { regex: /eduardo.*leite/i, traits: ['lawyer', 'technocrat', 'conciliator'] },
  { regex: /pazuello|general.*eduardo/i, traits: ['military', 'conservative'] },
  { regex: /osmar.*terra/i, traits: ['doctor', 'conservative'] },
  { regex: /dr.*luizinho/i, traits: ['doctor', 'conservative'] },
  { regex: /kim.*kataguiri/i, traits: ['outsider', 'liberal'] },
  { regex: /sergio.*moro/i, traits: ['magistrate', 'lawyer', 'anti_corruption'] }
];

/**
 * Busca as traits biográficas fixas de um político por ID ou Nome
 */
export function getPresetTraitsForPolitician(characterId?: number, name?: string): string[] | null {
  // 1. Verifica na base biográfica oficial estática
  const biographic = getBiographicTraitsForPolitician(characterId, undefined, name);
  if (biographic && biographic.length > 0) {
    return [...biographic];
  }

  // 2. Verifica no mapa de presets
  if (characterId && PRESET_POLITICIANS_MAP[characterId]) {
    return PRESET_POLITICIANS_MAP[characterId].traits || null;
  }

  if (name) {
    const cleanName = name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

    for (const profile of Object.values(PRESET_POLITICIANS_MAP)) {
      const cleanProfileName = profile.nome.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const cleanProfileSobrenome = (profile.sobrenome || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      if (cleanName.includes(cleanProfileName) || (cleanProfileSobrenome && cleanName.includes(cleanProfileSobrenome))) {
        return profile.traits || null;
      }
    }

    for (const rule of KNOWN_NAMES_TRAITS_MAP) {
      if (rule.regex.test(cleanName)) {
        return rule.traits;
      }
    }

    if (/\b(general|coronel|major|sargento|capitao|almirante|tenente|ten\-coronel|subtenente|cabo|soldado)\b/i.test(cleanName)) {
      return ['military'];
    }
  }

  return null;
}

export function getDeterministicProfession(nameOrId: string | number, professions: string[]): string {
  const str = String(nameOrId);
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % professions.length;
  return professions[index];
}

/**
 * Reidrata e trava as traits biográficas de todos os personagens existentes em um GameState,
 * garantindo que figuras históricas mantenham seus traços fiéis e que traços adquiridos durante o mandato
 * sejam preservados sem recálculo estocástico.
 */
export function rehydratePresetTraitsInState(state: GameState): GameState {
  if (!state) return state;

  const hydrateEntity = (entity: any) => {
    if (!entity) return;
    try {
      lockAndEnsurePoliticianTraits(entity);
    } catch (err) {
      console.warn('Erro ao hidratar traços da entidade:', entity?.nome || entity?.id, err);
    }
  };

  if (state.presidente) hydrateEntity(state.presidente);
  if (state.pgr) hydrateEntity(state.pgr);

  if (Array.isArray(state.deputados)) {
    state.deputados.forEach(hydrateEntity);
  }

  if (Array.isArray(state.ministros)) {
    state.ministros.forEach(hydrateEntity);
  }

  if (Array.isArray(state.governadores)) {
    state.governadores.forEach(hydrateEntity);
  }

  if (state.stf && Array.isArray(state.stf.ministros)) {
    state.stf.ministros.forEach(hydrateEntity);
  }

  if (state.stf && Array.isArray(state.stf.ministrosAposentados)) {
    state.stf.ministrosAposentados.forEach(hydrateEntity);
  }

  if (Array.isArray(state.bancoSuplentes)) {
    state.bancoSuplentes.forEach(hydrateEntity);
  }

  if (state.prefeitos) {
    Object.values(state.prefeitos).forEach(hydrateEntity);
  }

  return state;
}
