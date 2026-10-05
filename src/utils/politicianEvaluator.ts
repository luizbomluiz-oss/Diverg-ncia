// src/utils/politicianEvaluator.ts
import { CharacterStats } from '../types/character';
import { GameState } from '../types';
import { PRESET_CHARACTER_IDS } from '../types/politician';
import { PRESET_POLITICIANS_MAP } from '../data/presetPoliticians';
import { getPoliticianSkills, getCharacterActiveTraits, resolveCharacterTitleId } from './traitEvaluator';

/**
 * Base Histórica de Nascimentos de Figuras Públicas Reais do Brasil
 */
export const HISTORICAL_POLITICIAN_BIRTH_MAP: Record<number, { birthYear: number; birthMonth: number; birthDay: number; baseHealthModifier?: number }> = {
  [PRESET_CHARACTER_IDS.LULA]: { birthYear: 1945, birthMonth: 10, birthDay: 27, baseHealthModifier: -4 },
  [PRESET_CHARACTER_IDS.BOLSONARO]: { birthYear: 1981, birthMonth: 4, birthDay: 30, baseHealthModifier: 6 },
  [PRESET_CHARACTER_IDS.JAIR_BOLSONARO]: { birthYear: 1955, birthMonth: 3, birthDay: 21, baseHealthModifier: -6 },
  [PRESET_CHARACTER_IDS.ZEMA]: { birthYear: 1964, birthMonth: 10, birthDay: 28, baseHealthModifier: 5 },
  [PRESET_CHARACTER_IDS.MARCAL]: { birthYear: 1987, birthMonth: 4, birthDay: 18, baseHealthModifier: 12 },
  [PRESET_CHARACTER_IDS.CAIADO]: { birthYear: 1949, birthMonth: 9, birthDay: 25, baseHealthModifier: 0 },
  [PRESET_CHARACTER_IDS.RENAN_SANTOS]: { birthYear: 1984, birthMonth: 10, birthDay: 24, baseHealthModifier: 10 },
  [PRESET_CHARACTER_IDS.CURY]: { birthYear: 1958, birthMonth: 10, birthDay: 2, baseHealthModifier: 4 },
  [PRESET_CHARACTER_IDS.SAMARA_MARTINS]: { birthYear: 1989, birthMonth: 5, birthDay: 12, baseHealthModifier: 14 },
  [PRESET_CHARACTER_IDS.TEMER]: { birthYear: 1940, birthMonth: 9, birthDay: 23, baseHealthModifier: -10 },
  [PRESET_CHARACTER_IDS.DILMA]: { birthYear: 1947, birthMonth: 12, birthDay: 14, baseHealthModifier: -4 },
  [PRESET_CHARACTER_IDS.FHC]: { birthYear: 1931, birthMonth: 6, birthDay: 18, baseHealthModifier: -18 },
  [PRESET_CHARACTER_IDS.CIRO_GOMES]: { birthYear: 1957, birthMonth: 11, birthDay: 6, baseHealthModifier: 2 },
  [PRESET_CHARACTER_IDS.ALCKMIN]: { birthYear: 1952, birthMonth: 11, birthDay: 7, baseHealthModifier: 4 },
  [PRESET_CHARACTER_IDS.PACHECO]: { birthYear: 1976, birthMonth: 11, birthDay: 3, baseHealthModifier: 8 },
  [PRESET_CHARACTER_IDS.LIRA]: { birthYear: 1969, birthMonth: 6, birthDay: 25, baseHealthModifier: 4 },
  [PRESET_CHARACTER_IDS.BARROSO]: { birthYear: 1958, birthMonth: 3, birthDay: 11, baseHealthModifier: 3 },
  [PRESET_CHARACTER_IDS.MORAES]: { birthYear: 1968, birthMonth: 12, birthDay: 13, baseHealthModifier: 6 },
  [PRESET_CHARACTER_IDS.GONET]: { birthYear: 1961, birthMonth: 8, birthDay: 16, baseHealthModifier: 4 }
};

/**
 * Tabela direta de datas de nascimento históricas por nome de Ministros do STF e autoridades públicas
 */
