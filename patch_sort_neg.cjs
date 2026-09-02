const fs = require('fs');

let content = fs.readFileSync('src/components/MinisterialNegotiationModal.tsx', 'utf8');

// Add sortOrder state
content = content.replace(
  "const [mode, setMode] = useState<'demand' | 'deputy'>('demand');",
  "const [mode, setMode] = useState<'demand' | 'deputy'>('demand');\n  const [sortOrder, setSortOrder] = useState<'competencia' | 'votos'>('votos');"
);

// Add dependencies
content = content.replace(
  "}, [selectedDemand, state.deputados, state.partidos]);",
  "}, [selectedDemand, state.deputados, state.partidos, sortOrder]);"
);

// Update sorting logic
const newSort = `
    if (sortOrder === 'competencia') {
      pool.sort((a,b) => getAreaCompetence(b, selectedDemand.ministerio) - getAreaCompetence(a, selectedDemand.ministerio));
    } else {
      pool.sort((a,b) => getRealInfluence(b, b.partidoId, state) - getRealInfluence(a, a.partidoId, state));
    }
    return pool.map(dep => ({
`;
content = content.replace(
  "return pool.sort((a,b) => getAreaCompetence(b, selectedDemand.ministerio) - getAreaCompetence(a, selectedDemand.ministerio)).map(dep => ({",
  newSort.trim()
);

// Add select dropdown next to title
const selectUI = `
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-amber-400">Escolha o titular para {selectedDemand.ministerio}</h2>
              <select 
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as any)}
                className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-1 text-sm text-slate-200 focus:outline-none focus:border-amber-500"
              >
                <option value="votos">Mais Votados (Influência)</option>
                <option value="competencia">Mais Técnicos (Competência)</option>
              </select>
            </div>
`;

content = content.replace(
  '<h2 className="text-xl font-bold text-amber-400 mb-4">Escolha o titular para {selectedDemand.ministerio}</h2>',
  selectUI.trim()
);

fs.writeFileSync('src/components/MinisterialNegotiationModal.tsx', content);
