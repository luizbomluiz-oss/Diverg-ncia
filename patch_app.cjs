const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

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
  'competencia: deputy.competencia,',
  `competencia: deputy.competenciaCalculada || deputy.competencia,\n                foto: deputy.foto,`
);

// We need to inject the calc function into MinisterialManagementModal so it passes the calculated competence.
// Let's modify MinisterialManagementModal to set a temporary field on deputy.
