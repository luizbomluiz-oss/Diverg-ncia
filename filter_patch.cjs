const fs = require('fs');
let content = fs.readFileSync('src/components/MinisterialManagementModal.tsx', 'utf8');
content = content.replace(
  'let deps = [...state.deputados];',
  `let deps = state.deputados.filter(d => !state.ministros.some(m => m.nome === d.nome && m.nome !== 'A Definir'));`
);
fs.writeFileSync('src/components/MinisterialManagementModal.tsx', content);
