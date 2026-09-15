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

export function normalizeTraitId(trait: any): string {
  if (!trait) return '';
  const str = typeof trait === 'string' ? trait : (trait?.id ? String(trait.id) : String(trait));
  return str
    .toLowerCase()
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '_')
    .replace(/_+/g, '_');
}

import { getPresetTraitsForPolitician } from '../data/presetPoliticians';
import { 
  lockAndEnsurePoliticianTraits, 
  isBiographicTrait,
  getBiographicTraitsForPolitician 
} from '../data/biographicTraits';

const LEGACY_TRAIT_MAP: Record<string, string> = {
  progressista: 'visionary',
  tecnico: 'technocrat',
  conservador: 'conservative',
  liberal: 'liberal',
  liberall: 'liberal',
  ruralista: 'nationalist',
  sindicalista: 'sindicalista',
  engenheiro_militar: 'engenheiro_militar',
  ex_magistrado: 'magistrate',
  desenvolvimentista: 'visionary',
  centrao: 'pragmatic',
  seguranca: 'security_focus',
  herdeiro: 'dynasty',
  evangelico: 'conservative',
  popular: 'charismatic',
  lider: 'charismatic',
  impopular: 'pessimistic',
  orador_populista: 'master_orator',
  populista: 'populist'
};

export function getTraitDefinition(traitKey: string): Trait {
  if (INITIAL_TRAITS[traitKey]) {
    return INITIAL_TRAITS[traitKey];
  }
  const normKey = normalizeTraitId(traitKey);
  const mappedKey = LEGACY_TRAIT_MAP[normKey] || normKey;
  if (INITIAL_TRAITS[mappedKey]) {
    return INITIAL_TRAITS[mappedKey];
  }
  return INITIAL_TRAITS['technocrat'] || {
    id: 'technocrat',
    name: 'Tecno-burocrata',
    category: 'gestao',
    description: `Característica política: ${traitKey}.`,
    statModifiers: { management: 3 },
    extraEffects: {}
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

  traitsList.forEach(raw => {
    const def = getTraitDefinition(raw);
    if (def.statModifiers) {
      Object.entries(def.statModifiers).forEach(([k, v]) => {
        if (typeof v === 'number') {
          const key = k as keyof CharacterStats;
          aggregatedStatModifiers[key] = (aggregatedStatModifiers[key] || 0) + v;
        }
      });
    }

    activeTraits.push({
      id: def.id,
      name: def.name,
      category: def.category as any,
      description: def.description,
      statModifiers: def.statModifiers,
      extraEffects: def.extraEffects,
      icone: def.icon || icons[def.category] || '💡'
    });
  });

  return {
    characterId,
    currentTitleId,
    titleName: titleDef.name,
    traits: traitsList,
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
  if (cargoStr.includes('president')) return TITLE_IDS.TITLE_PRESIDENT;
  if (cargoStr.includes('governador')) return TITLE_IDS.TITLE_GOVERNOR;
  if (cargoStr.includes('senad')) return TITLE_IDS.TITLE_SENATOR;
  if (cargoStr.includes('deputad') || character.partidoId) return TITLE_IDS.TITLE_DEPUTY;
  if (cargoStr.includes('prefeit')) return TITLE_IDS.TITLE_MAYOR;
  if (cargoStr.includes('ministr') || character.pasta) return TITLE_IDS.TITLE_MINISTER;
  if (cargoStr.includes('stf')) return TITLE_IDS.TITLE_STF_JUSTICE;
  if (cargoStr.includes('pgr')) return TITLE_IDS.TITLE_PGR;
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
export function getPoliticianSkills(personagem: any): CharacterStats {
  if (!personagem) {
    return { articulation: 10, management: 10, charisma: 10, integrity: 10, strategy: 10, pragmatism: 10 };
  }

  // 1. Se já possui stats completos em formato de objeto
  if (personagem.stats && typeof personagem.stats === 'object') {
    return {
      articulation: personagem.stats.articulation ?? 10,
      management: personagem.stats.management ?? 10,
      charisma: personagem.stats.charisma ?? 10,
      integrity: personagem.stats.integrity ?? 10,
      strategy: personagem.stats.strategy ?? 10,
      pragmatism: personagem.stats.pragmatism ?? 10,
    };
  }

  // Se os stats estiverem aninhados diretamente no objeto
  if (typeof personagem.articulation === 'number') {
    return {
      articulation: personagem.articulation,
      management: personagem.management ?? 10,
      charisma: personagem.charisma ?? 10,
      integrity: personagem.integrity ?? 10,
      strategy: personagem.strategy ?? 10,
      pragmatism: personagem.pragmatism ?? 10,
    };
  }

  // 2. Caso contrário, gera stats dinâmicos baseados em Idade e nível de Competência/Reputação
  const idade = Number(personagem.idade) || 50;
  
  // Pool global acumulado por idade (0 a 3 pts/ano de carreira pública ativa desde os 25 anos)
  const seed = (personagem.characterId || 42);
  const ptsPerYear = 0.5 + (seed % 9) * 0.25; // Entre 0.5 e 2.5 pts/ano (dentro de 0 a 3)
  const activeYears = Math.max(5, idade - 25);
  let totalPool = Math.round(activeYears * ptsPerYear);

  // Se o objeto possuir uma escala de competência ou reputação, ajusta e expande o pool proporcionalmente
  if (typeof personagem.competencia === 'number') {
    totalPool = Math.max(totalPool, Math.round(30 + (personagem.competencia / 100) * 60));
  } else if (typeof personagem.reputacao === 'number') {
    totalPool = Math.max(totalPool, Math.round(30 + (personagem.reputacao / 100) * 60));
  } else if (typeof personagem.reputacaoMPF === 'number') {
    totalPool = Math.max(totalPool, Math.round(30 + (personagem.reputacaoMPF / 100) * 60));
  } else if (typeof personagem.alinhamentoGoverno === 'number') {
    totalPool = Math.max(totalPool, Math.round(30 + (personagem.alinhamentoGoverno / 100) * 40));
  } else if (typeof personagem.alinhamento === 'number') {
    totalPool = Math.max(totalPool, Math.round(30 + (personagem.alinhamento / 100) * 40));
  }

  // Garante piso mínimo saudável (sem teto máximo de competência)
  totalPool = Math.max(30, totalPool);

  // Distribuição equilibrada do totalPool entre os 6 stats
  const basePoints = Math.floor(totalPool / 6);
  const remainder = totalPool % 6;

  // Viés baseado em cargos e perfis específicos das entidades
  const lowerName = (personagem.nome || '').toLowerCase();
  const isPgr = lowerName.includes('pgr') || (personagem.cargo && personagem.cargo.toLowerCase().includes('pgr'));
  const isStf = (personagem.cargo && personagem.cargo.toLowerCase().includes('stf')) || lowerName.includes('stf') || personagem.indicadoPor;
  const isGovernor = (personagem.cargo && personagem.cargo.toLowerCase().includes('governador')) || personagem.uf || personagem.estado;
  const isMinister = (personagem.cargo && personagem.cargo.toLowerCase().includes('ministro')) || personagem.pasta;

  let bias = { articulation: 0, management: 0, charisma: 0, integrity: 0, strategy: 0, pragmatism: 0 };
  if (isPgr || isStf) {
    bias = { articulation: -1, management: 1, charisma: -2, integrity: 3, strategy: 2, pragmatism: -1 };
  } else if (isGovernor || isMinister) {
    bias = { articulation: 2, management: 2, charisma: 1, integrity: -1, strategy: 1, pragmatism: 1 };
  }

  const getDistributedStat = (statName: keyof CharacterStats, index: number) => {
    const r = (remainder > index) ? 1 : 0;
    const b = bias[statName];
    const varFactor = (seed + index) % 4 - 1; // Variância determinística de -1 a 2
    return Math.max(2, basePoints + r + b + varFactor);
  };

  return {
    articulation: getDistributedStat('articulation', 0),
    management: getDistributedStat('management', 1),
    charisma: getDistributedStat('charisma', 2),
    integrity: getDistributedStat('integrity', 3),
    strategy: getDistributedStat('strategy', 4),
    pragmatism: getDistributedStat('pragmatism', 5),
  };
}

/**
 * Retorna uma lista de IDs de traços válidos com base no perfil e cargo da entidade.
 * Garante fidelidade biográfica imutável para figuras públicas reais e previne recálculos randômicos.
 */
export function getPoliticianDefaultTraits(personagem: any): string[] {
  if (!personagem) return ['pragmatic', 'charismatic'];

  // 1. Garante trava e fidelidade biográfica imutável para figuras públicas reais e conhecidas
  const locked = lockAndEnsurePoliticianTraits(personagem);
  if (locked && locked.length > 0) {
    return locked;
  }

  // 2. Se já possui traits configuradas, mantenha-as de forma imutável (sem recálculo estocástico)
  if (personagem.traits && Array.isArray(personagem.traits) && personagem.traits.length > 0) {
    let list: string[] = [];
    if (typeof personagem.traits[0] === 'string') {
      list = personagem.traits;
    } else {
      list = personagem.traits.map((t: any) => t?.id || t).filter(Boolean);
    }
    if (list.length > 0) {
      personagem.traits = list;
      return list;
    }
  }

  // 3. Fallback de geração determinística estável (apenas para novas entidades não salvas)
  const traitsList: string[] = [];
  const cargoLower = (personagem.cargo || '').toLowerCase();
  const nomeLower = (personagem.nome || '').toLowerCase();
  const seed = (personagem.characterId || Math.abs(String(personagem.nome || 'politico').split('').reduce((acc, char) => acc + char.charCodeAt(0), 0))) % 100;

  // Se for governador ou prefeito, use um conjunto rico e representativo de traços incluindo Tecnico, Conservador, Nacionalista
  if (cargoLower.includes('governador') || cargoLower.includes('prefeito')) {
    // 1. Perfil / Postura (Técnico, Conservador, Nacionalista)
    if (seed % 3 === 0) {
      traitsList.push('technocrat'); // "Tecno-burocrata" / "Técnico"
    } else if (seed % 3 === 1) {
      traitsList.push('conservative'); // "Conservador"
    } else {
      traitsList.push('nationalist'); // "Nacionalista"
    }

    // 2. Traço de Gestão / Articulação
    if (seed % 2 === 0) {
      traitsList.push('pragmatic'); // "Pragmático"
    } else {
      traitsList.push('popular'); // "Popular"
    }
    
    // 3. Traço Adicional por Idade ou Estilo
    const idade = Number(personagem.idade) || 50;
    if (idade > 60) {
      traitsList.push('decano');
    } else if (idade < 45) {
      traitsList.push('outsider');
    } else {
      traitsList.push('negotiator');
    }
  } else {
    // 1. Traço de Profissão
    if (cargoLower.includes('stf') || cargoLower.includes('ministro stf') || cargoLower.includes('pgr') || cargoLower.includes('juiz') || cargoLower.includes('magistrado')) {
      traitsList.push('magistrate');
    } else if (nomeLower.includes('professor') || nomeLower.includes('prof.')) {
      traitsList.push('professor');
    } else if (nomeLower.includes('pastor') || nomeLower.includes('padre') || nomeLower.includes('bispo')) {
      traitsList.push('religious_leader');
    } else if (nomeLower.includes('general') || nomeLower.includes('coronel') || nomeLower.includes('major') || nomeLower.includes('tenente')) {
      traitsList.push('military');
    } else if (cargoLower.includes('prefeito') || cargoLower.includes('governador') || personagem.uf || personagem.estado) {
      traitsList.push('businessman');
    } else {
      traitsList.push('lawyer');
    }

    // 2. Alinhamento Ideológico e Estilo
    const perfil = (personagem.perfil || personagem.perfilPgr || '').toLowerCase();
    if (perfil.includes('conservador') || perfil.includes('rigoroso') || perfil.includes('punibilista')) {
      traitsList.push('conservative');
    } else if (perfil.includes('progressista') || perfil.includes('ativista')) {
      traitsList.push('progressive');
    } else if (perfil.includes('governista') || perfil.includes('independente')) {
      traitsList.push('charismatic');
    } else if (perfil.includes('tecnico') || perfil.includes('garantista')) {
      traitsList.push('honorable');
    } else {
      traitsList.push('pragmatic');
    }

    // 3. Traço adicional de profundidade
    const idade = Number(personagem.idade) || 50;
    if (idade > 62) {
      traitsList.push('decano');
    } else if (idade < 45) {
      traitsList.push('outsider');
    } else {
      traitsList.push('negotiator');
    }
  }

  // Trava os traços no objeto do personagem para garantir persistência e evitar re-rolagens dinâmicas
  personagem.traits = [...traitsList];
  personagem.traitsBiograficos = [...traitsList];

  return traitsList;
}

