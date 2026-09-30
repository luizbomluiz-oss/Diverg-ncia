import { GameState, Minister, ConstrucaoEmAndamento } from '../types';
import { 
  getAttributeModifier, 
  getPoliticianEffectiveStats, 
  getPoliticianDynamicAge, 
  getPoliticianDynamicHealth 
} from './politicianEvaluator';
import { getPoliticianSkills } from './traitEvaluator';

/**
 * Módulo Central de Simulação Tática (Game Engine)
 * Responsável por modular a Economia, Execução de Obras do PAC, Gestão Ministerial,
 * Gestão de Crises e Envelhecimento Biológico / Ciclos de Longo Prazo de Saúde:
 * 
 * - Visão / Estratégia (strategy / vision):
 *   Afeta a eficiência de crescimento do PIB e reduz o tempo de conclusão de obras do PAC.
 * - Pragmatismo (pragmatism):
 *   Afeta o custo de negociação e reduz a perda de aprovação durante escândalos ou crises de governo.
 * - Liderança (management / leadership):
 *   Afeta a eficiência geral dos Ministros nomeados e a sinergia executiva do Gabinete Presidencial.
 * - Ciclo Anual de Saúde e Envelhecimento:
 *   Processado exclusivamente na virada de ano para suportar campanhas infinitas com biologia contínua.
 */

/**
 * Avalia o impacto da Visão / Estratégia na Economia e Obras do PAC
 */
export function evaluateVisionEconomyAndPAC(state: GameState, customScore?: number): {
  score: number;
  mod: number;
  multiplier: number;
  pibGrowthMultiplier: number;
  pacProgressAccelerationMultiplier: number;
  infrastructureEfficiencyMultiplier: number;
} {
  const stats = state.presidente ? getPoliticianEffectiveStats(state.presidente, state) : null;
  const score = customScore ?? (stats ? stats.strategy : 10);
  const mod = getAttributeModifier(score);
  const multiplier = 1 + mod;

  return {
    score,
    mod,
    multiplier,
    // Eficiência direta do crescimento do PIB mensal e de longo prazo
    pibGrowthMultiplier: Math.max(0.4, multiplier),
    // Acelera o progresso das obras do PAC/Indústrias municipais, reduzindo o tempo de conclusão
    pacProgressAccelerationMultiplier: Math.max(0.5, multiplier),
    // Multiplicador de eficiência para investimentos de infraestrutura
    infrastructureEfficiencyMultiplier: Math.max(0.5, multiplier),
  };
}

/**
 * Avalia o impacto do Pragmatismo na contenção de crises e amortecimento de escândalos
 */
export function evaluatePragmatismCrises(state: GameState, customScore?: number): {
  score: number;
  mod: number;
  multiplier: number;
  crisisPopularityLossMultiplier: number;
  scandalDampener: number;
  negotiationCostDiscount: number;
} {
  const stats = state.presidente ? getPoliticianEffectiveStats(state.presidente, state) : null;
  const score = customScore ?? (stats ? stats.pragmatism : 10);
  const mod = getAttributeModifier(score);
  const multiplier = 1 + mod;

  return {
    score,
    mod,
    multiplier,
    // Amortece a perda de popularidade e aprovação pública durante escândalos e crises institucionais
    // Se mod > 0 (pragmatismo alto), perde menos popularidade; se mod < 0 (baixo), o desgaste é ampliado
    crisisPopularityLossMultiplier: Math.max(0.25, 1 - mod),
    scandalDampener: Math.max(0.25, 1 - mod),
    // Desconto geral em custos de transação política e acordos
    negotiationCostDiscount: Math.max(0.4, 1 - (mod * 0.5)),
  };
}

/**
 * Avalia o impacto da Liderança na gestão do Gabinete e eficiência geral dos Ministros
 */
