const fs = require('fs');
let content = fs.readFileSync('src/components/MinisterialNegotiationModal.tsx', 'utf8');
content = content.replace(
  "const pool = selectedDemand.partySigla === '3rd' \\",
  "const pool = selectedDemand.partySigla === '3rd' \\"
).replace(
  "? state.deputados",
  "? state.deputados.filter(d => !state.ministros.some(m => m.nome === d.nome))"
).replace(
  ": state.deputados.filter(dep => state.partidos.find(p => p.id === dep.partidoId)?.sigla === selectedDemand.partySigla);",
  ": state.deputados.filter(dep => state.partidos.find(p => p.id === dep.partidoId)?.sigla === selectedDemand.partySigla && !state.ministros.some(m => m.nome === dep.nome));"
);
fs.writeFileSync('src/components/MinisterialNegotiationModal.tsx', content);
