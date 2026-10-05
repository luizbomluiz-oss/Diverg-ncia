/**
 * Dicionário Imutável de Traços Biográficos Fixos de Figuras Políticas Reais
 * Divergência 2.0 / Planalto Simulator
 * 
 * Separação rigorosa entre:
 * 1. Traços Biográficos (Fixos): Origem, profissão, formação e histórico irrevogável (ex: Ex-Presidente, Sindicalista, Engenheiro Militar, Magistrado).
 * 2. Traços Dinâmicos (De Governo): Adquiridos durante o mandato mediante decisões políticas (ex: Austero, Gastador, Autoritário, Conciliador).
 */

import { PRESET_CHARACTER_IDS } from '../types/politician';

export interface BiographicProfile {
  characterId?: number;
  id?: string;
  name: string;
  aliases?: string[];
  fixedBiographicTraits: string[];
}

/**
 * Traços inerentemente biográficos / de origem / de profissão / de histórico de carreira.
 * Estes traços NUNCA devem ser substituídos ou removidos dinamicamente durante uma partida.
 */
export const BIOGRAPHIC_TRAIT_IDS = new Set<string>([
  'ex_president',
  'ex_governor',
  'ex_deputy',
  'sindicalista',
  'engenheiro_militar',
  'military',
  'magistrate',
  'ex_magistrado',
  'lawyer',
  'doctor',
  'professor',
  'businessman',
  'ruralist',
  'religious_leader',
  'coronel',
  'dynasty',
  'outsider',
  'infraestruturista'
]);

/**
 * Traços dinâmicos de governo / mandato / comportamento político adquirido.
 */
export const DYNAMIC_GOVERNANCE_TRAIT_IDS = new Set<string>([
  'austerity_focused',
  'spendthrift',
  'autoritario',
  'centralizer',
  'conciliator',
  'inflexible',
  'radical',
  'pragmatic',
  'visionary',
  'nationalist',
  'diplomat',
  'populist',
  'master_orator',
  'charismatic',
  'security_focus',
  'anti_corruption',
  'corruptible',
  'technocrat',
  'decano',
  'negotiator'
]);

/**
 * Avalia se um traço é biográfico (imutável).
 */
export function isBiographicTrait(traitId: string | any): boolean {
  if (!traitId) return false;
  const idStr = typeof traitId === 'string' ? traitId : (traitId?.id ? String(traitId.id) : String(traitId));
  const clean = idStr.toLowerCase().trim().replace(/[^a-z0-9_]/g, '_');
  return BIOGRAPHIC_TRAIT_IDS.has(clean) || 
         BIOGRAPHIC_TRAIT_IDS.has(idStr) ||
         clean.startsWith('ex_') ||
         clean === 'sindicalista' ||
         clean === 'engenheiro_militar';
}

/**
 * Base autoritativa estática de figuras públicas reais do Brasil.
 */
