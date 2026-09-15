/**
 * Relationship System Data & Initialization Utilities
 * Planalto Simulator / Divergência 2.0
 */

import { InterpersonalRelations, FactionRelations } from '../types/politics';

/**
 * Inicializa a fidelidade partidária e as afinidades pessoais de um deputado/político
 */
export function initializeDeputyRelations(
  deputyId: string | number,
  partyId: string,
  allPoliticianIds: (string | number)[],
  seedString?: string
): InterpersonalRelations {
  // Hash determinístico simples se seedString existir, senão aleatório controlado
  let seedNum = 42;
  if (seedString) {
    for (let i = 0; i < seedString.length; i++) {
      seedNum = (seedNum * 31 + seedString.charCodeAt(i)) % 1000000;
    }
  } else if (typeof deputyId === 'number') {
    seedNum = deputyId;
  } else {
    for (let i = 0; i < deputyId.length; i++) {
      seedNum = (seedNum * 31 + deputyId.charCodeAt(i)) % 1000000;
    }
  }

  // Fidelidade padrão baseada no partido ou aleatória entre 35 e 95
  const baseLoyalty = 50 + (seedNum % 45); // 50 a 94

  const corporateLoyalty = Math.min(100, Math.max(30, 60 + ((seedNum * 7) % 35)));

  const personalAffinities: Record<string, number> = {};
  allPoliticianIds.forEach((pid, idx) => {
    if (pid.toString() === deputyId.toString()) return;
    // Pseudo-random affinity between -80 and +80
    const hashVal = (seedNum + idx * 17) % 161 - 80;
    personalAffinities[pid.toString()] = hashVal;
  });

  return {
    partyLoyalty: Math.min(100, Math.max(0, baseLoyalty)),
    corporateLoyalty,
    personalAffinities
  };
}

/**
 * Inicializa as afinidades entre bancadas/partidos (Faction Affinities)
 */
export function initializePartyRelations(
  partyId: string,
  allPartyIds: string[]
): FactionRelations {
  const factionAffinity: Record<string, number> = {};
  allPartyIds.forEach((pId) => {
    if (pId === partyId) {
      factionAffinity[pId] = 100;
      return;
    }
    // Partidos com proximidade ideológica ganham afinidade positiva inicial, outros neutra/negativa
    let baseAffinity = 0;
    if (partyId === 'PT' || partyId === 'PSOL' || partyId === 'PCdoB') {
      if (['PT', 'PSOL', 'PCdoB', 'REDE'].includes(pId)) baseAffinity = 75;
      else if (['PL', 'NOVO', 'PP'].includes(pId)) baseAffinity = -60;
      else baseAffinity = 10;
    } else if (partyId === 'PL' || partyId === 'NOVO' || partyId === 'PP') {
      if (['PL', 'NOVO', 'PP', 'REPUBLICANOS'].includes(pId)) baseAffinity = 70;
      else if (['PT', 'PSOL', 'PCdoB'].includes(pId)) baseAffinity = -70;
      else baseAffinity = 20;
    } else {
      // Centrão / Moderados
      baseAffinity = 30 + (Math.abs(partyId.length + pId.length) % 30);
    }
    factionAffinity[pId] = baseAffinity;
  });

  return { factionAffinity };
}

/**
 * Retorna lista de aliados chave (afinidade >= 50)
 */
export function getDeputyAllies(
  personalAffinities?: Record<string, number>,
  threshold = 50
): string[] {
  if (!personalAffinities) return [];
  return Object.entries(personalAffinities)
    .filter(([_, score]) => score >= threshold)
    .sort((a, b) => b[1] - a[1])
    .map(([id]) => id);
}

/**
 * Retorna lista de rivais declarados (afinidade <= -50)
 */
export function getDeputyRivals(
  personalAffinities?: Record<string, number>,
  threshold = -50
): string[] {
  if (!personalAffinities) return [];
  return Object.entries(personalAffinities)
    .filter(([_, score]) => score <= threshold)
    .sort((a, b) => a[1] - b[1])
    .map(([id]) => id);
}

/**
 * Classifica o nível de fidelidade partidária e propensão à traição
 */
export function getLoyaltyStatus(loyalty: number): {
  label: string;
  color: string;
  proneToBetrayal: boolean;
  description: string;
} {
  if (loyalty < 40) {
    return {
      label: 'Propenso a Traição',
      color: 'text-rose-400 bg-rose-950/40 border-rose-800/60',
      proneToBetrayal: true,
      description: 'Baixa disciplina partidária. Frequentemente vota contra a bancada por convicção própria ou acordo externo.'
    };
  } else if (loyalty < 70) {
    return {
      label: 'Pragmático / Independente',
      color: 'text-amber-400 bg-amber-950/40 border-amber-800/60',
      proneToBetrayal: false,
      description: 'Avalia a pauta caso a caso. Segue a bancada, mas negocia contrapartidas quando necessário.'
    };
  } else {
    return {
      label: 'Fidelidade Cega à Bancada',
      color: 'text-emerald-400 bg-emerald-950/40 border-emerald-800/60',
      proneToBetrayal: false,
      description: 'Siga rigorosamente a orientação do líder partidário em quase todas as votações no plenário.'
    };
  }
}
