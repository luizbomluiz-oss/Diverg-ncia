// src/utils/traitEvaluator.ts
import { Trait, CharacterStats } from '../types/character';
import { INITIAL_TRAITS } from '../data/traitsData';
import { GameState } from '../types';
import { TITLE_IDS, getTitleDefinition } from '../types/office';

export interface ActiveTraitItem {
  id: string;
  name: string;
  category: 'personalidade' | 'etica' | 'gestao' | 'ideologia';
  description: string;
  statModifiers?: Partial<CharacterStats>;
  extraEffects?: Trait['extraEffects'];
  icone: string;
}

export interface CharacterTraitEvaluationResult {
  characterId: number;
  currentTitleId: number;
  titleName: string;
  traits: string[];
  activeTraits: ActiveTraitItem[];
  aggregatedStatModifiers: Partial<CharacterStats>;
}

const LEGACY_TRAIT_MAP: Record<string, string> = {
  progressista: 'progressive',
  progressive: 'progressive',
  tecnico: 'technocrat',
  technocrat: 'technocrat',
  tecno_burocrata: 'technocrat',
  conservador: 'conservative',
  conservative: 'conservative',
  liberal: 'liberal',
  liberall: 'liberal',
  ruralista: 'ruralist',
  ruralist: 'ruralist',
  agro: 'ruralist',
  sindicalista: 'sindicalista',
  engenheiro_militar: 'engenheiro_militar',
  infraestruturista: 'infraestruturista',
  municipalista: 'municipalista',
  gestor: 'technocrat',
  gestor_urbano: 'technocrat',
  empresario: 'businessman',
  businessman: 'businessman',
  medico: 'doctor',
  doctor: 'doctor',
  professor: 'professor',
  lawyer: 'lawyer',
  advogado: 'lawyer',
  magistrado: 'magistrate',
  magistrate: 'magistrate',
  ex_magistrado: 'magistrate',
  desenvolvimentista: 'visionary',
  estrategista: 'visionary',
  visionary: 'visionary',
  centrao: 'pragmatic',
  pragmatic: 'pragmatic',
  pragmatico: 'pragmatic',
  seguranca: 'security_focus',
  security_focus: 'security_focus',
  herdeiro: 'dynasty',
  dynasty: 'dynasty',
  coronel: 'coronel',
  evangelico: 'conservative',
  religious_leader: 'religious_leader',
  popular: 'charismatic',
  charismatic: 'charismatic',
  lider: 'charismatic',
  impopular: 'unpopular',
  unpopular: 'unpopular',
  orador_populista: 'master_orator',
  orador_nato: 'master_orator',
  master_orator: 'master_orator',
  comunicador: 'master_orator',
  orador: 'master_orator',
  populista: 'populist',
  populist: 'populist',
  articulador: 'negotiator',
  articulador_nato: 'negotiator',
  negotiator: 'negotiator',
  conciliador: 'conciliator',
  conciliator: 'conciliator',
  moderado: 'conciliator',
  decano: 'decano',
  experiente: 'decano',
  outsider: 'outsider',
  austero: 'austerity_focused',
  austerity_focused: 'austerity_focused',
  fiscal_hawk: 'fiscal_hawk',
  gastador: 'spendthrift',
  spendthrift: 'spendthrift',
  parlamentar: 'ex_deputy',
  ex_deputy: 'ex_deputy',
  ex_governador: 'ex_governor',
  ex_governor: 'ex_governor',
  ex_presidente: 'ex_president',
  ex_president: 'ex_president',
  partidario: 'pragmatic',
  politico_tradicional: 'coronel',
  combatente: 'security_focus',
  meritocratic: 'meritocratic',
  meritocratico: 'meritocratic',
  anarcho_capitalist: 'anarcho_capitalist',
  anti_establishment: 'anti_establishment',
  institutionalist: 'institutionalist',
  authoritarian: 'authoritarian',
  autoritario: 'authoritarian'
};

export function normalizeTraitId(trait: any): string {
  if (!trait) return '';
  const str = typeof trait === 'string' ? trait : (trait?.id ? String(trait.id) : String(trait));
  const cleaned = str
    .toLowerCase()
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '_')
    .replace(/_+/g, '_');
  return LEGACY_TRAIT_MAP[cleaned] || cleaned;
}

import { getPresetTraitsForPolitician } from '../data/presetPoliticians';
import { 
  lockAndEnsurePoliticianTraits, 
  isBiographicTrait,
  getBiographicTraitsForPolitician 
} from '../data/biographicTraits';

/**
 * Dispara evento global para abrir o Editor de Traços no Modo Debug
 */
export function openDebugTraitEditor(traitId?: string): void {
  if (typeof window === 'undefined') return;
  const event = new CustomEvent('open-debug-trait-editor', {
    detail: { traitId }
  });
  window.dispatchEvent(event);
}

/**
 * Retorna todos os traços disponíveis (padrão do sistema + personalizados do GameState)
 */
