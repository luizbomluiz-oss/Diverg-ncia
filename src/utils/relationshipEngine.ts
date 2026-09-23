/**
 * Universal Relationship Engine & Cross-Entity Affinities
 * Planalto Simulator / Divergência 2.0
 */

import { InterpersonalRelations, FactionRelations } from '../types/politics';
import { ANTAGONISTIC_TRAIT_PAIRS, TRAIT_ANTAGONISM } from '../data/traitsData';
import { calculateAntagonisticTraitsPenalty } from './opinionEvaluator';

const IDEOLOGY_SPECTRUM_MAP: Record<string, number> = {
  extrema_esquerda: 1,
  esquerda: 1,
  social_democrata: 2,
  centro_esquerda: 2,
  ecologista: 2,
  centro: 3,
  independente: 3,
  centro_direita: 4,
  liberal: 4,
  conservador: 5,
  direita: 5,
  extrema_direita: 5,
  libertario: 5,
  nacionalista: 4
};

function getIdeologySpectrum(ideologyStr?: string): number {
  if (!ideologyStr) return 3;
  const norm = ideologyStr.toLowerCase().trim();
  return IDEOLOGY_SPECTRUM_MAP[norm] || 3;
}

function getPoliticianTraitIds(politician: any): string[] {
  if (!politician) return [];
  const rawTraits = politician.traits || politician.caracteristicas || [];
  return rawTraits.map((t: any) => {
    if (typeof t === 'string') return t.toLowerCase().trim().replace(/[- ]/g, '_');
    if (t && typeof t === 'object' && t.id) return String(t.id).toLowerCase().trim().replace(/[- ]/g, '_');
    return '';
  }).filter(Boolean);
}

function formatTraitName(traitId: string): string {
  const clean = traitId.replace(/_/g, ' ');
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}

export function calculateInitialOpinionTowardsPresident(
  deputy: any,
  president: any
): { opinion: number; stanceLabel: string; breakdown: string[] } {
  let score = 0;
  const breakdown: string[] = [];

  // 1. Alinhamento Ideológico
  const presIdeology = president?.ideologia || 'centro';
  const depIdeology = deputy?.ideology || deputy?.ideologia || 'centro';
  const presSpec = getIdeologySpectrum(presIdeology);
  const depSpec = getIdeologySpectrum(depIdeology);
  const dist = Math.abs(presSpec - depSpec);

  if (dist === 0) {
    score += 30;
    breakdown.push(`+30 Alinhamento Ideológico Direto (Mesma Ideologia: ${presIdeology})`);
  } else if (dist === 1) {
    score += 10;
    breakdown.push(`+10 Proximidade Ideológica Moderada (Ideologia Adjacente)`);
  } else if (dist === 2) {
    breakdown.push(`+0 Posicionamento Ideológico de Centro / Neutro`);
  } else {
    score -= 40;
    breakdown.push(`-40 Divergência Ideológica Severa (Espectro Oposto)`);
  }

  // 2. Verificação Prioritária de Traços Antagônicos & Sinergias
  const depTraits = getPoliticianTraitIds(deputy);
  const presTraits = getPoliticianTraitIds(president);

  const antagonistConflict = calculateAntagonisticTraitsPenalty(depTraits, presTraits);
  const antagonisticConflictScore = antagonistConflict.score;

  // Aplicação do atrito acumulado
  score += antagonisticConflictScore;
  for (const detail of antagonistConflict.details) {
    breakdown.push(`${detail.penalty} por ${detail.label}`);
  }

  // Sinergia de Traits (+15 por traço em comum ou complementar)
  depTraits.forEach(depT => {
    presTraits.forEach(presT => {
      if (depT === presT) {
        score += 15;
        breakdown.push(`+15 por Sinergia / Traço em Comum (${formatTraitName(depT)})`);
      }
    });
  });

  // Penalidade Traço Dedo-duro (-50 Opinião Geral)
  if (depTraits.some(t => t === 'dedo_duro' || t === 'dedoduro' || t === 'delator')) {
    score -= 50;
    breakdown.push(`-50 por Traço Dedo-duro (Delator Premiado da PGR)`);
  }

  // Clamp entre -100 e +100
  let opinion = Math.min(100, Math.max(-100, score));

  // Trava de coerência ideológica (Soberania do Conflito Cultural/Econômico)
  if (antagonisticConflictScore <= -40) {
    opinion = Math.min(opinion, -15); // Força status Opositor Crítico ou Inimigo
    breakdown.push(`[!] Trava Ideológica: Repulsa Visceral por Traços Antagônicos (Teto máximo: -15)`);
  } else if (antagonisticConflictScore <= -25) {
    opinion = Math.min(opinion, 5); // No máximo neutro/cético
    breakdown.push(`[!] Trava Ideológica: Atrito Significativo de Princípios (Teto máximo: +5)`);
  }

  // Eliminar qualquer fallback que zere a opinião (opinion = 0)
  if (opinion === 0) {
    opinion = 5;
    breakdown.push(`+5 por Acomodação Institucional Padrão`);
  }

  // Classificação em 4 categorias explícitas
  let stanceLabel = 'Independente / Fisiológico';
  if (opinion >= 40) {
    stanceLabel = 'Base Governo / Leal';
  } else if (opinion >= 10) {
    stanceLabel = 'Independente / Fisiológico';
  } else if (opinion >= -30) {
    stanceLabel = 'Oposição Moderada';
  } else {
    stanceLabel = 'Oposição Radical / Antagônica';
  }

  return {
    opinion,
    stanceLabel,
    breakdown
  };
}

export function initializeEntityRelations(
  entityId: string | number,
  allEntityIds: (string | number)[],
  seedString?: string
): InterpersonalRelations {
  let seedNum = 42;
  const idStr = entityId.toString();
  if (seedString) {
    for (let i = 0; i < seedString.length; i++) {
      seedNum = (seedNum * 31 + seedString.charCodeAt(i)) % 1000000;
    }
  } else {
    for (let i = 0; i < idStr.length; i++) {
      seedNum = (seedNum * 31 + idStr.charCodeAt(i)) % 1000000;
    }
  }

  const partyLoyalty = Math.min(100, Math.max(20, 50 + (seedNum % 45)));
  const corporateLoyalty = Math.min(100, Math.max(30, 60 + ((seedNum * 7) % 35)));

  const personalAffinities: Record<string, number> = {};
  allEntityIds.forEach((pid, idx) => {
    if (pid.toString() === idStr) return;
    const hashVal = (seedNum + idx * 37) % 161 - 80;
    personalAffinities[pid.toString()] = hashVal;
  });

  return {
    partyLoyalty,
    corporateLoyalty,
    personalAffinities
  };
}

export function getEntityAllies(personalAffinities?: Record<string, number>, threshold = 40): string[] {
  if (!personalAffinities) return [];
  return Object.entries(personalAffinities)
    .filter(([_, score]) => Number(score) >= threshold)
    .sort((a, b) => Number(b[1]) - Number(a[1]))
    .map(([id]) => id);
}

export function getEntityRivals(personalAffinities?: Record<string, number>, threshold = -40): string[] {
  if (!personalAffinities) return [];
  return Object.entries(personalAffinities)
    .filter(([_, score]) => Number(score) <= threshold)
    .sort((a, b) => Number(a[1]) - Number(b[1]))
    .map(([id]) => id);
}
