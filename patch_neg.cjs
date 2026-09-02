const fs = require('fs');
let content = fs.readFileSync('src/components/MinisterialNegotiationModal.tsx', 'utf8');

const calcFunc = `
    const getAreaCompetence = (dep, pasta) => {
      let comp = dep.competencia;
      if (!pasta) return comp;
      const p = pasta.toLowerCase();
      let bonus = 0;
      if (dep.traits.includes('tecnico')) bonus += 15;
      if (dep.traits.includes('desenvolvimentista') && (p.includes('fazenda') || p.includes('infraestrutura') || p.includes('cidades') || p.includes('minas'))) bonus += 15;
      if (dep.traits.includes('ruralista') && p.includes('agricultura')) bonus += 20;
      if (dep.traits.includes('evangelico') && (p.includes('família') || p.includes('cidadania') || p.includes('direitos') || p.includes('mulher'))) bonus += 15;
      if (dep.traits.includes('seguranca') && (p.includes('justiça') || p.includes('segurança') || p.includes('defesa'))) bonus += 20;
      if (dep.traits.includes('progressista') && (p.includes('direitos') || p.includes('cultura') || p.includes('educação') || p.includes('meio ambiente') || p.includes('saúde'))) bonus += 15;
      if (dep.traits.includes('sindicalista') && (p.includes('trabalho') || p.includes('previdência'))) bonus += 20;
      if (dep.traits.includes('liberall') && (p.includes('fazenda') || p.includes('economia') || p.includes('planejamento'))) bonus += 20;
      return Math.min(99, comp + bonus);
    };
`;

content = content.replace(
  'return pool.map(dep => ({',
  calcFunc + '\n    return pool.map(dep => ({\n'
);

content = content.replace(
  'competencia: dep.competencia,',
  'competencia: getAreaCompetence(dep, selectedDemand.ministerio),'
);

// We should also replace the foto
content = content.replace(
  "foto: '🏛️',",
  "foto: dep.foto,"
);

// And when sorting, sort by calculated competence
content = content.replace(
  'return pool.map(dep => ({',
  'return pool.sort((a,b) => getAreaCompetence(b, selectedDemand.ministerio) - getAreaCompetence(a, selectedDemand.ministerio)).map(dep => ({'
);

fs.writeFileSync('src/components/MinisterialNegotiationModal.tsx', content);