export function getAllAvailableTraits(state?: GameState): Record<string, Trait> {
  const merged: Record<string, Trait> = { ...INITIAL_TRAITS };
  if (state?.customTraits) {
    Object.entries(state.customTraits).forEach(([k, v]) => {
      if (v) merged[k] = v;
    });
  }
  if (state?.deletedTraitIds && Array.isArray(state.deletedTraitIds)) {
    state.deletedTraitIds.forEach(id => {
      if (!id) return;
      delete merged[id];
      const norm = normalizeTraitId(id);
      delete merged[norm];
    });
  }
  return merged;
}

/**
 * Gera um ID único em formato slug para um novo traço
 */
export function generateUniqueTraitId(name: string, state?: GameState): string {
  const allTraits = getAllAvailableTraits(state);
  const baseSlug = name
    .toLowerCase()
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_|_$/g, '') || 'traco_custom';

  let candidate = baseSlug;
  let counter = 1;
  while (allTraits[candidate]) {
    counter++;
    candidate = `${baseSlug}_${counter}`;
  }
  return candidate;
}

export function getTraitDefinition(traitKey: string, state?: GameState): Trait {
  let baseTrait: Trait;

  if (!traitKey) {
    baseTrait = INITIAL_TRAITS['technocrat'] || {
      id: 'technocrat',
      name: 'Tecno-burocrata',
      category: 'gestao',
      description: 'Perfil burocrático e técnico.',
      statModifiers: { management: 3 },
      extraEffects: {}
    };
  } else if (state?.customTraits && (state.customTraits[traitKey] || state.customTraits[normalizeTraitId(traitKey)])) {
    // 1. Verifica no banco de traços customizados do GameState
    baseTrait = state.customTraits[traitKey] || state.customTraits[normalizeTraitId(traitKey)];
  } else if (INITIAL_TRAITS[traitKey]) {
    // 2. Verifica nos traços padrão
    baseTrait = INITIAL_TRAITS[traitKey];
  } else if (INITIAL_TRAITS[normalizeTraitId(traitKey)]) {
    baseTrait = INITIAL_TRAITS[normalizeTraitId(traitKey)];
  } else if (LEGACY_TRAIT_MAP[normalizeTraitId(traitKey)] && INITIAL_TRAITS[LEGACY_TRAIT_MAP[normalizeTraitId(traitKey)]]) {
    baseTrait = INITIAL_TRAITS[LEGACY_TRAIT_MAP[normalizeTraitId(traitKey)]];
  } else {
    // Retorna definição dinâmica personalizada preservando o ID único da característica
    const normKey = normalizeTraitId(traitKey);
    const cleanId = normKey || 'trait_custom';
    const formattedName = cleanId
      .split('_')
      .filter(Boolean)
      .map(w => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');

    baseTrait = {
      id: cleanId,
      name: formattedName || 'Traço Político',
      category: 'personalidade',
      description: `Característica política: ${traitKey}.`,
      statModifiers: {},
      extraEffects: {}
    };
  }

  // Garante que todo traço retornado tenha os pontos da Bússola Política calculados
  const scores = getTraitPoliticalScores(baseTrait, state);
  return {
    ...baseTrait,
    pontosAutoritarioLiberal: typeof baseTrait.pontosAutoritarioLiberal === 'number' && !isNaN(baseTrait.pontosAutoritarioLiberal)
      ? baseTrait.pontosAutoritarioLiberal
      : scores.autoritarioLiberal,
    pontosEsquerdaDireita: typeof baseTrait.pontosEsquerdaDireita === 'number' && !isNaN(baseTrait.pontosEsquerdaDireita)
      ? baseTrait.pontosEsquerdaDireita
      : scores.esquerdaDireita
  };
}

export function getCategoryLabel(category: string): string {
  const map: Record<string, string> = {
    personalidade: 'Personalidade',
    personality: 'Personalidade',
    etica: 'Ética',
    gestao: 'Gestão',
    ideologia: 'Ideologia',
    profession: 'Profissão',
    origin: 'Origem',
    background: 'Histórico',
    dark: 'Obscuro / Negativo'
  };
  return map[category] || category.charAt(0).toUpperCase() + category.slice(1);
}

export function getCategoryBadgeColor(category: string): string {
  switch (category) {
    case 'personalidade':
    case 'personality':
      return 'bg-amber-950/60 text-amber-300 border-amber-700';
    case 'etica':
      return 'bg-indigo-950/60 text-indigo-300 border-indigo-700';
    case 'gestao':
      return 'bg-emerald-950/60 text-emerald-300 border-emerald-700';
    case 'ideologia':
      return 'bg-purple-950/60 text-purple-300 border-purple-700';
    case 'profession':
      return 'bg-emerald-950/80 text-emerald-300 border-emerald-600';
    case 'origin':
      return 'bg-amber-950/80 text-amber-300 border-amber-600';
    case 'background':
      return 'bg-purple-950/80 text-purple-300 border-purple-600';
    case 'dark':
      return 'bg-red-950/90 text-red-300 border-red-600 font-bold';
    default:
      return 'bg-slate-900 text-slate-300 border-slate-700';
  }
}

export function formatStatModifierText(stat: string, val: number): string {
  const statNames: Record<string, string> = {
    articulation: 'Articulação',
    management: 'Gestão',
    charisma: 'Carisma',
    integrity: 'Integridade',
    strategy: 'Estratégia',
    pragmatism: 'Pragmatismo'
  };
  const name = statNames[stat] || stat;
  const sign = val > 0 ? '+' : '';
  return `${sign}${val} ${name}`;
}

export function formatModifierLabel(stat: string): string {
  const statNames: Record<string, string> = {
    articulation: 'Articulação',
    management: 'Liderança',
    charisma: 'Carisma',
    integrity: 'Integridade',
    strategy: 'Visão',
    pragmatism: 'Pragmatismo'
  };
  return statNames[stat] || stat;
}

export function formatExtraEffectText(key: string, val: number): string {
  switch (key) {
    case 'amendmentCostMult':
      return `${Math.round((val - 1) * 100)}% Custo de Emendas`;
    case 'scandalResistance':
      return `${val > 0 ? '+' : ''}${val}% Resistência a Escândalos`;
    case 'crisisResilience':
      return `${val > 0 ? '+' : ''}${val}% Resistência a Crises`;
    case 'impeachmentRiskMult':
      return `${Math.round((val - 1) * 100)}% Risco de Impeachment`;
    default:
      return `${key}: ${val}`;
  }
}

export function getCharacterActiveTraits(
  characterId: number,
  currentTitleId: number = TITLE_IDS.TITLE_DEPUTY,
  explicitTraits?: string[],
  state?: GameState
): CharacterTraitEvaluationResult {
  let traitsList: string[] = [];

  if (explicitTraits && explicitTraits.length > 0) {
    traitsList = [...explicitTraits];
  } else if (state) {
    if (state.presidente && state.presidente.characterId === characterId) {
      traitsList = (state.presidente as any).traits || ['charismatic', 'pragmatic'];
    } else if (state.deputados) {
      const dep = state.deputados.find(d => d.characterId === characterId);
      if (dep && dep.traits) {
        traitsList = dep.traits;
      }
    }
    if (traitsList.length === 0 && state.ministros) {
      const min = state.ministros.find(m => m.characterId === characterId);
      if (min && (min as any).traits) {
        traitsList = (min as any).traits;
      }
    }
    if (traitsList.length === 0 && state.stf?.ministros) {
      const jst = state.stf.ministros.find(m => m.characterId === characterId || m.id === characterId || Number(m.id) === characterId);
      if (jst && jst.traits) {
        traitsList = jst.traits;
      }
    }
    if (traitsList.length === 0 && state.stf?.ministrosAposentados) {
      const jst = state.stf.ministrosAposentados.find(m => m.characterId === characterId || m.id === characterId || Number(m.id) === characterId);
      if (jst && jst.traits) {
        traitsList = jst.traits;
      }
    }
    if (traitsList.length === 0 && state.governadores) {
      const gov = state.governadores.find(g => g.characterId === characterId || g.id === String(characterId));
      if (gov && gov.traits) {
        traitsList = gov.traits;
      }
    }
    if (traitsList.length === 0 && state.prefeitos) {
      const pref = Object.values(state.prefeitos).find(p => p.characterId === characterId || p.id === String(characterId));
      if (pref && pref.traits) {
        traitsList = pref.traits;
      }
    }
  }

  if (traitsList.length === 0) {
    const presetTraits = getPresetTraitsForPolitician(characterId);
    if (presetTraits && presetTraits.length > 0) {
      traitsList = [...presetTraits];
    } else {
      traitsList = ['pragmatic', 'charismatic'];
    }
  }

  const titleDef = getTitleDefinition(currentTitleId);
  const activeTraits: ActiveTraitItem[] = [];
  const aggregatedStatModifiers: Partial<CharacterStats> = {
    articulation: 0,
    management: 0,
    charisma: 0,
    integrity: 0,
    strategy: 0,
    pragmatism: 0
  };

  const icons: Record<string, string> = {
    personalidade: '🌟',
    personality: '🌟',
    etica: '⚖️',
    gestao: '📊',
    ideologia: '🚩',
    profession: '💼',
    origin: '🤠',
    background: '🏛️',
    dark: '☠️'
  };

  const seenTraitIds = new Set<string>();
  traitsList.forEach(raw => {
    if (!raw) return;
    const def = getTraitDefinition(raw);
    const normId = normalizeTraitId(def.id || raw);
    if (seenTraitIds.has(normId)) return;
    seenTraitIds.add(normId);

    if (def.statModifiers) {
      Object.entries(def.statModifiers).forEach(([k, v]) => {
        if (typeof v === 'number') {
          const key = k as keyof CharacterStats;
          aggregatedStatModifiers[key] = (aggregatedStatModifiers[key] || 0) + v;
        }
      });
    }

    activeTraits.push({
      id: normId,
      name: def.name,
      category: def.category as any,
      description: def.description,
      statModifiers: def.statModifiers,
      extraEffects: def.extraEffects,
      icone: def.icon || icons[def.category] || '💡'
    });
  });

  const uniqueTraitsList = Array.from(new Set(traitsList.map(t => normalizeTraitId(t)).filter(Boolean)));

  return {
    characterId,
    currentTitleId,
    titleName: titleDef.name,
    traits: uniqueTraitsList,
    activeTraits,
    aggregatedStatModifiers
  };
}

export function resolveCharacterTitleId(character: any, fallbackTitleId = TITLE_IDS.TITLE_DEPUTY): number {
  if (!character) return fallbackTitleId;
  if (typeof character.titleId === 'number' && character.titleId > 0) {
    return character.titleId;
  }
  const cargoStr = (character.cargo || character.cargoHistorico || character.pasta || '').toLowerCase();
  
  // 1. Checagens prioritárias específicas
  if (cargoStr.includes('pgr') || cargoStr.includes('procurador-geral')) return TITLE_IDS.TITLE_PGR;
  if (cargoStr.includes('presidente do stf') || cargoStr.includes('presidente da corte')) return TITLE_IDS.TITLE_STF_PRESIDENT;
  if (cargoStr.includes('stf') || cargoStr.includes('supremo tribunal') || cargoStr.includes('ministro do stf') || cargoStr.includes('magistrado')) return TITLE_IDS.TITLE_STF_JUSTICE;
  if (cargoStr.includes('presidente da câmara') || cargoStr.includes('presidente da camara')) return TITLE_IDS.TITLE_CHAMBER_PRESIDENT;
  if (cargoStr.includes('presidente do senado')) return TITLE_IDS.TITLE_SENATE_PRESIDENT;
  if (cargoStr.includes('presidente da república') || cargoStr.includes('presidente da republica') || cargoStr === 'presidente') return TITLE_IDS.TITLE_PRESIDENT;
  
  // 2. Cargos de poderes específicos
  if (cargoStr.includes('governador')) return TITLE_IDS.TITLE_GOVERNOR;
  if (cargoStr.includes('senad')) return TITLE_IDS.TITLE_SENATOR;
  if (cargoStr.includes('prefeit')) return TITLE_IDS.TITLE_MAYOR;
  if (cargoStr.includes('ministr') || character.pasta) return TITLE_IDS.TITLE_MINISTER;
  if (cargoStr.includes('deputad') || character.partidoId) return TITLE_IDS.TITLE_DEPUTY;
  
  return fallbackTitleId;
}



export function simulateTitleChange(
  characterId: number,
  oldTitleId: number,
  newTitleId: number,
  traits?: string[]
) {
  const oldEvaluation = getCharacterActiveTraits(characterId, oldTitleId, traits);
  const newEvaluation = getCharacterActiveTraits(characterId, newTitleId, traits);
  return {
    characterId,
    traits: oldEvaluation.traits,
    previous: { titleId: oldTitleId, titleName: oldEvaluation.titleName, modifiers: oldEvaluation.aggregatedStatModifiers },
    next: { titleId: newTitleId, titleName: newEvaluation.titleName, modifiers: newEvaluation.aggregatedStatModifiers }
  };
}

/**
 * Calcula as competências acumuladas baseadas de forma determinística por idade e carreira
 * (Pool global de 0 a 3 pts/ano, sem limite máximo de 20 pontos).
 */
/**
 * Retorna as competências de qualquer autoridade pública.
 * Regras:
 * - Parte rigorosamente de uma base fixa neutra de 10 pontos em todas as 6 competências (sem viés de cargo, nome ou partido).
 * - Bônus por idade e maturidade de 1 a 3 pontos distribuídos aleatoriamente:
 *   - Quanto mais velha a autoridade, maior a maturidade política (1 a 3 pontos no total).
 *   - Cada ponto do bônus é sorteado e distribuído individualmente entre as 6 competências distintas
 *     (se tirou 1 ponto: 1 competência aleatória; se tirou 2 pontos: 1 aleatório + 1 aleatório em competências distintas;
 *      se tirou 3 pontos: 1 aleatório + 1 aleatório + 1 aleatório em 3 competências distintas).
 */
export function getPoliticianSkills(personagem: any, dynamicAge?: number): CharacterStats {
  const stats: CharacterStats = {
    articulation: 10,
    management: 10,
    charisma: 10,
    integrity: 10,
    strategy: 10,
    pragmatism: 10
  };

  if (!personagem) return stats;

  // Idade biológica / dinâmica do personagem
  let idade = typeof dynamicAge === 'number' && dynamicAge > 0
    ? dynamicAge
    : (typeof personagem.idade === 'number' && personagem.idade > 0 ? personagem.idade : 0);

  if (!idade || isNaN(idade)) {
    if (typeof personagem.anoNascimento === 'number') {
      idade = 2026 - personagem.anoNascimento;
    } else {
      idade = 50;
    }
  }

  // Semente determinística única e estável para a autoridade (garante consistência sem recálculo estocástico)
  const seedString = String(personagem.characterId || personagem.id || personagem.nome || 'politico');
  let seed = 0;
  for (let i = 0; i < seedString.length; i++) {
    seed = (seed * 31 + seedString.charCodeAt(i)) >>> 0;
  }

  const statKeys: Array<keyof CharacterStats> = [
    'articulation',
    'management',
    'charisma',
    'integrity',
    'strategy',
    'pragmatism'
  ];

  // Determina a quantidade de pontos do bônus por idade (de 1 a 3 pontos no total conforme avanço de idade):
  // - Jovens (até 35 anos): 1 ponto
  // - Meia-idade (36 a 54 anos): 2 pontos
  // - Maduros / Experientes (55+ anos): 3 pontos
  let totalBonusPoints = 1;
  if (idade >= 55) {
    totalBonusPoints = 3;
  } else if (idade >= 36) {
    totalBonusPoints = 2;
  } else {
    totalBonusPoints = 1;
  }

  // Distribuição ponto a ponto aleatória em competências distintas (Fisher-Yates shuffle determinístico):
  // Cada ponto sorteia independentemente uma competência diferente (1 aleatório + 1 aleatório...)
  const shuffledKeys = [...statKeys];
  let curSeed = seed;
  for (let i = shuffledKeys.length - 1; i > 0; i--) {
    curSeed = (curSeed * 1664525 + 1013904223) >>> 0;
    const j = curSeed % (i + 1);
    const temp = shuffledKeys[i];
    shuffledKeys[i] = shuffledKeys[j];
    shuffledKeys[j] = temp;
  }

  // Distribui exatamente 1 ponto por competência selecionada
  for (let p = 0; p < totalBonusPoints; p++) {
    const targetStat = shuffledKeys[p];
    stats[targetStat] += 1;
  }

  return stats;
}

/**
 * Retorna uma lista de IDs de traços válidos com base no perfil e cargo da entidade.
 * Garante fidelidade biográfica imutável para figuras públicas reais e previne recálculos randômicos.
 * Unificado para Presidentes, Governadores, Prefeitos, Ministros, Parlamentares e Magistrados.
 */
export function getPoliticianDefaultTraits(personagem: any): string[] {
  if (!personagem) return ['pragmatic', 'charismatic'];

  // 1. Garante trava e fidelidade biográfica imutável para figuras públicas reais e conhecidas
  const locked = lockAndEnsurePoliticianTraits(personagem);
  if (locked && locked.length > 0) {
    const norm = Array.from(new Set(locked.map(t => normalizeTraitId(t)).filter(Boolean)));
    personagem.traits = norm;
    return norm;
  }

  // 2. Se já possui traits configuradas, normalize e mantenha-as de forma imutável (sem recálculo estocástico)
  if (personagem.traits && Array.isArray(personagem.traits) && personagem.traits.length > 0) {
    let list: string[] = [];
    if (typeof personagem.traits[0] === 'string') {
      list = personagem.traits;
    } else {
      list = personagem.traits.map((t: any) => t?.id || t).filter(Boolean);
    }
    if (list.length > 0) {
      const normalized = Array.from(new Set(list.map(t => normalizeTraitId(t)).filter(Boolean)));
      personagem.traits = normalized;
      return normalized;
    }
  }

  // 3. Sistema unificado de geração determinística e estável baseado em perfil, partido, histórico e cargo
  const traitsList: string[] = [];
  const cargoLower = (personagem.cargo || '').toLowerCase();
  const nomeLower = (personagem.nome || '').toLowerCase();
  const seed = (personagem.characterId || Math.abs(String(personagem.nome || 'politico').split('').reduce((acc, char) => acc + char.charCodeAt(0), 0))) % 100;
  const partido = (personagem.partido || '').toUpperCase();

  // 1. Traço de Formação / Background Profissional
  if (cargoLower.includes('stf') || cargoLower.includes('ministro stf') || cargoLower.includes('pgr') || cargoLower.includes('juiz') || cargoLower.includes('magistrado')) {
    traitsList.push('magistrate');
  } else if (nomeLower.includes('professor') || nomeLower.includes('prof.')) {
    traitsList.push('professor');
  } else if (nomeLower.includes('pastor') || nomeLower.includes('padre') || nomeLower.includes('bispo')) {
    traitsList.push('religious_leader');
  } else if (nomeLower.includes('general') || nomeLower.includes('coronel') || nomeLower.includes('major') || nomeLower.includes('tenente') || nomeLower.includes('delegado') || nomeLower.includes('capitao') || nomeLower.includes('capitão')) {
    traitsList.push('military');
  } else if (nomeLower.includes('doutor') || nomeLower.includes('dr.') || nomeLower.includes('medico') || nomeLower.includes('médico')) {
    traitsList.push('doctor');
  } else if (cargoLower.includes('prefeito')) {
    // Prefeitos: perfil de gestão municipalista ou técnico/empresarial
    const mayorProf = seed % 4;
    if (mayorProf === 0) traitsList.push('municipalista');
    else if (mayorProf === 1) traitsList.push('technocrat');
    else if (mayorProf === 2) traitsList.push('businessman');
    else traitsList.push('lawyer');
  } else if (cargoLower.includes('governador')) {
    // Governadores: perfil executivo estadual
    const govProf = seed % 4;
    if (govProf === 0) traitsList.push('technocrat');
    else if (govProf === 1) traitsList.push('businessman');
    else if (govProf === 2) traitsList.push('ruralist');
    else traitsList.push('lawyer');
  } else {
    // Parlamentares e demais entidades
    const genProf = seed % 4;
    if (genProf === 0) traitsList.push('lawyer');
    else if (genProf === 1) traitsList.push('businessman');
    else if (genProf === 2) traitsList.push('technocrat');
    else traitsList.push('professor');
  }

  // 2. Alinhamento Ideológico & Postura Política (Unificado por perfil e partido)
  const perfil = (personagem.perfil || personagem.perfilPgr || '').toLowerCase();
  if (perfil.includes('conservador') || perfil.includes('rigoroso') || perfil.includes('punibilista') || ['PL', 'PP', 'REPUBLICANOS', 'NOVO', 'PRTB'].includes(partido)) {
    traitsList.push('conservative');
  } else if (perfil.includes('progressista') || perfil.includes('ativista') || ['PT', 'PSOL', 'PCdoB', 'PV', 'REDE'].includes(partido)) {
    traitsList.push('progressive');
  } else if (['MDB', 'PSD', 'UNIÃO', 'UNIAO', 'PODEMOS', 'SOLIDARIEDADE', 'AVANTE', 'PRD', 'PSDB'].includes(partido)) {
    traitsList.push(seed % 2 === 0 ? 'pragmatic' : 'conciliator');
  } else if (perfil.includes('governista') || perfil.includes('popular')) {
    traitsList.push('charismatic');
  } else if (perfil.includes('tecnico') || perfil.includes('garantista')) {
    traitsList.push('technocrat');
  } else {
    traitsList.push(seed % 2 === 0 ? 'pragmatic' : 'visionary');
  }

  // 3. Traço de Ação Governamental / Dinâmica Institucional (Baseado na idade e trajetória)
  const idade = Number(personagem.idade) || 50;
  if (idade > 62) {
    traitsList.push('decano');
  } else if (idade < 44) {
    traitsList.push('outsider');
  } else {
    const actionMod = (seed + idade) % 4;
    if (actionMod === 0) traitsList.push('negotiator');
    else if (actionMod === 1) traitsList.push('austerity_focused');
    else if (actionMod === 2) traitsList.push('master_orator');
    else traitsList.push('infraestruturista');
  }

  // Normalização de todos os IDs de traits para a chave canônica
  const normalizedTraits = traitsList.map(t => normalizeTraitId(t));

  // Trava os traços no objeto do personagem para garantir persistência e evitar re-rolagens dinâmicas
  personagem.traits = [...normalizedTraits];
  personagem.traitsBiograficos = [...normalizedTraits];

  return normalizedTraits;
}

/**
 * Mapeamento canônico padrão de Bússola Política para traços do jogo.
 * - Eixo Autoritário (+) vs Liberal (-)
 * - Eixo Esquerda (+) vs Direita (-)
 */
export const DEFAULT_TRAIT_POLITICAL_SCORES: Record<string, { autoritarioLiberal: number; esquerdaDireita: number }> = {
  // Autoritários Coercitivos (Poder concentrado, repressão, punitivismo penal e militarismo)
  authoritarian: { autoritarioLiberal: 8, esquerdaDireita: 0 },
  autoritario: { autoritarioLiberal: 8, esquerdaDireita: 0 },
  centralizer: { autoritarioLiberal: 6, esquerdaDireita: 0 },
  inflexible: { autoritarioLiberal: 5, esquerdaDireita: 0 },
  nationalist: { autoritarioLiberal: 6, esquerdaDireita: -3 },
  fascist: { autoritarioLiberal: 10, esquerdaDireita: -9 },
  communist: { autoritarioLiberal: 6, esquerdaDireita: 9 }, // Comunismo estatista
  military: { autoritarioLiberal: 7, esquerdaDireita: -4 },
  security_focus: { autoritarioLiberal: 6, esquerdaDireita: -4 },
  punibilista: { autoritarioLiberal: 7, esquerdaDireita: -4 },
  stf_punitivista: { autoritarioLiberal: 7, esquerdaDireita: -3 },
  coronel: { autoritarioLiberal: 7, esquerdaDireita: -5 },
  reactionary: { autoritarioLiberal: 8, esquerdaDireita: -8 },
  dishonorable: { autoritarioLiberal: 1, esquerdaDireita: 0 },

  // Esquerda Liberal, Democrática, Trabalhista & Movimentos Sociais (Anti-autoritária, pluralismo, direitos humanos e civis)
  socialist: { autoritarioLiberal: -4, esquerdaDireita: 7 },       // Socialismo democrático e bem-estar social
  progressive: { autoritarioLiberal: -7, esquerdaDireita: 6 },     // Progressismo, direitos civis e liberdades individuais
  sindicalista: { autoritarioLiberal: -5, esquerdaDireita: 7 },    // Luta operária de base e direitos dos trabalhadores
  unionist: { autoritarioLiberal: -5, esquerdaDireita: 6 },        // Ação coletiva e solidariedade trabalhista
  movimentosSociais: { autoritarioLiberal: -7, esquerdaDireita: 8 }, // Movimentos populares, autonomia e participação social
  feminist_ally: { autoritarioLiberal: -6, esquerdaDireita: 5 },   // Feminismo, emancipação e igualdade
  environmentalist: { autoritarioLiberal: -6, esquerdaDireita: 6 }, // Socioambientalismo e preservação de biomas
  garantista: { autoritarioLiberal: -8, esquerdaDireita: 4 },       // Garantismo penal contra arbitrariedades do Estado
  stf_garantista: { autoritarioLiberal: -8, esquerdaDireita: 4 },   // Contenção do punitivismo e garantia da ampla defesa
  stf_left_nominee: { autoritarioLiberal: -5, esquerdaDireita: 6 }, // Indicação de perfil progressista
  professor: { autoritarioLiberal: -5, esquerdaDireita: 4 },        // Pensamento crítico, liberdade de cátedra e debate
  spendthrift: { autoritarioLiberal: -1, esquerdaDireita: 5 },      // Desenvolvimentismo e ampliação de investimentos sociais
  statist: { autoritarioLiberal: 2, esquerdaDireita: 5 },           // Estatismo econômico e empresas públicas estratégicas

  // Liberais de Mercado & Libertários (Direita Liberal)
  liberal: { autoritarioLiberal: -6, esquerdaDireita: -6 },
  libertarian: { autoritarioLiberal: -9, esquerdaDireita: -8 },
  anarcho_capitalist: { autoritarioLiberal: -10, esquerdaDireita: -9 },
  businessman: { autoritarioLiberal: -4, esquerdaDireita: -6 },
  meritocratic: { autoritarioLiberal: -3, esquerdaDireita: -5 },
  fiscal_hawk: { autoritarioLiberal: -2, esquerdaDireita: -7 },
  austerity_focused: { autoritarioLiberal: -2, esquerdaDireita: -6 },

  // Institucionalistas, Legalistas & Diplomatas (Democracia Constitucional)
  institutionalist: { autoritarioLiberal: -4, esquerdaDireita: 0 },
  stf_constitucionalista: { autoritarioLiberal: -4, esquerdaDireita: 0 },
  stf_jurisprudente: { autoritarioLiberal: -2, esquerdaDireita: 0 },
  stf_geral_tecnico: { autoritarioLiberal: -1, esquerdaDireita: 0 },
  stf_center_nominee: { autoritarioLiberal: -2, esquerdaDireita: 0 },
  stf_legado_institucional: { autoritarioLiberal: -3, esquerdaDireita: 0 },
  diplomat: { autoritarioLiberal: -4, esquerdaDireita: 0 },
  conciliator: { autoritarioLiberal: -5, esquerdaDireita: 0 },
  negotiator: { autoritarioLiberal: -3, esquerdaDireita: 0 },

  // Centro / Pragmáticos
  centrist: { autoritarioLiberal: 0, esquerdaDireita: 0 },
  pragmatic: { autoritarioLiberal: 0, esquerdaDireita: 0 },
  technocrat: { autoritarioLiberal: 0, esquerdaDireita: -1 },
  charismatic: { autoritarioLiberal: 0, esquerdaDireita: 0 },
  populist: { autoritarioLiberal: 2, esquerdaDireita: 1 },
  visionary: { autoritarioLiberal: -2, esquerdaDireita: 1 },
  outsider: { autoritarioLiberal: 0, esquerdaDireita: 0 },
  master_orator: { autoritarioLiberal: 0, esquerdaDireita: 0 },
  lawyer: { autoritarioLiberal: -1, esquerdaDireita: 0 },
  doctor: { autoritarioLiberal: -1, esquerdaDireita: 0 },
  engineer: { autoritarioLiberal: 0, esquerdaDireita: 0 },
  municipalista: { autoritarioLiberal: -2, esquerdaDireita: 0 },
  radical: { autoritarioLiberal: 3, esquerdaDireita: 0 },

  // Direita Tradicional & Conservadora
  conservative: { autoritarioLiberal: 3, esquerdaDireita: -6 },
  religious_leader: { autoritarioLiberal: 4, esquerdaDireita: -5 },
  ruralist: { autoritarioLiberal: 3, esquerdaDireita: -6 },
  stf_conservador: { autoritarioLiberal: 3, esquerdaDireita: -5 },
  stf_right_nominee: { autoritarioLiberal: 2, esquerdaDireita: -6 }
};

/**
 * Retorna os pontos do traço na Bússola Política:
 * autoritarioLiberal: positivo (+) = Autoritário, negativo (-) = Liberal
 * esquerdaDireita: positivo (+) = Esquerda, negativo (-) = Direita
 */
export function getTraitPoliticalScores(
  traitKeyOrObj: string | Trait,
  state?: GameState
): { autoritarioLiberal: number; esquerdaDireita: number } {
  let trait: Trait | undefined;
  if (typeof traitKeyOrObj === 'string') {
    trait = getTraitDefinition(traitKeyOrObj, state);
  } else if (traitKeyOrObj && typeof traitKeyOrObj === 'object') {
    trait = traitKeyOrObj;
  }

  // 1. Prioriza propriedades explícitas do próprio traço
  if (trait) {
    const hasAut = typeof trait.pontosAutoritarioLiberal === 'number' && !isNaN(trait.pontosAutoritarioLiberal);
    const hasEsq = typeof trait.pontosEsquerdaDireita === 'number' && !isNaN(trait.pontosEsquerdaDireita);
    if (hasAut || hasEsq) {
      return {
        autoritarioLiberal: hasAut ? trait.pontosAutoritarioLiberal! : 0,
        esquerdaDireita: hasEsq ? trait.pontosEsquerdaDireita! : 0
      };
    }
  }

  // 2. Fallback para dicionário canônico com ID normalizado
  const key = typeof traitKeyOrObj === 'string' ? traitKeyOrObj : (trait?.id || '');
  const normKey = normalizeTraitId(key);
  if (DEFAULT_TRAIT_POLITICAL_SCORES[normKey]) {
    return DEFAULT_TRAIT_POLITICAL_SCORES[normKey];
  }
  if (DEFAULT_TRAIT_POLITICAL_SCORES[key]) {
    return DEFAULT_TRAIT_POLITICAL_SCORES[key];
  }

  return { autoritarioLiberal: 0, esquerdaDireita: 0 };
}

export interface EntityPoliticalCompass {
  pontosAutoritarioLiberal: number; // Positivo (+) = Autoritário, Negativo (-) = Liberal
  pontosEsquerdaDireita: number;    // Positivo (+) = Esquerda, Negativo (-) = Direita
  rotuloEixoVertical: string;       // e.g. "Autoritário (+6)", "Liberal (-4)", "Neutro (0)"
  rotuloEixoHorizontal: string;     // e.g. "Esquerda (+8)", "Direita (-5)", "Centro (0)"
  classificacaoGeral: string;       // e.g. "Direita Autoritária", "Esquerda Liberal", "Centro Pragmático"
  iconeQuadrante: string;           // "🔴" (Esq Aut), "🔵" (Dir Aut), "🟢" (Esq Lib), "🟡" (Dir Lib), "⚖️" (Centro)
  corDestaque: string;              // classes tailwind
}

/**
 * Calcula a bússola política agregada da entidade com base no conjunto de seus traços
 */
export function calculateEntityPoliticalCompass(
  traits?: (string | Trait)[],
  state?: GameState
): EntityPoliticalCompass {
  if (!traits || !Array.isArray(traits) || traits.length === 0) {
    return {
      pontosAutoritarioLiberal: 0,
      pontosEsquerdaDireita: 0,
      rotuloEixoVertical: 'Neutro (0)',
      rotuloEixoHorizontal: 'Centro (0)',
      classificacaoGeral: 'Centro Pragmático',
      iconeQuadrante: '⚖️',
      corDestaque: 'text-amber-300'
    };
  }

  let totalAut = 0;
  let totalEsq = 0;

  traits.forEach(t => {
    const scores = getTraitPoliticalScores(t, state);
    totalAut += scores.autoritarioLiberal;
    totalEsq += scores.esquerdaDireita;
  });

  // Rótulo Vertical
  let rotuloV = 'Neutro (0)';
  if (totalAut > 0) rotuloV = `Autoritário (+${totalAut})`;
  else if (totalAut < 0) rotuloV = `Liberal (${totalAut})`;

  // Rótulo Horizontal
  let rotuloH = 'Centro (0)';
  if (totalEsq > 0) rotuloH = `Esquerda (+${totalEsq})`;
  else if (totalEsq < 0) rotuloH = `Direita (${totalEsq})`;

  // Classificação do Quadrante da Bússola Política
  let classificacao = 'Centro Pragmático';
  let icone = '⚖️';
  let cor = 'text-amber-300';

  const limiar = 2;

  if (totalEsq >= limiar && totalAut >= limiar) {
    classificacao = 'Esquerda Autoritária';
    icone = '🔴';
    cor = 'text-rose-400';
  } else if (totalEsq <= -limiar && totalAut >= limiar) {
    classificacao = 'Direita Autoritária';
    icone = '🔵';
    cor = 'text-blue-400';
  } else if (totalEsq >= limiar && totalAut <= -limiar) {
    classificacao = 'Esquerda Liberal';
    icone = '🟢';
    cor = 'text-emerald-400';
  } else if (totalEsq <= -limiar && totalAut <= -limiar) {
    classificacao = 'Direita Liberal / Libertária';
    icone = '🟡';
    cor = 'text-yellow-400';
  } else if (totalEsq >= limiar) {
    classificacao = 'Centro-Esquerda';
    icone = '🌹';
    cor = 'text-red-300';
  } else if (totalEsq <= -limiar) {
    classificacao = 'Centro-Direita';
    icone = '🦅';
    cor = 'text-sky-300';
  } else if (totalAut >= limiar) {
    classificacao = 'Autoritário de Centro';
    icone = '🏛️';
    cor = 'text-purple-300';
  } else if (totalAut <= -limiar) {
    classificacao = 'Liberal de Centro';
    icone = '🕊️';
    cor = 'text-cyan-300';
  }

  return {
    pontosAutoritarioLiberal: totalAut,
    pontosEsquerdaDireita: totalEsq,
    rotuloEixoVertical: rotuloV,
    rotuloEixoHorizontal: rotuloH,
    classificacaoGeral: classificacao,
    iconeQuadrante: icone,
    corDestaque: cor
  };
}