export const BIOGRAPHIC_TRAITS_REGISTRY: Record<string, string[]> = {
  // --- PRESIDENTES E EX-PRESIDENTES ---
  [`char_${PRESET_CHARACTER_IDS.LULA}`]: ['ex_president', 'sindicalista', 'populist', 'charismatic', 'master_orator'],
  [`char_${PRESET_CHARACTER_IDS.BOLSONARO}`]: ['lawyer', 'dynasty', 'security_focus', 'conservative'],
  [`char_${PRESET_CHARACTER_IDS.JAIR_BOLSONARO}`]: ['ex_president', 'military', 'conservative', 'security_focus', 'populist'],
  [`char_${PRESET_CHARACTER_IDS.TEMER}`]: ['ex_president', 'lawyer', 'diplomat', 'conciliator'],
  [`char_${PRESET_CHARACTER_IDS.DILMA}`]: ['ex_president', 'technocrat', 'inflexible'],
  [`char_${PRESET_CHARACTER_IDS.FHC}`]: ['ex_president', 'professor', 'diplomat', 'technocrat'],
  [`char_${PRESET_CHARACTER_IDS.CIRO_GOMES}`]: ['lawyer', 'master_orator', 'inflexible', 'nationalist'],
  [`char_${PRESET_CHARACTER_IDS.ALCKMIN}`]: ['doctor', 'technocrat', 'conciliator'],
  [`char_${PRESET_CHARACTER_IDS.MARCAL}`]: ['outsider', 'populist', 'master_orator', 'businessman'],
  [`char_${PRESET_CHARACTER_IDS.ZEMA}`]: ['businessman', 'austerity_focused', 'technocrat'],
  [`char_${PRESET_CHARACTER_IDS.CAIADO}`]: ['doctor', 'ruralist', 'conservative', 'coronel'],
  [`char_${PRESET_CHARACTER_IDS.RENAN_SANTOS}`]: ['outsider', 'radical', 'pragmatic'],
  [`char_${PRESET_CHARACTER_IDS.CURY}`]: ['doctor', 'professor', 'visionary', 'diplomat'],
  [`char_${PRESET_CHARACTER_IDS.SAMARA_MARTINS}`]: ['sindicalista', 'outsider', 'radical', 'popular'],

  // --- PODER LEGISLATIVO E JUDICIÁRIO ---
  [`char_${PRESET_CHARACTER_IDS.PACHECO}`]: ['lawyer', 'diplomat', 'conciliator'],
  [`char_${PRESET_CHARACTER_IDS.LIRA}`]: ['ruralist', 'coronel', 'pragmatic', 'centralizer'],
  [`char_${PRESET_CHARACTER_IDS.BARROSO}`]: ['lawyer', 'professor', 'diplomat'],
  [`char_${PRESET_CHARACTER_IDS.MORAES}`]: ['magistrate', 'lawyer', 'professor', 'inflexible'],
  [`char_${PRESET_CHARACTER_IDS.GONET}`]: ['lawyer', 'professor', 'technocrat'],

  // --- GOVERNADORES REAIS DO BRASIL (Por ID federativo) ---
  'gov-sp': ['engenheiro_militar', 'infraestruturista', 'technocrat', 'conservative', 'meritocratic'],
  'gov-rj': ['lawyer', 'conservative', 'security_focus', 'anti_establishment'],
  'gov-mg': ['businessman', 'austerity_focused', 'meritocratic', 'liberal', 'anarcho_capitalist', 'fiscal_hawk'],
  'gov-es': ['technocrat', 'conciliator', 'pragmatic'],
  'gov-rs': ['lawyer', 'technocrat', 'conciliator', 'meritocratic', 'liberal'],
  'gov-pr': ['businessman', 'dynasty', 'popular', 'conservative', 'ruralist'],
  'gov-sc': ['lawyer', 'conservative', 'anti_establishment', 'meritocratic', 'ruralist'],
  'gov-ba': ['professor', 'ruralist', 'pragmatic'],
  'gov-pe': ['magistrate', 'lawyer', 'technocrat', 'institutionalist'],
  'gov-ce': ['lawyer', 'sindicalista', 'progressive'],
  'gov-ma': ['technocrat', 'conciliator', 'coronel'],
  'gov-pb': ['technocrat', 'infraestruturista'],
  'gov-rn': ['professor', 'sindicalista', 'progressive'],
  'gov-al': ['ruralist', 'dynasty', 'pragmatic'],
  'gov-pi': ['professor', 'technocrat', 'austerity_focused'],
  'gov-se': ['businessman', 'dynasty', 'pragmatic'],
  'gov-go': ['doctor', 'ruralist', 'conservative', 'coronel', 'anti_establishment'],
  'gov-mt': ['businessman', 'infraestruturista', 'technocrat', 'meritocratic', 'fiscal_hawk', 'ruralist', 'liberal'],
  'gov-ms': ['ruralist', 'technocrat', 'businessman', 'meritocratic', 'conservative'],
  'gov-df': ['lawyer', 'businessman', 'pragmatic'],
  'gov-pa': ['dynasty', 'popular', 'pragmatic'],
  'gov-am': ['popular', 'charismatic', 'pragmatic', 'conservative'],
  'gov-ro': ['military', 'conservative', 'security_focus', 'anti_establishment'],
  'gov-to': ['coronel', 'pragmatic', 'popular'],
  'gov-ac': ['dynasty', 'infraestruturista', 'businessman', 'conservative'],
  'gov-ap': ['professor', 'progressive', 'pragmatic'],
  'gov-rr': ['ruralist', 'businessman', 'conservative', 'meritocratic', 'anti_establishment']
};

