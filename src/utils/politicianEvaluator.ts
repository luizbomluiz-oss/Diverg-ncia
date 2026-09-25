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
const KNOWN_JUSTICES_BIRTH: Array<{ keywords: string[]; birthYear: number; birthMonth: number }> = [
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
];

/**
 * Calcula a idade dinâmica exata do personagem em tempo de execução com base no tempo de jogo
 */
export function getPoliticianDynamicAge(personagem: any, currentYear: number = 2026, currentMonth: number = 1): number {
  if (!personagem) return 50;

  // 1. Data de nascimento explícita no objeto
  const birth = personagem.dataNascimento || personagem.nascimento;
  if (birth && typeof birth.ano === 'number') {
    let age = currentYear - birth.ano;
    if (birth.mes && currentMonth < birth.mes) {
      age -= 1;
    }
    return Math.max(18, age);
  }

  // 2. Preset por characterId
  const charId = personagem.characterId || (typeof personagem.id === 'number' ? personagem.id : undefined);
  if (charId && HISTORICAL_POLITICIAN_BIRTH_MAP[charId]) {
    const hist = HISTORICAL_POLITICIAN_BIRTH_MAP[charId];
    let age = currentYear - hist.birthYear;
    if (currentMonth < hist.birthMonth) {
      age -= 1;
    }
    return Math.max(18, age);
  }

  // 3. Casamento biográfico por nome de autoridades / STF
  const rawName = (personagem.nome || personagem.name || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  
  for (const kj of KNOWN_JUSTICES_BIRTH) {
    if (kj.keywords.some(kw => rawName.includes(kw))) {
      let age = currentYear - kj.birthYear;
      if (currentMonth < kj.birthMonth) {
        age -= 1;
      }
      return Math.max(18, age);
    }
  }

  for (const [idStr, hist] of Object.entries(HISTORICAL_POLITICIAN_BIRTH_MAP)) {
    const preset = PRESET_POLITICIANS_MAP[Number(idStr)];
    if (preset) {
      const pName = preset.nome.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      const pSob = (preset.sobrenome || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      if ((pName && rawName.includes(pName)) || (pSob && rawName.includes(pSob))) {
        let age = currentYear - hist.birthYear;
        if (currentMonth < hist.birthMonth) {
          age -= 1;
        }
        return Math.max(18, age);
      }
    }
  }

  // 4. Se o personagem possui anoNascimento registrado ou idade registrada, calcula deterministicamente a partir da baseline de 2026
  if (typeof personagem.anoNascimento !== 'number') {
    if (typeof personagem.idadeInicial === 'number' && personagem.idadeInicial > 0) {
      personagem.anoNascimento = 2026 - personagem.idadeInicial;
    } else if (typeof personagem.idade === 'number' && personagem.idade > 0) {
      // Se a idade registrada for abusiva (devido ao bug anterior de envelhecimento mensal), normaliza
      const baseAge = personagem.idade > 80 ? 55 : personagem.idade;
      personagem.idadeInicial = baseAge;
      personagem.anoNascimento = 2026 - baseAge;
    } else {
      personagem.anoNascimento = 1974; // 52 anos em 2026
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

  const baseStats = getPoliticianSkills(personagem);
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
