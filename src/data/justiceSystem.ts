/**
 * Universal Justice System & PGR-STF Interaction Engine
 * Planalto Simulator / Divergência 2.0
 */

import { STFJustice } from '../types';

export interface PGRInvestigationRuleResult {
  shouldInvestigate: boolean;
  shelved: boolean;
  reason: string;
  politicalCost: number;
}

/**
 * 2. Impacto na Atuação do PGR (Procurador-Geral da República)
 * Avalia se o PGR abre inquérito ou denúncia contra um alvo com base em afinidade e evidências.
 */
export function shouldPGRInvestigate(
  pgr: { id?: string | number; personalAffinities?: Record<string, number>; corporateLoyalty?: number; perfil?: string },
  target: { id?: string | number; nome?: string; name?: string },
  evidenceLevel: number // 0 to 100
): PGRInvestigationRuleResult {
  const targetId = target?.id?.toString() || '';
  const affinities = pgr?.personalAffinities || {};
  const affinityWithTarget = affinities[targetId] ?? 0;
  const corporateLoyalty = pgr?.corporateLoyalty ?? 70;

  let requiredEvidence = 60; // Padrão neutro
  let shelved = false;
  let reason = '';
  let politicalCost = 0;

  // Alta Afinidade (+40 a +100): PGR engaveta ou protela, exigindo provas altíssimas (> 85)
  if (affinityWithTarget >= 40) {
    requiredEvidence = 88;
    if (evidenceLevel < requiredEvidence) {
      shelved = true;
      reason = `O PGR arquivou/engavetou preliminarmente a investigação contra ${target.nome || target.name || 'o aliado'} devido ao forte alinhamento político e pessoal (Afinidade: +${affinityWithTarget}).`;
      if (evidenceLevel >= 70) {
        // Custo político por engavetar crime grave
        politicalCost = 15;
      }
    } else {
      reason = `Evidências avassaladoras (${evidenceLevel}/100) superaram a alta afinidade do PGR com o investigado. Inquérito aberto.`;
    }
  } 
  // Baixa Afinidade / Rivalidade (-100 a -20): PGR prioriza denúncia mesmo com provas médias
  else if (affinityWithTarget <= -20) {
    requiredEvidence = 35;
    if (evidenceLevel >= requiredEvidence) {
      shelved = false;
      reason = `Rivalidade acentuada (Afinidade: ${affinityWithTarget}). PGR agiu com celeridade e prioridade máxima na abertura do inquérito contra ${target.nome || target.name || 'o alvo'}.`;
    } else {
      shelved = true;
      reason = `Mesmo com animosidade, o patamar probatório (${evidenceLevel}/100) ficou abaixo do mínimo legal.`;
    }
  } 
  // Afinidade Neutra
  else {
    requiredEvidence = 60;
    shelved = evidenceLevel < requiredEvidence;
    reason = shelved
      ? `Investigação arquivada por insuficiência de provas materiais (${evidenceLevel}/100 vs mínimo ${requiredEvidence}).`
      : `Inquérito formal instaurado pelo MPF conforme rigor técnico padrão.`;
  }

  return {
    shouldInvestigate: !shelved,
    shelved,
    reason,
    politicalCost
  };
}

/**
 * 3. Impacto nos Julgamentos do STF (Supremo Tribunal Federal)
 * Avalia o voto de um Ministro do STF em cassações, prisões ou habeas corpus:
 * - 40% Garantismo vs Punitivismo (Perfil ideológico do Ministro)
 * - 35% Afinidade Pessoal com o Réu (personalAffinities)
 * - 25% Gravidade do Crime / Nível de Provas
 */
export function calculateSTFDefendantVote(
  just: STFJustice & { personalAffinities?: Record<string, number> },
  defendant: { id?: string | number; nome?: string; name?: string },
  evidenceLevel: number, // 0 to 100
  crimeSeverity: number // 0 to 100
): {
  voto: 'favoravel_reu' | 'condenatorio';
  score: number; // 0 to 100 (higher = more condemnatory)
  justificativa: string;
} {
  const defId = defendant?.id?.toString() || '';
  const affinities = just.personalAffinities || {};
  const affinityWithDef = affinities[defId] ?? 0; // -100 to +100

  // 1. Perfil Ideológico (40%): garantista vota favorável ao réu (-), punibilista/rigoroso vota condenatório (+)
  let perfilScore = 50;
  const perfil = (just.perfil || '').toLowerCase();
  if (perfil.includes('garantista')) perfilScore = 20;
  else if (perfil.includes('punibilista') || perfil.includes('rigoroso') || perfil.includes('ativista')) perfilScore = 85;
  else if (perfil.includes('governista')) perfilScore = 60;
  else perfilScore = 50;

  // 2. Afinidade Pessoal (35%): se afinidade é alta (+50), reduz chance de condenação; se baixa (-50), aumenta
  const affinityScore = 50 - (affinityWithDef / 2);

  // 3. Gravidade do Crime e Provas (25%)
  const crimeAndEvidenceScore = (crimeSeverity * 0.5 + evidenceLevel * 0.5);

  const finalScore = (perfilScore * 0.40) + (affinityScore * 0.35) + (crimeAndEvidenceScore * 0.25);
  const condenatorio = finalScore >= 52;

  let justificativa = '';
  if (condenatorio) {
    justificativa = `Ministro ${just.nome} votou pela condenação / cassação (Score: ${Math.round(finalScore)}/100). Pesou o perfil institucional (${just.perfil}) e os elementos probatórios.`;
  } else {
    justificativa = `Ministro ${just.nome} votou favorável ao réu / habeas corpus (Score: ${Math.round(finalScore)}/100). Destacou garantias constitucionais e laços de proximidade/avaliação restritiva.`;
  }

  return {
    voto: condenatorio ? 'condenatorio' : 'favoravel_reu',
    score: Math.round(finalScore),
    justificativa
  };
}
