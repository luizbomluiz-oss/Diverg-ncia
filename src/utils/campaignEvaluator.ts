import { GameState, ElectionCampaignState, RegionId } from '../types';
import { getAttributeModifier, getPoliticianEffectiveStats } from './politicianEvaluator';

/**
 * Módulo de Avaliação Eleitoral e de Campanha (Campaign Evaluator)
 * Regula a Imagem Pública, Eleitores Indecisos, Eleições, Pesquisas e Eventos:
 * 
 * - Integridade (integrity):
 *   Afeta o teto de aprovação orgânica com eleitores de centro e reduz a rejeição nacional.
 * - Carisma (charisma):
 *   Afeta o ganho de intenção de voto em pesquisas eleitorais, debates e efetividade de comícios regionais.
 */

/**
 * Avalia o impacto da Integridade na Imagem Pública e Eleitores de Centro
 */
export function evaluateIntegrityCampaign(state: GameState, customScore?: number): {
  score: number;
  mod: number;
  multiplier: number;
  centerOrganicCeilingBonus: number;
  centerApprovalMultiplier: number;
  nationalRejectionDampener: number;
} {
  const stats = state.presidente ? getPoliticianEffectiveStats(state.presidente, state) : null;
  const score = customScore ?? (stats ? stats.integrity : 10);
  const mod = getAttributeModifier(score);
  const multiplier = 1 + mod;

  return {
    score,
    mod,
    multiplier,
    // Eleva o teto de aprovação orgânica com eleitores de centro (Classe C e moderados)
    // Ex: +20% mod eleva o teto em +4 pontos percentuais
    centerOrganicCeilingBonus: Math.round(mod * 20),
    // Multiplicador de apoio de centro
    centerApprovalMultiplier: Math.max(0.4, multiplier),
    // Reduz a rejeição nacional em pesquisas e sabatinas
    // Se mod > 0 (alta integridade), rejeição é reduzida (fator < 1); se mod < 0, a rejeição é exacerbada
    nationalRejectionDampener: Math.max(0.3, 1 - mod),
  };
}

/**
 * Avalia o impacto do Carisma em Eleições, Pesquisas e Eventos
 */
export function evaluateCharismaCampaign(state: GameState, customScore?: number): {
  score: number;
  mod: number;
  multiplier: number;
  pollVoteGainMultiplier: number;
  debateGainMultiplier: number;
  rallyEffectivenessMultiplier: number;
  undecidedConversionRate: number;
} {
  const stats = state.presidente ? getPoliticianEffectiveStats(state.presidente, state) : null;
  const score = customScore ?? (stats ? stats.charisma : 10);
  const mod = getAttributeModifier(score);
  const multiplier = 1 + mod;

  return {
    score,
    mod,
    multiplier,
    // Multiplica o ganho de intenção de voto nas pesquisas eleitorais
    pollVoteGainMultiplier: Math.max(0.4, multiplier),
    // Potencializa o ganho de votos em debates e sabatinas ao vivo
    debateGainMultiplier: Math.max(0.4, multiplier),
    // Aumenta a efetividade de comícios regionais (especialmente Norte/Nordeste e praças públicas)
    rallyEffectivenessMultiplier: Math.max(0.4, multiplier),
    // Taxa de conversão de eleitores indecisos
    undecidedConversionRate: Math.max(0.05, 0.15 * multiplier),
  };
}

/**
 * Modula os resultados de um debate eleitoral com base no Carisma e Integridade
 */
export function applyDebateTacticalModifiers(
  baseOutcome: { playerPollChange: number; opponentPollChange: number; rejectionChange: number; msg: string },
  state: GameState
): { playerPollChange: number; opponentPollChange: number; rejectionChange: number; msg: string } {
  const { debateGainMultiplier } = evaluateCharismaCampaign(state);
  const { nationalRejectionDampener } = evaluateIntegrityCampaign(state);

  let adjustedPlayerPoll = baseOutcome.playerPollChange;
  if (adjustedPlayerPoll > 0) {
    adjustedPlayerPoll = Number((adjustedPlayerPoll * debateGainMultiplier).toFixed(2));
  } else if (adjustedPlayerPoll < 0) {
    // Se perdeu no debate, alto carisma amortece o estrago
    adjustedPlayerPoll = Number((adjustedPlayerPoll * Math.max(0.4, 2 - debateGainMultiplier)).toFixed(2));
  }

  let adjustedRejection = baseOutcome.rejectionChange;
  if (adjustedRejection > 0) {
    // Integridade alta amortece aumento de rejeição
    adjustedRejection = Number((adjustedRejection * nationalRejectionDampener).toFixed(2));
  } else if (adjustedRejection < 0) {
    // Integridade alta potencializa redução de rejeição
    adjustedRejection = Number((adjustedRejection * (1 / nationalRejectionDampener)).toFixed(2));
  }

  return {
    ...baseOutcome,
    playerPollChange: adjustedPlayerPoll,
    rejectionChange: adjustedRejection
  };
}

/**
 * Modula a eficácia do investimento em comícios regionais com base no Carisma Presidencial
 */
export function applyRallyBonusMultiplier(baseRallyBonus: number, state: GameState): number {
  const { rallyEffectivenessMultiplier } = evaluateCharismaCampaign(state);
  return Number((baseRallyBonus * rallyEffectivenessMultiplier).toFixed(2));
}

/**
 * Calcula o teto de aprovação orgânica com eleitores de centro modulado por Integridade
 */
export function calculateCenterOrganicCeiling(baseCeiling: number = 95, state: GameState): number {
  const { centerOrganicCeilingBonus } = evaluateIntegrityCampaign(state);
  return Math.min(100, Math.max(70, baseCeiling + centerOrganicCeilingBonus));
}
