const fs = require('fs');

function patchFile(filepath) {
  let content = fs.readFileSync(filepath, 'utf8');

  // Add a function to calculate real influence
  const calcFunc = `
  const getRealInfluence = (dep, partidoId) => {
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
  
  if (content.includes('const getAreaCompetence =')) {
    content = content.replace('const getAreaCompetence =', calcFunc + '\n  const getAreaCompetence =');
  }

  // Replace {dep.cadeirasControle} with {getRealInfluence(dep, dep.partidoId)}
  content = content.replace(/Influência: \{dep.cadeirasControle\} dep./g, 'Influência: {getRealInfluence(dep, dep.partidoId)} votos/dep.');
  
  fs.writeFileSync(filepath, content);
}

patchFile('src/components/MinisterialManagementModal.tsx');
