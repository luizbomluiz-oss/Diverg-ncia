// src/utils/characterUtils.ts
import { CharacterStats, Trait } from '../types/character';

export function getEffectiveStats(
  baseStats: CharacterStats, 
  activeTraits: Trait[]
): CharacterStats {
  const effective = { ...baseStats };

  activeTraits.forEach(trait => {
    if (trait.statModifiers) {
      if (trait.statModifiers.articulation) effective.articulation += trait.statModifiers.articulation;
      if (trait.statModifiers.management) effective.management += trait.statModifiers.management;
      if (trait.statModifiers.charisma) effective.charisma += trait.statModifiers.charisma;
      if (trait.statModifiers.integrity) effective.integrity += trait.statModifiers.integrity;
      if (trait.statModifiers.strategy) effective.strategy += trait.statModifiers.strategy;
      if (trait.statModifiers.pragmatism) effective.pragmatism += trait.statModifiers.pragmatism;
    }
  });

  // Garante que a competência não seja negativa (sem teto máximo de 20 pontos)
  return {
    articulation: Math.max(0, effective.articulation),
    management: Math.max(0, effective.management),
    charisma: Math.max(0, effective.charisma),
    integrity: Math.max(0, effective.integrity),
    strategy: Math.max(0, effective.strategy),
    pragmatism: Math.max(0, effective.pragmatism),
  };
}
