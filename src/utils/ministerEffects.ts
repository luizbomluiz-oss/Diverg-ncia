export const getMinisterEffect = (competencia: number) => {
  let effect = 0;
  // Valores reduzidos para evitar desequilíbrio na simulação (PIB crescendo 15% ao mês é inviável)
  if (competencia > 70) effect = 0.02; // 2% de bônus máximo
  else if (competencia > 50) effect = 0.005; // 0.5% de bônus
  else if (competencia > 30) effect = -0.005; // 0.5% de debuff
  else effect = -0.02; // 2% de debuff máximo

  return {
    value: effect,
    percentage: Math.abs(effect * 100).toFixed(1), // Formata para 1 casa decimal
    isBuff: effect > 0
  };
};