/**
 * Padrões de casamento por nome para figuras políticas centrais.
 */
export const NAME_TO_BIOGRAPHIC_MAP: Array<{ regex: RegExp; traits: string[] }> = [
  {
    regex: /\b(lula|luiz inacio|inacio lula)\b/i,
    traits: ['ex_president', 'sindicalista', 'populist', 'charismatic', 'master_orator']
  },
  {
    regex: /\b(tarcisio|tarcisio de freitas|tarcisio da freitas)\b/i,
    traits: ['engenheiro_militar', 'infraestruturista', 'technocrat', 'conservative', 'meritocratic']
  },
  {
    regex: /\b(jair bolsonaro|capitao bolsonaro)\b/i,
    traits: ['ex_president', 'military', 'conservative', 'security_focus', 'populist']
  },
  {
    regex: /\b(flavio bolsonaro)\b/i,
    traits: ['lawyer', 'dynasty', 'security_focus', 'conservative']
  },
  {
    regex: /\b(zema|romeu zema|zemazinho)\b/i,
    traits: ['businessman', 'austerity_focused', 'meritocratic', 'liberal', 'anarcho_capitalist', 'fiscal_hawk']
  },
  {
    regex: /\b(marcal|pablo marcal)\b/i,
    traits: ['outsider', 'populist', 'master_orator', 'businessman']
  },
  {
    regex: /\b(caiado|ronaldo caiado|caiadao)\b/i,
    traits: ['doctor', 'ruralist', 'conservative', 'coronel']
  },
  {
    regex: /\b(renan santos)\b/i,
    traits: ['outsider', 'radical', 'pragmatic']
  },
  {
    regex: /\b(cury|augusto cury)\b/i,
    traits: ['doctor', 'professor', 'visionary', 'diplomat']
  },
  {
    regex: /\b(samara martins)\b/i,
    traits: ['sindicalista', 'outsider', 'radical', 'popular']
  },
  {
    regex: /\b(temer|michel temer)\b/i,
    traits: ['ex_president', 'lawyer', 'diplomat', 'conciliator']
  },
  {
    regex: /\b(dilma|dilma rousseff)\b/i,
    traits: ['ex_president', 'technocrat', 'inflexible']
  },
  {
    regex: /\b(fhc|fernando henrique)\b/i,
    traits: ['ex_president', 'professor', 'diplomat', 'technocrat']
  },
  {
    regex: /\b(ciro gomes)\b/i,
    traits: ['lawyer', 'master_orator', 'inflexible', 'nationalist']
  },
  {
    regex: /\b(alckmin|geraldo alckmin)\b/i,
    traits: ['doctor', 'technocrat', 'conciliator']
  },
  {
    regex: /\b(pacheco|rodrigo pacheco)\b/i,
    traits: ['lawyer', 'diplomat', 'conciliator']
  },
  {
    regex: /\b(lira|arthur lira)\b/i,
    traits: ['ruralist', 'coronel', 'pragmatic', 'centralizer']
  },
  {
    regex: /\b(barroso|luis roberto barroso)\b/i,
    traits: ['lawyer', 'professor', 'diplomat']
  },
  {
    regex: /\b(moraes|alexandre de moraes)\b/i,
    traits: ['magistrate', 'lawyer', 'professor', 'inflexible']
  },
  {
    regex: /\b(gonet|paulo gonet)\b/i,
    traits: ['lawyer', 'professor', 'technocrat']
  },
  {
    regex: /\b(haddad|fernando haddad)\b/i,
    traits: ['professor', 'lawyer', 'technocrat', 'conciliator']
  },
  {
    regex: /\b(tebet|simone tebet)\b/i,
    traits: ['professor', 'lawyer', 'technocrat']
  },
  {
    regex: /\b(dino|flavio dino)\b/i,
    traits: ['magistrate', 'professor', 'lawyer', 'master_orator']
  },
  {
    regex: /\b(moro|sergio moro)\b/i,
    traits: ['magistrate', 'lawyer', 'anti_corruption']
  },
  {
    regex: /\b(boulos|guilherme boulos)\b/i,
    traits: ['sindicalista', 'populist', 'master_orator']
  },
  {
    regex: /\b(marina silva)\b/i,
    traits: ['sindicalista', 'visionary', 'popular']
  },
  {
    regex: /\b(claudio castro|claudio castrista)\b/i,
    traits: ['lawyer', 'conservative', 'security_focus', 'anti_establishment']
  },
  {
    regex: /\b(eduardo leite|eduardo leitinho)\b/i,
    traits: ['lawyer', 'technocrat', 'conciliator', 'meritocratic', 'liberal']
  },
  {
    regex: /\b(ratinho junior|ratinho juniores)\b/i,
    traits: ['businessman', 'dynasty', 'popular', 'conservative', 'ruralist']
  },
  {
    regex: /\b(casagrande|renato casagrande|casagrandao)\b/i,
    traits: ['technocrat', 'conciliator', 'pragmatic']
  },
  {
    regex: /\b(raquel lyra|raquel lira)\b/i,
    traits: ['magistrate', 'lawyer', 'technocrat', 'institutionalist']
  },
  {
    regex: /\b(jeronimo rodrigues)\b/i,
    traits: ['professor', 'ruralist', 'pragmatic']
  },
  {
    regex: /\b(elmano de freitas)\b/i,
    traits: ['lawyer', 'sindicalista', 'progressive']
  },
  {
    regex: /\b(fatima bezerra)\b/i,
    traits: ['professor', 'sindicalista', 'progressive']
  },
  {
    regex: /\b(joao azevedo)\b/i,
    traits: ['technocrat', 'infraestruturista']
  },
  {
    regex: /\b(helder barbalho)\b/i,
    traits: ['dynasty', 'popular', 'pragmatic']
  },
  {
    regex: /\b(wilson lima)\b/i,
    traits: ['popular', 'charismatic', 'pragmatic', 'conservative']
  },
  {
    regex: /\b(coronel marcos rocha|marcos rocha)\b/i,
    traits: ['military', 'conservative', 'security_focus', 'anti_establishment']
  },
  {
    regex: /\b(wanderlei barbosa)\b/i,
    traits: ['coronel', 'pragmatic', 'popular']
  },
  {
    regex: /\b(gladson cameli)\b/i,
    traits: ['dynasty', 'infraestruturista', 'businessman', 'conservative']
  },
  {
    regex: /\b(clecio luis)\b/i,
    traits: ['professor', 'progressive', 'pragmatic']
  },
  {
    regex: /\b(antonio denarium)\b/i,
    traits: ['ruralist', 'businessman', 'conservative', 'meritocratic', 'anti_establishment']
  },
  {
    regex: /\b(mauro mendes)\b/i,
    traits: ['businessman', 'infraestruturista', 'technocrat', 'meritocratic', 'fiscal_hawk', 'ruralist', 'liberal']
  },
  {
    regex: /\b(eduardo riedel)\b/i,
    traits: ['ruralist', 'technocrat', 'businessman', 'meritocratic', 'conservative']
  },
  {
    regex: /\b(ibaneis rocha)\b/i,
    traits: ['lawyer', 'businessman', 'pragmatic']
  },
  {
    regex: /\b(jorginho mello)\b/i,
    traits: ['lawyer', 'conservative', 'anti_establishment', 'meritocratic', 'ruralist']
  },
  {
    regex: /\b(rafael fonteles)\b/i,
    traits: ['professor', 'technocrat', 'austerity_focused']
  },
  {
    regex: /\b(fabio mitidieri)\b/i,
    traits: ['businessman', 'dynasty', 'pragmatic']
  },
  {
    regex: /\b(carlos brandao)\b/i,
    traits: ['technocrat', 'conciliator', 'coronel']
  },
  {
    regex: /\b(paulo dantas)\b/i,
    traits: ['ruralist', 'dynasty', 'pragmatic']
  }
];

