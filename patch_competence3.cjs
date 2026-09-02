const fs = require('fs');
let content = fs.readFileSync('src/components/MinisterialManagementModal.tsx', 'utf8');

content = content.replace(
  'onAppoint(selectedPasta, dep);',
  'onAppoint(selectedPasta, { ...dep, competenciaCalculada: getAreaCompetence(dep, selectedPasta) });'
);

content = content.replace(
  'onAppoint(selectedPasta, technicalDeputy);',
  'onAppoint(selectedPasta, { ...technicalDeputy, competenciaCalculada: getAreaCompetence(technicalDeputy, selectedPasta) });'
);

fs.writeFileSync('src/components/MinisterialManagementModal.tsx', content);