export const KNOWN_JUSTICES_BIRTH: Array<{ keywords: string[]; birthYear: number; birthMonth: number }> = [
  { keywords: ['barroso', 'luis roberto'], birthYear: 1958, birthMonth: 3 },
  { keywords: ['fachin', 'edson'], birthYear: 1955, birthMonth: 1 },
  { keywords: ['gilmar', 'mendes'], birthYear: 1955, birthMonth: 12 },
  { keywords: ['carmen', 'lucia'], birthYear: 1954, birthMonth: 4 },
  { keywords: ['fux', 'luiz fux'], birthYear: 1953, birthMonth: 4 },
  { keywords: ['toffoli', 'dias toffoli'], birthYear: 1967, birthMonth: 11 },
  { keywords: ['moraes', 'alexandre de moraes'], birthYear: 1968, birthMonth: 12 },
  { keywords: ['nunes marques', 'kassio'], birthYear: 1972, birthMonth: 5 },
  { keywords: ['mendonca', 'andre mendonca'], birthYear: 1972, birthMonth: 12 },
  { keywords: ['zanin', 'cristiano zanin'], birthYear: 1975, birthMonth: 11 },
  { keywords: ['dino', 'flavio dino'], birthYear: 1968, birthMonth: 4 },
  { keywords: ['maria thereza', 'assis moura'], birthYear: 1953, birthMonth: 10 },
  { keywords: ['herman benjamin', 'benjamin'], birthYear: 1957, birthMonth: 11 },
  { keywords: ['og fernandes'], birthYear: 1951, birthMonth: 11 },
  { keywords: ['luis felipe salomao', 'salomao'], birthYear: 1963, birthMonth: 3 },
  { keywords: ['mauro campbell', 'campbell'], birthYear: 1954, birthMonth: 10 },
  { keywords: ['benedito goncalves'], birthYear: 1954, birthMonth: 1 },
  { keywords: ['rogerio schietti', 'schietti'], birthYear: 1962, birthMonth: 6 },
  { keywords: ['reynaldo soares'], birthYear: 1963, birthMonth: 11 },
  { keywords: ['sebastiao reis'], birthYear: 1965, birthMonth: 1 },
  { keywords: ['laurita vaz'], birthYear: 1948, birthMonth: 10 },
  { keywords: ['joao otavio de noronha', 'noronha'], birthYear: 1956, birthMonth: 8 },
  { keywords: ['daniela teixeira'], birthYear: 1972, birthMonth: 3 },
  { keywords: ['messod azulay'], birthYear: 1963, birthMonth: 11 },
  { keywords: ['paulo sergio domingues'], birthYear: 1966, birthMonth: 4 },
  { keywords: ['rosa weber'], birthYear: 1948, birthMonth: 10 },
  { keywords: ['ricardo lewandowski', 'lewandowski'], birthYear: 1948, birthMonth: 5 },
  { keywords: ['celso de mello'], birthYear: 1945, birthMonth: 11 },
  { keywords: ['marco aurelio'], birthYear: 1946, birthMonth: 7 },
  { keywords: ['joaquim barbosa'], birthYear: 1954, birthMonth: 10 },
  { keywords: ['ayres britto'], birthYear: 1942, birthMonth: 11 },
  { keywords: ['ellen gracie'], birthYear: 1948, birthMonth: 7 }
];

/**
 * Base de Dados Biográfica Oficial de Figuras Políticas Reais Brasileiras (Deputados, Senadores, Governadores e Lideranças)
 */
