const fs = require('fs');
let content = fs.readFileSync('src/components/MinisterialManagementModal.tsx', 'utf8');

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

// Insert the function before filteredDeputados
content = content.replace(
  'const filteredDeputados = useMemo(() => {',
  calcFunc + '\n  const filteredDeputados = useMemo(() => {'
);

// Update sorting
content = content.replace(
  'return deps.sort((a, b) => b.competencia - a.competencia);',
  'return deps.sort((a, b) => getAreaCompetence(b, selectedPasta) - getAreaCompetence(a, selectedPasta));'
);

// Update dependencies
content = content.replace(
  '}, [state.deputados, searchTerm]);',
  '}, [state.deputados, searchTerm, selectedPasta]);'
);

// Update displaying competence
content = content.replace(
  '<span className="text-sm font-semibold text-slate-200">{dep.competencia}%</span>',
  '<span className="text-sm font-semibold text-slate-200">{getAreaCompetence(dep, selectedPasta)}%</span>'
);

// Update apponting competence
content = content.replace(
  'competencia: dep.competencia,',
  'competencia: getAreaCompetence(dep, selectedPasta),'
);

fs.writeFileSync('src/components/MinisterialManagementModal.tsx', content);
