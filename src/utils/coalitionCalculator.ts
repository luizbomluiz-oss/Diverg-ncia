/**
 * Coalition & Voting Support Calculator Engine
 * Planalto Simulator / Divergência 2.0
 */

import { Deputy, Party, LawProject } from '../types';
export { calculateInitialOpinionTowardsPresident } from './relationshipEngine';

/**
 * Calcula o apoio (0 a 100%) de um deputado a uma proposta com base na equação ponderada:
 * - 40% Alinhamento Ideológico da Pauta
 * - 35% Orientação do Líder da Bancada x Fidelidade Partidária (partyLoyalty)
 * - 15% Opinião/Afeição Pessoal com o Autor da Proposta (personalAffinities)
 * - 10% Fisiologismo (Cargos/Emendas liberadas para a bancada)
 */
export function calculateDeputyVoteSupport(
  deputy: Deputy & { partyLoyalty?: number; personalAffinities?: Record<string, number> },
  partyLeader: { id?: string | number; name?: string } | null,
  proposal: LawProject,
  party?: Party,
  fisiologismoBonus = 50 // 0 a 100
): { supportScore: number; willBetray: boolean; voteDecision: 'FAVOR' | 'CONTRA' | 'ABSTENCAO' } {
  // 1. Alinhamento Ideológico (40%)
  // Calculado com base na ideologia do deputado vs impacto/origem da pauta
  let ideologicalScore = 50;
  if (proposal.origem === 'executivo') {
    // Se governo for de esquerda e deputado de direita, menor alinhamento, etc.
    ideologicalScore = 60;
  } else if (proposal.impactoFiscal && proposal.impactoFiscal < 0) {
    // Propostas de austeridade agradam liberais/direita, desagradam esquerda
    ideologicalScore = deputy.ideology === 'direita' || deputy.ideology === 'liberal' ? 80 : 40;
  } else {
    ideologicalScore = 65;
  }

  // 2. Fidelidade Partidária & Orientação do Líder (35%)
  const loyalty = deputy.partyLoyalty ?? deputy.lealdade ?? 70;
  let partyOrientationScore = 70; // Assumindo alinhamento padrão com o partido
  if (party && party.orientacaoBancada === 'OPOSICAO' && proposal.origem === 'executivo') {
    partyOrientationScore = 20; // Bancada de oposição é contrária ao executivo
  } else if (party && party.orientacaoBancada === 'BASE' && proposal.origem === 'executivo') {
    partyOrientationScore = 90; // Base apoia o executivo
  }
  // Ponderação com loyalty do deputado
  const loyaltyFactor = loyalty / 100;
  const weightedPartyScore = partyOrientationScore * loyaltyFactor + 50 * (1 - loyaltyFactor);

  // 3. Opinião Pessoal com o Autor da Proposta (15%)
  let personalAffinityScore = 50;
  if (proposal.autor && deputy.personalAffinities) {
    const authorKey = proposal.autor.toLowerCase();
    // Procurar afinidade com o autor no dicionário
    const foundAffinity = Object.entries(deputy.personalAffinities).find(([k]) => 
      authorKey.includes(k.toLowerCase())
    );
    if (foundAffinity) {
      // foundAffinity[1] varia de -100 a +100. Mapear para 0 a 100
      personalAffinityScore = (foundAffinity[1] + 100) / 2;
    }
  }

  // 4. Fisiologismo / Emendas / Cargos (10%)
  const fisiologismoScore = Math.min(100, Math.max(0, fisiologismoBonus));

  // Equação ponderada final
  const totalScore = 
    (ideologicalScore * 0.40) +
    (weightedPartyScore * 0.35) +
    (personalAffinityScore * 0.15) +
    (fisiologismoScore * 0.10);

  // Mecânica de Traição Interna:
  // Se fidelidade < 40 e houver divergência forte entre convicção pessoal e orientação da bancada
  const willBetray = loyalty < 40 && Math.abs(ideologicalScore - partyOrientationScore) > 40;

  let voteDecision: 'FAVOR' | 'CONTRA' | 'ABSTENCAO' = 'ABSTENCAO';
  if (totalScore >= 55) {
    voteDecision = 'FAVOR';
  } else if (totalScore <= 40) {
    voteDecision = 'CONTRA';
  } else {
    voteDecision = 'ABSTENCAO';
  }

  return {
    supportScore: Math.round(totalScore),
    willBetray,
    voteDecision
  };
}

/**
 * Calcula o apoio consolidado de um bloco partidário em negociação com o Líder da Bancada
 */
export function calculatePartyBlockSupport(
  party: Party,
  deputies: Deputy[],
  proposal: LawProject,
  concessionEmendasBi: number // Emendas/recursos liberados
): {
  guaranteedVotes: number;
  totalDeputies: number;
  betrayalRiskRate: number;
  agreementSummary: string;
} {
  const partyDeputies = deputies.filter(d => d.partidoId === party.id || d.partido === party.sigla);
  const totalDeputies = partyDeputies.length || party.deputados || 10;
  
  // Média de fidelidade do partido
  const avgLoyalty = partyDeputies.reduce((acc, d) => acc + ((d as any).partyLoyalty ?? d.lealdade ?? 70), 0) / totalDeputies;
  
  // Fisiologismo baseado nas emendas negociadas (ex: 5 Bi = 50% bônus, 10 Bi = 100%)
  const fisiologismoBonus = Math.min(100, (concessionEmendasBi / 10) * 100);

  let favorableCount = 0;
  let betrayalsCount = 0;

  partyDeputies.forEach(dep => {
    const res = calculateDeputyVoteSupport(dep, null, proposal, party, fisiologismoBonus);
    if (res.voteDecision === 'FAVOR') {
      favorableCount++;
    }
    if (res.willBetray) {
      betrayalsCount++;
    }
  });

  // Se nenhum deputado detalhado foi encontrado, estimar proporcionalmente
  if (partyDeputies.length === 0) {
    const baseSupportPct = (party.lealdade || 60) + (concessionEmendasBi * 2);
    favorableCount = Math.round((Math.min(100, Math.max(10, baseSupportPct)) / 100) * totalDeputies);
  }

  const betrayalRiskRate = Math.round((betrayalsCount / totalDeputies) * 100);

  let agreementSummary = `O líder ${party.liderBancada || 'da bancada'} sinalizou apoio de ${favorableCount} dos ${totalDeputies} parlamentares.`;
  if (concessionEmendasBi > 0) {
    agreementSummary += ` A liberação de R$ ${concessionEmendasBi.toFixed(1)} Bi em emendas reduziu a resistência interna.`;
  }
  if (betrayalRiskRate > 25) {
    agreementSummary += ` Atenção: Risco elevado de traição de dissidentes (${betrayalRiskRate}%).`;
  }

  return {
    guaranteedVotes: Math.min(totalDeputies, Math.max(0, favorableCount)),
    totalDeputies,
    betrayalRiskRate,
    agreementSummary
  };
}