export const KNOWN_POLITICIANS_REAL_BIRTH: Array<{ keywords: string[]; birthYear: number; birthMonth: number }> = [
  // Jovens Parlamentares e Lideranças Nacionais
  { keywords: ['nikolas ferreira', 'nikolas'], birthYear: 1996, birthMonth: 5 },
  { keywords: ['kim kataguiri', 'kataguiri'], birthYear: 1996, birthMonth: 1 },
  { keywords: ['tabata amaral', 'tabata'], birthYear: 1993, birthMonth: 11 },
  { keywords: ['amom mandel', 'amom'], birthYear: 2001, birthMonth: 1 },
  { keywords: ['icaro de valmir', 'valmir'], birthYear: 2000, birthMonth: 9 },
  { keywords: ['camila jara'], birthYear: 1995, birthMonth: 2 },
  { keywords: ['erika hilton'], birthYear: 1992, birthMonth: 12 },
  { keywords: ['filipe barros'], birthYear: 1991, birthMonth: 5 },
  { keywords: ['celia xakriaba'], birthYear: 1990, birthMonth: 5 },
  { keywords: ['samia bomfim', 'samia'], birthYear: 1989, birthMonth: 8 },
  { keywords: ['hugo motta'], birthYear: 1989, birthMonth: 9 },
  { keywords: ['paulo bilynskyj', 'delegado bilynskyj'], birthYear: 1987, birthMonth: 10 },
  { keywords: ['pablo marcal', 'marcal'], birthYear: 1987, birthMonth: 4 },
  { keywords: ['caroline de toni', 'carol de toni'], birthYear: 1986, birthMonth: 9 },
  { keywords: ['mauricio marcon'], birthYear: 1986, birthMonth: 9 },
  { keywords: ['julia zanatta'], birthYear: 1985, birthMonth: 3 },
  { keywords: ['marcel van hattem', 'van hattem'], birthYear: 1985, birthMonth: 11 },
  { keywords: ['eduardo bolsonaro'], birthYear: 1984, birthMonth: 7 },
  { keywords: ['andre janones', 'janones'], birthYear: 1984, birthMonth: 5 },
  { keywords: ['fernanda melchionna'], birthYear: 1984, birthMonth: 2 },
  { keywords: ['renan santos'], birthYear: 1984, birthMonth: 10 },
  { keywords: ['guilherme derrite', 'derrite'], birthYear: 1984, birthMonth: 10 },
  { keywords: ['glauber braga'], birthYear: 1982, birthMonth: 6 },
  { keywords: ['guilherme boulos', 'boulos'], birthYear: 1982, birthMonth: 6 },
  { keywords: ['duda salabert'], birthYear: 1981, birthMonth: 5 },
  { keywords: ['gustavo gayer'], birthYear: 1981, birthMonth: 3 },
  { keywords: ['flavio bolsonaro'], birthYear: 1981, birthMonth: 4 },
  { keywords: ['carla zambelli', 'zambelli'], birthYear: 1980, birthMonth: 7 },

  // Lideranças Nacionais, Governadores e Experientes
  { keywords: ['arthur lira', 'lira'], birthYear: 1969, birthMonth: 6 },
  { keywords: ['rodrigo pacheco', 'pacheco'], birthYear: 1976, birthMonth: 11 },
  { keywords: ['sergio moro', 'moro'], birthYear: 1972, birthMonth: 8 },
  { keywords: ['randolfe rodrigues', 'randolfe'], birthYear: 1972, birthMonth: 11 },
  { keywords: ['marcos pereira'], birthYear: 1972, birthMonth: 4 },
  { keywords: ['baleia rossi'], birthYear: 1972, birthMonth: 6 },
  { keywords: ['ciro nogueira'], birthYear: 1968, birthMonth: 11 },
  { keywords: ['antonio brito'], birthYear: 1969, birthMonth: 1 },
  { keywords: ['elmar nascimento'], birthYear: 1970, birthMonth: 7 },
  { keywords: ['isnaldo bulhoes'], birthYear: 1976, birthMonth: 1 },
  { keywords: ['altineu cortes'], birthYear: 1968, birthMonth: 9 },
  { keywords: ['sostenes cavalcante'], birthYear: 1975, birthMonth: 1 },
  { keywords: ['ricardo salles'], birthYear: 1975, birthMonth: 6 },
  { keywords: ['tarcisio de freitas', 'tarcisio'], birthYear: 1975, birthMonth: 6 },
  { keywords: ['romeu zema', 'zema'], birthYear: 1964, birthMonth: 10 },
  { keywords: ['ronaldo caiado', 'caiado'], birthYear: 1949, birthMonth: 9 },
  { keywords: ['jair bolsonaro', 'bolsonaro'], birthYear: 1955, birthMonth: 3 },
  { keywords: ['lula', 'luiz inacio lula da silva'], birthYear: 1945, birthMonth: 10 },
  { keywords: ['geraldo alckmin', 'alckmin'], birthYear: 1952, birthMonth: 11 },
  { keywords: ['fernando haddad', 'haddad'], birthYear: 1963, birthMonth: 1 },
  { keywords: ['simone tebet', 'tebet'], birthYear: 1970, birthMonth: 1 },
  { keywords: ['marina silva'], birthYear: 1958, birthMonth: 2 },
  { keywords: ['sonia guajajara', 'guajajara'], birthYear: 1974, birthMonth: 3 },
  { keywords: ['gleisi hoffmann', 'gleisi'], birthYear: 1965, birthMonth: 9 },
  { keywords: ['lindbergh farias'], birthYear: 1969, birthMonth: 3 },
  { keywords: ['valdemar costa neto', 'valdemar'], birthYear: 1949, birthMonth: 8 },
  { keywords: ['luciano bivar'], birthYear: 1944, birthMonth: 11 },
  { keywords: ['renan calheiros'], birthYear: 1955, birthMonth: 9 },
  { keywords: ['aecio neves', 'aecio'], birthYear: 1960, birthMonth: 3 },
  { keywords: ['eduardo pazuello', 'pazuello'], birthYear: 1963, birthMonth: 3 },
  { keywords: ['luiza erundina', 'erundina'], birthYear: 1934, birthMonth: 11 },
  { keywords: ['benedita da silva', 'benedita'], birthYear: 1942, birthMonth: 4 },
  { keywords: ['chico alencar'], birthYear: 1949, birthMonth: 10 },
  { keywords: ['tiririca'], birthYear: 1965, birthMonth: 5 },
  { keywords: ['bia kicis'], birthYear: 1961, birthMonth: 9 },
  { keywords: ['adriana ventura'], birthYear: 1969, birthMonth: 3 },
  { keywords: ['jandira feghali'], birthYear: 1958, birthMonth: 5 },
  { keywords: ['maria do rosario'], birthYear: 1966, birthMonth: 11 },
  { keywords: ['paulo gonet', 'gonet'], birthYear: 1961, birthMonth: 8 },
  { keywords: ['michel temer', 'temer'], birthYear: 1940, birthMonth: 9 },
  { keywords: ['dilma rousseff', 'dilma'], birthYear: 1947, birthMonth: 12 },
  { keywords: ['fernando henrique cardoso', 'fhc'], birthYear: 1931, birthMonth: 6 },
  { keywords: ['ciro gomes'], birthYear: 1957, birthMonth: 11 },
  { keywords: ['eduardo leite', 'leite'], birthYear: 1985, birthMonth: 3 },
  { keywords: ['helder barbalho', 'barbalho'], birthYear: 1979, birthMonth: 5 },
  { keywords: ['joao doria', 'doria'], birthYear: 1957, birthMonth: 12 },
  { keywords: ['camilo santana'], birthYear: 1968, birthMonth: 6 },
  { keywords: ['rui costa'], birthYear: 1963, birthMonth: 1 },
  { keywords: ['alexandre padilha', 'padilha'], birthYear: 1971, birthMonth: 9 },
  { keywords: ['marcio franca'], birthYear: 1963, birthMonth: 6 },
  { keywords: ['silvio costa filho'], birthYear: 1982, birthMonth: 3 },
  { keywords: ['juscelino filho'], birthYear: 1983, birthMonth: 11 },
  { keywords: ['andre fufuca', 'fufuca'], birthYear: 1989, birthMonth: 8 },
  { keywords: ['celso sabino'], birthYear: 1978, birthMonth: 8 },
  { keywords: ['anielle franco'], birthYear: 1984, birthMonth: 5 },
  { keywords: ['luciana santos'], birthYear: 1965, birthMonth: 12 },
  { keywords: ['carlos favaro'], birthYear: 1969, birthMonth: 10 },

  // Todos os 27 Governadores de Estado do Brasil
  { keywords: ['claudio castro'], birthYear: 1979, birthMonth: 3 },
  { keywords: ['renato casagrande', 'casagrande'], birthYear: 1960, birthMonth: 12 },
  { keywords: ['ratinho junior', 'ratinho jr'], birthYear: 1981, birthMonth: 4 },
  { keywords: ['jorginho mello'], birthYear: 1956, birthMonth: 7 },
  { keywords: ['eduardo riedel', 'riedel'], birthYear: 1972, birthMonth: 7 },
  { keywords: ['mauro mendes'], birthYear: 1964, birthMonth: 4 },
  { keywords: ['ibaneis rocha', 'ibaneis'], birthYear: 1971, birthMonth: 7 },
  { keywords: ['jeronimo rodrigues', 'jeronimo'], birthYear: 1965, birthMonth: 4 },
  { keywords: ['raquel lyra'], birthYear: 1978, birthMonth: 12 },
  { keywords: ['elmano de freitas', 'elmano'], birthYear: 1970, birthMonth: 4 },
  { keywords: ['carlos brandao'], birthYear: 1958, birthMonth: 6 },
  { keywords: ['joao azevedo'], birthYear: 1953, birthMonth: 8 },
  { keywords: ['fatima bezerra'], birthYear: 1955, birthMonth: 5 },
  { keywords: ['paulo dantas'], birthYear: 1979, birthMonth: 3 },
  { keywords: ['fabio mitidieri'], birthYear: 1977, birthMonth: 2 },
  { keywords: ['rafael fonteles'], birthYear: 1985, birthMonth: 5 },
  { keywords: ['wilson lima'], birthYear: 1976, birthMonth: 6 },
  { keywords: ['wanderlei barbosa'], birthYear: 1964, birthMonth: 3 },
  { keywords: ['marcos rocha'], birthYear: 1968, birthMonth: 8 },
  { keywords: ['gladson cameli'], birthYear: 1978, birthMonth: 3 },
  { keywords: ['clecio luis'], birthYear: 1972, birthMonth: 4 },
  { keywords: ['antonio denarium', 'denarium'], birthYear: 1964, birthMonth: 3 },

  // Prefeitos de Capitais e Cidades Estratégicas
  { keywords: ['ricardo nunes'], birthYear: 1967, birthMonth: 11 },
  { keywords: ['eduardo paes'], birthYear: 1969, birthMonth: 11 },
  { keywords: ['fuad noman'], birthYear: 1947, birthMonth: 6 },
  { keywords: ['sebastiao melo'], birthYear: 1958, birthMonth: 3 },
  { keywords: ['rafael greca'], birthYear: 1956, birthMonth: 3 },
  { keywords: ['joao campos'], birthYear: 1993, birthMonth: 11 },
  { keywords: ['bruno reis'], birthYear: 1977, birthMonth: 5 },
  { keywords: ['topazio neto'], birthYear: 1962, birthMonth: 4 },
  { keywords: ['abelardo camarinha', 'camarinha'], birthYear: 1952, birthMonth: 3 },
  { keywords: ['farid madi'], birthYear: 1964, birthMonth: 2 }
];

