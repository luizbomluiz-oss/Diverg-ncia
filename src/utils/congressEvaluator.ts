import { GameState, Deputy, PoliticalParty } from '../types';
import { getAttributeModifier, getPoliticianEffectiveStats } from './politicianEvaluator';

/**
 * Módulo de Avaliação Tática do Congresso Nacional
 * Atuação das Competências Políticas nas Votações, Governabilidade, CPIs e Impeachment:
 * 
 * - Articulação (articulation):
 *   Afeta a taxa base de apoio parlamentar e a resistência a deflagração de CPIs / Impeachment.
 * - Pragmatismo (pragmatism):
 *   Afeta o custo de negociação de emendas e reduz perda de votos/atritos em pactos e barganhas.
 * - Liderança (management / leadership):
 *   Afeta a fidelidade partidária nas votações da Câmara e Senado.
 */

/**
 * Avalia o impacto da Articulação no Congresso
 */
export function evaluateArticulationCongress(state: GameState, customScore?: number): {
  score: number;
  mod: number;
  multiplier: number;
  supportMultiplier: number;
  cpiResistanceMultiplier: number;
  impeachmentResistanceMultiplier: number;
  governabilityBonusPoints: number;
} {
  const stats = state.presidente ? getPoliticianEffectiveStats(state.presidente, state) : null;
  const score = customScore ?? (stats ? stats.articulation : 10);
  const mod = getAttributeModifier(score);
  const multiplier = 1 + mod;

  return {
    score,
    mod,
    multiplier,
    // Taxa base de apoio parlamentar ampliada por Articulação
    supportMultiplier: Math.max(0.4, multiplier),
    // Resistência a CPIs (valores positivos reduzem avanço do clima de CPI)
    cpiResistanceMultiplier: Math.max(0.2, 1 - mod),
    // Resistência à deflagração de Impeachment (aumenta o limiar de proteção do Planalto)
    impeachmentResistanceMultiplier: Math.max(0.3, 1 + mod),
    // Pontos diretos de blindagem de governabilidade
    governabilityBonusPoints: Math.round(mod * 15),
  };
}

/**
 * Avalia o impacto do Pragmatismo nas negociações políticas de emendas e barganhas
 */
export function evaluatePragmatismBargain(state: GameState, customScore?: number): {
  score: number;
  mod: number;
  multiplier: number;
  emendaCostMultiplier: number;
  emendaEfficacyMultiplier: number;
  pactStabilityMultiplier: number;
} {
  const stats = state.presidente ? getPoliticianEffectiveStats(state.presidente, state) : null;
  const score = customScore ?? (stats ? stats.pragmatism : 10);
  const mod = getAttributeModifier(score);
  const multiplier = 1 + mod;

  return {
    score,
    mod,
    multiplier,
    // Reduz o custo de negociação de emendas com lideranças e Mesa Diretora
    emendaCostMultiplier: Math.max(0.4, 1 - (mod * 0.5)),
    // Cada emenda investida rende mais lealdade e votos
    emendaEfficacyMultiplier: Math.max(0.4, multiplier),
    // Acordos de bastidores duram mais tempo e têm menor traição
    pactStabilityMultiplier: Math.max(0.3, multiplier),
  };
}

/**
 * Avalia o impacto da Liderança na fidelidade partidária das bancadas (Câmara e Senado)
 */
export function evaluateLeadershipPartyFidelity(state: GameState, customScore?: number): {
  score: number;
  mod: number;
  multiplier: number;
  partyFidelityMultiplier: number;
  rebellionPenaltyMultiplier: number;
} {
  const stats = state.presidente ? getPoliticianEffectiveStats(state.presidente, state) : null;
  const score = customScore ?? (stats ? stats.management : 10);
  const mod = getAttributeModifier(score);
  const multiplier = 1 + mod;

  return {
    score,
    mod,
    multiplier,
    // Fidelidade partidária da bancada governista e de centro durante votações
    partyFidelityMultiplier: Math.max(0.4, multiplier),
    // Amortece rebeliões e votos dissidentes
    rebellionPenaltyMultiplier: Math.max(0.2, 1 - mod),
  };
}

/**
 * Aplica resistência da Articulação Presidencial contra o acúmulo de Clima de CPI
 */
export function calculateAdjustedCPIIncrease(rawIncrease: number, state: GameState): number {
  const { cpiResistanceMultiplier } = evaluateArticulationCongress(state);
  return Number((rawIncrease * cpiResistanceMultiplier).toFixed(2));
}

/**
 * Aplica resistência da Articulação Presidencial contra abertura e avanço de risco de Impeachment
 */
export function calculateAdjustedImpeachmentRisk(rawRiskIncr: number, state: GameState): number {
  const { impeachmentResistanceMultiplier } = evaluateArticulationCongress(state);
  // Se a resistência for alta (> 1.0), o incremento de risco diminui
  const adjustedIncr = rawRiskIncr / impeachmentResistanceMultiplier;
  return Number(Math.max(1, Math.round(adjustedIncr)));
}