/**
 * Consulta a base de traços biográficos fixos para um político por id, characterId ou nome.
 */
export function getBiographicTraitsForPolitician(
  characterId?: number,
  id?: string | number,
  name?: string
): string[] | null {
  // 1. Busca por numeric characterId
  if (characterId && BIOGRAPHIC_TRAITS_REGISTRY[`char_${characterId}`]) {
    return [...BIOGRAPHIC_TRAITS_REGISTRY[`char_${characterId}`]];
  }

  // 2. Busca por ID textual (ex: gov-sp, gov-rj)
  if (id !== undefined && id !== null) {
    const idStr = String(id).toLowerCase();
    if (BIOGRAPHIC_TRAITS_REGISTRY[idStr]) {
      return [...BIOGRAPHIC_TRAITS_REGISTRY[idStr]];
    }
  }

  // 3. Busca por casamento de nome
  if (name && typeof name === 'string') {
    const cleanName = name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    for (const entry of NAME_TO_BIOGRAPHIC_MAP) {
      if (entry.regex.test(cleanName)) {
        return [...entry.traits];
      }
    }
  }

  return null;
}

/**
 * Trava e sanitiza os traços de um político garantindo que:
 * 1. Se for uma figura real/conhecida, recebe EXATAMENTE seus traços biográficos fixos.
 * 2. Traços biográficos NUNCA são substituídos por traços dinâmicos.
 * 3. Traços dinâmicos de governo são mantidos e acumulados separadamente.
 * 4. Para personagens gerados aleatoriamente (prefeitos, suplentes), se já possuem traços, NÃO são recalculados.
 */
