const fs = require('fs');

const calcFunc = `
  const getRealInfluence = (dep, partidoId, state) => {
    let power = dep.cadeirasControle;
    if (dep.traits.includes('lider')) {
      power += 8;
      const p = state.partidos.find(x => x.id === partidoId);
      if (p && p.posicaoAtual === 'centrao') power += 7;
    }
    if (dep.traits.includes('popular')) power += 5;
    if (dep.traits.includes('impopular')) power = Math.max(1, power - 3);
    return power;
  };
`;

let appContent = fs.readFileSync('src/App.tsx', 'utf8');
if (!appContent.includes('const getRealInfluence')) {
    appContent = appContent.replace('const handleReplaceMinister =', calcFunc + '\n  const handleReplaceMinister =');
    appContent = appContent.replace(/forcaPolitica: deputy.cadeirasControle \* 5/g, 'forcaPolitica: getRealInfluence(deputy, deputy.partidoId, gameState) * 5');
    fs.writeFileSync('src/App.tsx', appContent);
}

let negContent = fs.readFileSync('src/components/MinisterialNegotiationModal.tsx', 'utf8');
if (!negContent.includes('const getRealInfluence')) {
    negContent = negContent.replace('const getAreaCompetence =', calcFunc + '\n    const getAreaCompetence =');
    negContent = negContent.replace(/forcaPolitica: dep.cadeirasControle \* 5/g, 'forcaPolitica: getRealInfluence(dep, dep.partidoId, state) * 5');
    fs.writeFileSync('src/components/MinisterialNegotiationModal.tsx', negContent);
}
