const fs = require('fs');
let content = fs.readFileSync('src/components/MinisterialManagementModal.tsx', 'utf8');

content = content.replace(
  'onAppoint(selectedPasta, { ...dep, competenciaCalculada: getAreaCompetence(dep, selectedPasta) });',
  'onAppoint(selectedPasta, { ...dep, competenciaCalculada: getAreaCompetence(dep, selectedPasta) } as any);'
);

content = content.replace(
  'onAppoint(selectedPasta, { ...technicalDeputy, competenciaCalculada: getAreaCompetence(technicalDeputy, selectedPasta) });',
  'onAppoint(selectedPasta, { ...technicalDeputy, competenciaCalculada: getAreaCompetence(technicalDeputy, selectedPasta) } as any);'
);

fs.writeFileSync('src/components/MinisterialManagementModal.tsx', content);