import { normalizeTraitId } from '../utils/traitEvaluator';

export function lockAndEnsurePoliticianTraits(personagem: any): string[] {
  if (!personagem) return ['pragmatic', 'charismatic'];

  const biographicPreset = getBiographicTraitsForPolitician(
    personagem.characterId,
    personagem.id,
    personagem.nome || personagem.name
  );

  if (biographicPreset && biographicPreset.length > 0) {
    // É uma figura pública conhecida!
    const normalizedBio = Array.from(new Set(biographicPreset.map(t => normalizeTraitId(t)).filter(Boolean)));
    personagem.traitsBiograficos = normalizedBio;

    // Preserva quaisquer traços dinâmicos já adquiridos
    const existingTraits: string[] = Array.isArray(personagem.traits)
      ? personagem.traits.map((t: any) => normalizeTraitId(typeof t === 'string' ? t : t?.id)).filter(Boolean)
      : [];

    const existingDynamic = existingTraits.filter(t => !normalizedBio.includes(t) && !isBiographicTrait(t));
    personagem.traitsDinamicos = Array.isArray(personagem.traitsDinamicos)
      ? Array.from(new Set(personagem.traitsDinamicos.map(t => normalizeTraitId(t)).concat(existingDynamic)))
      : existingDynamic;

    const merged = Array.from(new Set([...personagem.traitsBiograficos, ...personagem.traitsDinamicos]));
    personagem.traits = merged;
    return merged;
  }

  // Se já possui traits configuradas e não vazias, mantenha-as de forma imutável e deduplicadas!
  if (Array.isArray(personagem.traits) && personagem.traits.length > 0) {
    const cleanList = Array.from(new Set(personagem.traits.map((t: any) => normalizeTraitId(typeof t === 'string' ? t : t?.id)).filter(Boolean))) as string[];
    if (cleanList.length > 0) {
      personagem.traits = cleanList;
      return cleanList;
    }
  }

  return [];
}

/**
 * Adiciona um traço dinâmico de mandato ao político sem violar sua biografia.
 */
export function addDynamicMandateTrait(personagem: any, dynamicTraitId: string): string[] {
  if (!personagem || !dynamicTraitId) return personagem?.traits || [];

  if (!Array.isArray(personagem.traitsDinamicos)) {
    personagem.traitsDinamicos = [];
  }

  if (!personagem.traitsDinamicos.includes(dynamicTraitId)) {
    personagem.traitsDinamicos.push(dynamicTraitId);
  }

  if (!Array.isArray(personagem.traits)) {
    personagem.traits = [];
  }

  if (!personagem.traits.includes(dynamicTraitId)) {
    personagem.traits.push(dynamicTraitId);
  }

  return personagem.traits;
}