/**
 * Resolve os dados canônicos e históricos de nascimento de qualquer figura pública
 */
export function resolveCanonicalPoliticianBirth(personagem: any): { birthYear: number; birthMonth?: number } | null {
  if (!personagem) return null;

  // 1. Preset por characterId explícito
  const charId = personagem.characterId || (typeof personagem.id === 'number' ? personagem.id : undefined);
  if (charId && HISTORICAL_POLITICIAN_BIRTH_MAP[charId]) {
    const hist = HISTORICAL_POLITICIAN_BIRTH_MAP[charId];
    return { birthYear: hist.birthYear, birthMonth: hist.birthMonth };
  }

  // 2. Mapeamento por ID de Autoridade conhecida (ex: dep_160541 -> Lira, sen_5558 -> Pacheco, sen_5995 -> Moro, etc.)
  const idStr = String(personagem.id || '');
  if (idStr === 'dep_160541' || idStr === '160541' || idStr === 'char_lira' || idStr === 'char_arthur_lira') {
    return { birthYear: 1969, birthMonth: 6 };
  }
  if (idStr === 'sen_5558' || idStr === '5558' || idStr === 'char_pacheco' || idStr === 'char_rodrigo_pacheco') {
    return { birthYear: 1976, birthMonth: 11 };
  }
  if (idStr === 'sen_5995' || idStr === '5995' || idStr === 'char_moro' || idStr === 'char_sergio_moro') {
    return { birthYear: 1972, birthMonth: 8 };
  }

  // 3. Casamento biográfico por nome de autoridades / STF / Figuras Reais (Imutável contra dados corrompidos de saves)
  const rawName = (personagem.nome || personagem.name || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

  for (const kp of KNOWN_POLITICIANS_REAL_BIRTH) {
    if (kp.keywords.some(kw => rawName.includes(kw))) {
      return { birthYear: kp.birthYear, birthMonth: kp.birthMonth };
    }
  }

  for (const kj of KNOWN_JUSTICES_BIRTH) {
    if (kj.keywords.some(kw => rawName.includes(kw))) {
      return { birthYear: kj.birthYear, birthMonth: kj.birthMonth };
    }
  }

  for (const [idStrKey, hist] of Object.entries(HISTORICAL_POLITICIAN_BIRTH_MAP)) {
    const preset = PRESET_POLITICIANS_MAP[Number(idStrKey)];
    if (preset) {
      const pName = preset.nome.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      if (pName && rawName === pName) {
        return { birthYear: hist.birthYear, birthMonth: hist.birthMonth };
      }
    }
  }

  // 4. Se não for figura pública com registro canônico histórico, lê os dados registrados no próprio objeto
  const birth = personagem.dataNascimento || personagem.nascimento;
  if (birth && typeof birth.ano === 'number' && birth.ano >= 1930 && birth.ano <= 2008) {
    return { birthYear: birth.ano, birthMonth: birth.mes || 1 };
  }

  return null;
}

/**
 * Calcula a idade dinâmica exata do personagem em tempo de execução com base no tempo de jogo
 */
export function getPoliticianDynamicAge(personagem: any, currentYear: number = 2026, currentMonth: number = 1): number {
  if (!personagem) return 50;

  // 1. Tenta resolver via base biográfica canônica
  const canonical = resolveCanonicalPoliticianBirth(personagem);
  if (canonical) {
    let age = currentYear - canonical.birthYear;
    if (canonical.birthMonth && currentMonth < canonical.birthMonth) {
      age -= 1;
    }
    return Math.max(18, age);
  }

  // 2. Se o personagem possui anoNascimento registrado ou idade registrada, calcula deterministicamente a partir da baseline de 2026
  if (typeof personagem.anoNascimento !== 'number' || isNaN(personagem.anoNascimento) || personagem.anoNascimento > 2008 || personagem.anoNascimento < 1920) {
    if (typeof personagem.idadeInicial === 'number' && personagem.idadeInicial > 0) {
      personagem.anoNascimento = 2026 - personagem.idadeInicial;
    } else if (typeof personagem.idade === 'number' && personagem.idade >= 18 && personagem.idade <= 85) {
      // FIX CRÍTICO: Calcula a idade que o personagem tinha na baseline de 2026!
      // Se a simulação já avançou alguns anos (currentYear > 2026), desconta a diferença para obter a idadeInicial em 2026.
      const elapsedYears = Math.max(0, currentYear - 2026);
      const baseAgeIn2026 = Math.max(18, Math.min(85, personagem.idade - elapsedYears));
      personagem.anoNascimento = 2026 - baseAgeIn2026;
      personagem.idadeInicial = baseAgeIn2026;
    } else {
      personagem.anoNascimento = 1976; // Idade padrão de 50 anos no início em 2026
      personagem.idadeInicial = 50;
    }
  }

  let age = currentYear - personagem.anoNascimento;
  if (personagem.mesNascimento && currentMonth < personagem.mesNascimento) {
    age -= 1;
  }
  return Math.max(18, age);
}

/**
 * Calcula a pontuação dinâmica de saúde física (0-100) do personagem com base na idade,
 * desgaste do mandato, traços de personalidade e condição física acumulada.
 */
export function getPoliticianDynamicHealth(personagem: any, state?: GameState): number {
  if (!personagem) return 75;

  const currentYear = 2026 + (state?.ano ? state.ano - 1 : 0);
  const age = getPoliticianDynamicAge(personagem, currentYear, 1);

  // 1. Curva biológica base de saúde por ciclo anual de idade:
  // - Jovens (<30 anos): ~90-100% (Excelente)
  // - Adultos (30-50 anos): ~75-88% (Boa / Excelente)
  // - Meia-idade (50-65 anos): ~65-76% (Boa)
  // - Idosos (65-79 anos): ~45-64% (Fragilizada)
  // - Idosos avançados (80+ anos): <45% (Crítica)
  let calculatedHealth = 98;
  if (age <= 30) {
    calculatedHealth -= Math.max(0, age - 18) * 0.25;
  } else if (age <= 50) {
    calculatedHealth -= (12 * 0.25) + (age - 30) * 0.65;
  } else if (age <= 65) {
    calculatedHealth -= (12 * 0.25) + (20 * 0.65) + (age - 50) * 0.85;
  } else if (age <= 80) {
    calculatedHealth -= (12 * 0.25) + (20 * 0.65) + (15 * 0.85) + (age - 65) * 1.35;
  } else {
    calculatedHealth -= (12 * 0.25) + (20 * 0.65) + (15 * 0.85) + (15 * 1.35) + (age - 80) * 1.6;
  }

  // 2. Modificador histórico de constituição física
  const charId = personagem.characterId || (typeof personagem.id === 'number' ? personagem.id : undefined);
  if (charId && HISTORICAL_POLITICIAN_BIRTH_MAP[charId]?.baseHealthModifier) {
    calculatedHealth += HISTORICAL_POLITICIAN_BIRTH_MAP[charId].baseHealthModifier!;
  }

  // 3. Modificadores de Traços Ativos (Saúde, Hábitos, Perfil Médico)
  const traits = Array.isArray(personagem.traits) ? personagem.traits : [];
  for (const t of traits) {
    const tId = (typeof t === 'string' ? t : (t?.id || '')).toLowerCase();
    if (tId === 'doctor' || tId === 'medico') calculatedHealth += 4;
    if (tId === 'athlete' || tId === 'atleta') calculatedHealth += 8;
    if (tId === 'military' || tId === 'militar') calculatedHealth += 3;
    if (tId === 'conciliator' || tId === 'diplomat') calculatedHealth += 2; // Menor estresse psicossomático
    if (tId === 'radical' || tId === 'inflexible') calculatedHealth -= 3; // Maior desgaste por estresse
    if (tId === 'spendthrift' || tId === 'corruptible') calculatedHealth -= 2;
  }

  // 4. Desgaste acumulado anual pelo exercício de cargos públicos e mandatos
  if (state) {
    const elapsedYears = Math.max(0, (state.ano || 1) - 1);
    // Desgaste moderado por ano de mandato (~0.85% por ano de governo)
    calculatedHealth -= (elapsedYears * 0.85);

    // Se estiver sob investigação ativa ou escândalo
    if (personagem.sobInvestigacaoMPF || personagem.tagAcusadoRoubo) {
      calculatedHealth -= 4;
    }
  }

  // Se o personagem tem registro de dano físico específico ou sequela acumulada
  if (typeof (personagem as any).danoSaudeAcumulado === 'number') {
    calculatedHealth -= (personagem as any).danoSaudeAcumulado;
  }

  // Clampa estritamente entre 15 e 100
  return Math.max(15, Math.min(100, Math.round(calculatedHealth)));
}

export type HealthStatusLevel = 'Excelente' | 'Boa' | 'Fragilizada' | 'Crítica';

export interface QualitativeHealthResult {
  label: HealthStatusLevel;
  score: number;
  colorClass: string;
  iconColor: string;
}

/**
 * Retorna a classificação qualitativa e estética da saúde do político para a interface
 */
export function getPoliticianQualitativeHealth(personagem: any, state?: GameState): QualitativeHealthResult {
  const score = getPoliticianDynamicHealth(personagem, state);

  if (score >= 85) {
    return {
      label: 'Excelente',
      score,
      colorClass: 'text-emerald-700 font-bold',
      iconColor: 'text-emerald-600'
    };
  }

  if (score >= 65) {
    return {
      label: 'Boa',
      score,
      colorClass: 'text-emerald-800 font-bold',
      iconColor: 'text-amber-500'
    };
  }

  if (score >= 45) {
    return {
      label: 'Fragilizada',
      score,
      colorClass: 'text-amber-700 font-bold',
      iconColor: 'text-amber-600'
    };
  }

  return {
    label: 'Crítica',
    score,
    colorClass: 'text-rose-700 font-extrabold animate-pulse',
    iconColor: 'text-rose-700 animate-pulse font-extrabold'
  };
}

/**
 * Regra Matemática Global por Competência (Base Neutra = 10)
 * 
 * - Pontuação = 10: 0% (Estado Neutro / Padrão).
 * - Pontuação > 10: +1% de Bônus (Buff) por ponto acumulado acima de 10.
 *   Fórmula: Buff = (Pontos - 10) * 0.01 (Ex: 30 pts = +20%; 50 pts = +40%).
 * - Pontuação < 10: -5% de Penalidade (Debuff) por ponto abaixo de 10.
 *   Fórmula: Debuff = (Pontos - 10) * 0.05 (Ex: 6 pts = -20%; 0 pts = -50% [Debuff Máximo]).
 */
export function getAttributeModifier(score: number): number {
  if (score >= 10) {
    return (score - 10) * 0.01; // +1% por ponto acima de 10
  } else {
    return (score - 10) * 0.05; // -5% por ponto abaixo de 10 (retorna valor negativo)
  }
}

/**
 * Formata o modificador numérico em texto amigável para inspeção/logs
 */
export function formatAttributeModifier(score: number): string {
  const mod = getAttributeModifier(score);
  const percent = Math.round(mod * 100);
  if (percent > 0) return `+${percent}%`;
  if (percent < 0) return `${percent}%`;
  return `0%`;
}

/**
 * Descrições textuais simples e elegantes para cada uma das 6 competências
 */
export const COMPETENCE_DESCRIPTIONS: Record<keyof CharacterStats | string, { name: string; short: string; description: string }> = {
  articulation: {
    name: 'Articulação',
    short: 'Articulação',
    description: 'Negociação com o Congresso e facilidade de aprovar leis'
  },
  strategy: {
    name: 'Visão',
    short: 'Visão',
    description: 'Visão estratégica, reformas estruturais e eficiência de investimentos'
  },
  pragmatism: {
    name: 'Pragmatismo',
    short: 'Pragmatismo',
    description: 'Pactos de bastidores, alianças partidárias e mediação do Centrão'
  },
  integrity: {
    name: 'Integridade',
    short: 'Integridade',
    description: 'Resistência ética a escândalos, investigações da PF/MPF e estabilidade institucional'
  },
  charisma: {
    name: 'Carisma',
    short: 'Carisma',
    description: 'Comunicação direta com a população, apelo público e amortecimento de crises'
  },
  management: {
    name: 'Liderança',
    short: 'Liderança',
    description: 'Gestão executiva, sinergia ministerial e controle orçamentário e fiscal'
  }
};

/**
 * Retorna a descrição qualitativa do estado da competência política (sem exibir porcentagens)
 */
export function getCompetenceStateDescription(stat: string, score: number): string {
  const normStat = stat.toLowerCase();

  if (normStat === 'articulation') {
    if (score >= 25) return 'Bônus elevado na relação com o Congresso e forte blindagem contra CPIs e impeachment';
    if (score > 10) return 'Bônus na relação com o Congresso e maior resistência a CPIs e impeachment';
    if (score === 10) return 'Relação equilibrada com o Congresso e estabilidade parlamentar padrão';
    return 'Penalidade na relação com o Congresso e maior vulnerabilidade a CPIs';
  }

  if (normStat === 'strategy' || normStat === 'vision' || normStat === 'visao') {
    if (score >= 25) return 'Bônus elevado na conclusão de obras do PAC e forte expansão do PIB';
    if (score > 10) return 'Aceleração na conclusão de obras do PAC e maior eficiência no crescimento do PIB';
    if (score === 10) return 'Ritmo padrão de conclusão de obras e crescimento do PIB de referência';
    return 'Lentidão nas obras do PAC e menor eficiência no crescimento do PIB';
  }

  if (normStat === 'pragmatism') {
    if (score >= 25) return 'Bônus elevado em negociações políticas e grande amortecimento durante crises de governo';
    if (score > 10) return 'Menor custo de emendas em negociações e redução de perda de aprovação em escândalos';
    if (score === 10) return 'Custos de negociação de emendas e impacto de crises dentro da média política';
    return 'Maior custo de negociação de emendas e maior perda de aprovação em crises ou escândalos';
  }

  if (normStat === 'integrity') {
    if (score >= 25) return 'Bônus elevado de aprovação com eleitores de centro e expressiva redução da rejeição nacional';
    if (score > 10) return 'Maior teto de aprovação com eleitores de centro e redução da rejeição nacional';
    if (score === 10) return 'Aprovação orgânica com eleitores de centro e rejeição em níveis padrão';
    return 'Penalidade na imagem pública, menor aprovação com o centro e aumento da rejeição nacional';
  }

  if (normStat === 'charisma') {
    if (score >= 25) return 'Bônus elevado em pesquisas eleitorais e comícios';
    if (score > 10) return 'Bônus no ganho de votos em pesquisas eleitorais, debates e comícios';
    if (score === 10) return 'Desempenho neutro em pesquisas eleitorais, debates e comícios';
    return 'Penalidade em pesquisas eleitorais, menor impacto em debates e comícios';
  }

  if (normStat === 'management' || normStat === 'leadership' || normStat === 'lideranca') {
    if (score >= 25) return 'Bônus elevado na entrega ministerial e alta fidelidade das bancadas partidárias';
    if (score > 10) return 'Maior eficiência da equipe ministerial e fortalecimento da disciplina partidária';
    if (score === 10) return 'Eficiência ministerial e fidelidade das bancadas em níveis padrão';
    return 'Penalidade na coordenação ministerial e maior risco de rebeldia nas bancadas';
  }

  if (score > 10) return 'Bônus de atuação política no setor governamental';
  if (score === 10) return 'Atuação política em nível padrão';
  return 'Penalidade de atuação política no setor governamental';
}

/**
 * Retorna os stats efetivos totais (base + traços agregados) de qualquer entidade política
 */
export function getPoliticianEffectiveStats(personagem: any, state?: GameState): CharacterStats {
  if (!personagem) {
    return { articulation: 10, management: 10, charisma: 10, integrity: 10, strategy: 10, pragmatism: 10 };
  }

  const currentYear = 2026 + (state?.ano ? state.ano - 1 : 0);
  const currentMonth = ((Math.max(1, state?.mes || 1) - 1) % 12) + 1;
  const dynamicAge = getPoliticianDynamicAge(personagem, currentYear, currentMonth);

  const baseStats = getPoliticianSkills(personagem, dynamicAge);
  const characterId = personagem.characterId || (typeof personagem.id === 'number' ? personagem.id : (Number(personagem.id) || 1));
  const titleId = resolveCharacterTitleId(personagem);
  const explicitTraits = Array.isArray(personagem.traits) 
    ? (typeof personagem.traits[0] === 'string' ? personagem.traits : personagem.traits.map((t: any) => t?.id || t).filter(Boolean))
    : undefined;

  const evalResult = getCharacterActiveTraits(characterId, titleId, explicitTraits, state);
  const mods = evalResult.aggregatedStatModifiers || {};

  return {
    articulation: Math.max(0, (baseStats.articulation || 10) + (mods.articulation || 0)),
    management: Math.max(0, (baseStats.management || 10) + (mods.management || 0)),
    charisma: Math.max(0, (baseStats.charisma || 10) + (mods.charisma || 0)),
    integrity: Math.max(0, (baseStats.integrity || 10) + (mods.integrity || 0)),
    strategy: Math.max(0, (baseStats.strategy || 10) + (mods.strategy || 0)),
    pragmatism: Math.max(0, (baseStats.pragmatism || 10) + (mods.pragmatism || 0)),
  };
}

/**
 * Efeito de Articulação:
 * Influi diretamente na probabilidade de voto no Congresso e custo de emendas
 */
export function getArticulationImpact(score: number): {
  congressBonus: number;
  voteLikelihoodMultiplier: number;
} {
  const mod = getAttributeModifier(score);
  return {
    congressBonus: mod,
    voteLikelihoodMultiplier: 1 + mod
  };
}

/**
 * Efeito de Visão Estratégica:
 * Influi no rendimento de projetos, obras públicas e reformas econômicas
 */
export function getStrategyImpact(score: number): {
  investmentEfficiencyMultiplier: number;
  longTermPibBonus: number;
} {
  const mod = getAttributeModifier(score);
  return {
    investmentEfficiencyMultiplier: Math.max(0.5, 1 + mod),
    longTermPibBonus: mod * 0.05
  };
}

/**
 * Efeito de Pragmatismo:
 * Melhora a durabilidade de acordos de barganha e atenua ciúmes partidários
 */
export function getPragmatismImpact(score: number): {
  pactFidelityMultiplier: number;
  jealousyDampenerMultiplier: number;
} {
  const mod = getAttributeModifier(score);
  return {
    pactFidelityMultiplier: 1 + mod,
    jealousyDampenerMultiplier: Math.max(0.2, 1 - mod)
  };
}

/**
 * Efeito de Integridade:
 * Resistência contra escândalos, menor risco de inquéritos vazados e blindagem moral
 */
export function getIntegrityImpact(score: number): {
  scandalResistanceMultiplier: number;
  mpfDetectionModifier: number;
} {
  const mod = getAttributeModifier(score);
  return {
    scandalResistanceMultiplier: 1 + mod,
    mpfDetectionModifier: -mod
  };
}

/**
 * Efeito de Carisma:
 * Comunicação direta, amortecimento de perda de aprovação e bônus de pronunciamento
 */
export function getCharismaImpact(score: number): {
  decayDampenerMultiplier: number;
  popularityBoostMultiplier: number;
} {
  const mod = getAttributeModifier(score);
  return {
    decayDampenerMultiplier: Math.max(0.25, 1 - mod),
    popularityBoostMultiplier: 1 + mod
  };
}

/**
 * Efeito de Liderança & Gestão:
 * Multiplicador de sinergia ministerial e execução do orçamento da LOA
 */
export function getManagementImpact(score: number): {
  ministerialSynergyMultiplier: number;
  fiscalExecutionMultiplier: number;
} {
  const mod = getAttributeModifier(score);
  return {
    ministerialSynergyMultiplier: Math.max(0.5, 1 + mod),
    fiscalExecutionMultiplier: Math.max(0.5, 1 + mod)
  };
}
