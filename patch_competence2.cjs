const fs = require('fs');
let content = fs.readFileSync('src/components/MinisterialManagementModal.tsx', 'utf8');

content = content.replace(
  'Competência: {dep.competencia}%</span>',
  'Competência: {getAreaCompetence(dep, selectedPasta)}%</span>'
);

fs.writeFileSync('src/components/MinisterialManagementModal.tsx', content);
