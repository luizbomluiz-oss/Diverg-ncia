const fs = require('fs');

let content = fs.readFileSync('src/components/MinisterialManagementModal.tsx', 'utf8');

// Add sortOrder state
content = content.replace(
  "const [searchTerm, setSearchTerm] = useState('');",
  "const [searchTerm, setSearchTerm] = useState('');\n  const [sortOrder, setSortOrder] = useState<'competencia' | 'votos'>('competencia');"
);

// Add dependencies
content = content.replace(
  "}, [state.deputados, searchTerm, selectedPasta]);",
  "}, [state.deputados, searchTerm, selectedPasta, sortOrder]);"
);

// Update sorting logic
const newSort = `
    if (sortOrder === 'competencia') {
      return deps.sort((a, b) => getAreaCompetence(b, selectedPasta) - getAreaCompetence(a, selectedPasta));
    } else {
      return deps.sort((a, b) => getRealInfluence(b, b.partidoId) - getRealInfluence(a, a.partidoId));
    }
`;
content = content.replace(
  "return deps.sort((a, b) => getAreaCompetence(b, selectedPasta) - getAreaCompetence(a, selectedPasta));",
  newSort.trim()
);

// Add select dropdown next to search input
const searchInput = `
            <div className="flex gap-4 mb-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-3 text-slate-400" size={18} />
                <input 
                  type="text" 
                  placeholder="Buscar por nome, partido ou estado..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-slate-200 focus:outline-none focus:border-amber-500"
                />
              </div>
              <select 
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as any)}
                className="bg-slate-800 border border-slate-700 rounded-lg px-4 py-2 text-slate-200 focus:outline-none focus:border-amber-500"
              >
                <option value="competencia">Técnicos (Maior Competência)</option>
                <option value="votos">Políticos (Maior Influência/Votos)</option>
              </select>
            </div>
`;

content = content.replace(
  /<div className="mb-4 relative">\s*<Search className="absolute left-3 top-3 text-slate-400" size=\{18\} \/>\s*<input\s*type="text"\s*placeholder="Buscar por nome, partido ou estado\.\.\."\s*value=\{searchTerm\}\s*onChange=\{\(e\) => setSearchTerm\(e\.target\.value\)\}\s*className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-slate-200 focus:outline-none focus:border-amber-500"\s*\/>\s*<\/div>/,
  searchInput.trim()
);

fs.writeFileSync('src/components/MinisterialManagementModal.tsx', content);