export function evaluateLeadershipCabinet(state: GameState, customScore?: number): {
  score: number;
  mod: number;
  multiplier: number;
  ministerEfficiencyMultiplier: number;
  cabinetSinergyBonus: number;
} {
  const stats = state.presidente ? getPoliticianEffectiveStats(state.presidente, state) : null;
  const score = customScore ?? (stats ? stats.management : 10);
  const mod = getAttributeModifier(score);
  const multiplier = 1 + mod;

  return {
    score,
    mod,
    multiplier,
    // Multiplica o impacto e eficácia das ações mensais de todos os Ministros de Estado
    ministerEfficiencyMultiplier: Math.max(0.4, multiplier),
    // Sinergia interministerial
    cabinetSinergyBonus: mod * 10,
  };
}

/**
 * Aplica aceleração nas obras do PAC / Indústrias da Fila de Construção
 * Quanto maior a Visão Estratégica, mais rápido a obra avança, reduzindo meses restantes
 */
export function applyPACWorkProgress(baseProgress: number, state: GameState): number {
  const { pacProgressAccelerationMultiplier } = evaluateVisionEconomyAndPAC(state);
  return Number((baseProgress * pacProgressAccelerationMultiplier).toFixed(3));
}

/**
 * Aplica atenuação pragmática no desgaste popular de escândalos ministeriais
 */
export function applyScandalPopularityLoss(rawLoss: number, state: GameState): number {
  const { crisisPopularityLossMultiplier } = evaluatePragmatismCrises(state);
  return Number((rawLoss * crisisPopularityLossMultiplier).toFixed(2));
}

/**
 * Aplica a Liderança Presidencial sobre o rendimento das entregas do Ministério
 */
export function applyMinisterialLeadershipBonus(rawEffect: number, state: GameState): number {
  const { ministerEfficiencyMultiplier } = evaluateLeadershipCabinet(state);
  return Number((rawEffect * ministerEfficiencyMultiplier).toFixed(3));
}

/**
 * Processamento Anual de Envelhecimento Biológico e Saúde dos Personagens (Ciclos de Longo Prazo)
 * Executado exclusivamente na virada de ano fiscal/calendário do jogo (Mês 12 -> Mês 1 do ano seguinte).
 * 
 * Atualiza idade biológica contínua e reavalia a saúde de todas as figuras públicas sem flutuações mensais,
 * permitindo que os personagens vivam anos e décadas com progressão natural e realista em campanhas longas.
 */
export function processAnnualPoliticianHealthAging(state: GameState): GameState {
  const currentYear = 2026 + (state.ano ? state.ano - 1 : 0);
  const currentMonth = ((Math.max(1, state.mes || 1) - 1) % 12) + 1;

  const updateEntityAnnualAging = (entity: any) => {
    if (!entity) return;
    // 1. Atualiza a idade biológica do personagem
    const newAge = getPoliticianDynamicAge(entity, currentYear, currentMonth);
    entity.idade = newAge;

    // 2. Reavalia a saúde utilizando a fórmula original do motor
    const newHealth = getPoliticianDynamicHealth(entity, state);
    entity.saude = newHealth;
    entity.health = newHealth;

    // 3. Atualiza competências orgânicas de acordo com o avanço de idade
    entity.stats = getPoliticianSkills(entity);
  };

  if (state.presidente) updateEntityAnnualAging(state.presidente);
  if (state.pgr) updateEntityAnnualAging(state.pgr);
  if (Array.isArray(state.deputados)) state.deputados.forEach(updateEntityAnnualAging);
  if (Array.isArray(state.senadores)) state.senadores.forEach(updateEntityAnnualAging);
  if (Array.isArray(state.ministros)) state.ministros.forEach(updateEntityAnnualAging);
  if (Array.isArray(state.governadores)) state.governadores.forEach(updateEntityAnnualAging);
  if (Array.isArray(state.bancoSuplentes)) state.bancoSuplentes.forEach(updateEntityAnnualAging);

  if (state.stf?.ministros) {
    state.stf.ministros.forEach(updateEntityAnnualAging);
  }
  if (state.stf?.ministrosAposentados) {
    state.stf.ministrosAposentados.forEach(updateEntityAnnualAging);
  }

  return state;
}
