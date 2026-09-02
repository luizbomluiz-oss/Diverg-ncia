const fs = require('fs');

// 1. Update NewGameModal.tsx
let content = fs.readFileSync('src/components/NewGameModal.tsx', 'utf8');

// Add profissao to NewGameModalProps
content = content.replace(/idade\?: number;/, "idade?: number;\n    profissao?: string;\n    corPele?: string;");

// Add profissao state
content = content.replace(/const \[idade, setIdade\] = useState<number>\(55\);/, "const [idade, setIdade] = useState<number>(55);\n  const [profissao, setProfissao] = useState<string>('político');");

// Update getAvatarUrl to have better eyes/mouth
content = content.replace(/let url = \`https:\/\/api\.dicebear\.com\/9\.x\/avataaars\/svg\?skinColor=\$\{skinColor\}&hairColor=\$\{hairColor\}&clothing=blazerAndShirt&clothesColor=262e33\`;/, "let url = \`https://api.dicebear.com/9.x/avataaars/svg?skinColor=\${skinColor}&hairColor=\${hairColor}&clothing=blazerAndShirt&clothesColor=262e33&eyes=default&mouth=smile\`;");

// Add profissao to handleStart customData
content = content.replace(/foto: useCustomAvatar \? customAvatarUrl : undefined,/, "foto: useCustomAvatar ? customAvatarUrl : undefined,\n        profissao,\n        corPele: skinColor,");

content = content.replace(/ideologia: scen\?\.presidenteDefault\.ideologia \|\| 'centro',/, "ideologia: scen?.presidenteDefault.ideologia || 'centro',\n          profissao: 'político',\n          corPele: 'edb98a',");

// Add HTML for profissao
const htmlProfissao = `<div>
                  <label className="text-[11px] text-slate-400 block mb-1">Idade:</label>
                  <input type="number" min="35" max="100" value={idade} onChange={(e) => setIdade(parseInt(e.target.value))} className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100" />
                </div>
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Profissão:</label>
                  <select value={profissao} onChange={(e) => setProfissao(e.target.value)} className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-100">
                    <option value="político">Político Profissional</option>
                    <option value="empresário">Empresário</option>
                    <option value="militar">Militar</option>
                    <option value="professor">Professor / Acadêmico</option>
                    <option value="advogado">Advogado / Jurista</option>
                    <option value="trabalhador">Trabalhador Sindical</option>
                    <option value="religioso">Líder Religioso</option>
                  </select>
                </div>`;
content = content.replace(/<div>\s*<label className="text-\[11px\] text-slate-400 block mb-1">Idade:<\/label>\s*<input type="number" min="35" max="100" value=\{idade\} onChange=\{\(e\) => setIdade\(parseInt\(e\.target\.value\)\)\} className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1\.5 text-xs text-slate-100" \/>\s*<\/div>/, htmlProfissao);

// Make grid col 4 for basic info to fit Profissao
content = content.replace(/<div className="grid grid-cols-1 sm:grid-cols-3 gap-3">/, '<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">');

// Ensure age restriction logic works on blur or change? Let's just constrain the start button or auto-clamp it. We already use input min=35 max=100.
// Let's also add it to handleStart.
content = content.replace(/const handleStart = \(\) => \{[\s\S]*?sound\.playStamp\(\);/, `const handleStart = () => {
    sound.playStamp();
    if (idade < 35) {
      alert('Pela Constituição (Art. 14, §3º, VI, a), a idade mínima para ser Presidente da República é de 35 anos.');
      setIdade(35);
      return;
    }`);

fs.writeFileSync('src/components/NewGameModal.tsx', content);

// 2. Update App.tsx
let appContent = fs.readFileSync('src/App.tsx', 'utf8');

appContent = appContent.replace(/idade\?: number;/, "idade?: number;\n    profissao?: string;\n    corPele?: string;");
appContent = appContent.replace(/if \(customData\.idade\) fresh\.presidente\.idade = customData\.idade;/, "if (customData.idade) fresh.presidente.idade = customData.idade;\n      if (customData.profissao) fresh.presidente.profissao = customData.profissao;\n      if (customData.corPele) fresh.presidente.corPele = customData.corPele;");

// Apply modifiers based on age, profession, and skinColor
const applyModifiers = `      if (customData.promessas) {`;
const modifiersCode = `
      // Modifiers for age
      if (customData.idade && customData.idade < 45) {
        fresh.popularidade.classes.classe_ab = Math.max(0, fresh.popularidade.classes.classe_ab - 5);
        fresh.popularidade.classes.classe_de = Math.min(100, fresh.popularidade.classes.classe_de + 5);
      } else if (customData.idade && customData.idade > 70) {
        fresh.popularidade.classes.classe_de = Math.max(0, fresh.popularidade.classes.classe_de - 5);
        fresh.popularidade.grupos.mercado = Math.min(100, fresh.popularidade.grupos.mercado + 5);
      }

      // Modifiers for profession
      if (customData.profissao) {
        if (customData.profissao === 'empresário') {
          fresh.popularidade.grupos.mercado = Math.min(100, fresh.popularidade.grupos.mercado + 20);
          fresh.popularidade.classes.classe_de = Math.max(0, fresh.popularidade.classes.classe_de - 10);
        } else if (customData.profissao === 'militar') {
          fresh.popularidade.grupos.militares_seguranca = Math.min(100, fresh.popularidade.grupos.militares_seguranca + 30);
          fresh.popularidade.grupos.mercado = Math.min(100, fresh.popularidade.grupos.mercado + 5);
        } else if (customData.profissao === 'trabalhador') {
          fresh.popularidade.grupos.sindicatos = Math.min(100, fresh.popularidade.grupos.sindicatos + 30);
          fresh.popularidade.classes.classe_de = Math.min(100, fresh.popularidade.classes.classe_de + 15);
          fresh.popularidade.grupos.mercado = Math.max(0, fresh.popularidade.grupos.mercado - 20);
        } else if (customData.profissao === 'religioso') {
          fresh.popularidade.grupos.evangelicos = Math.min(100, fresh.popularidade.grupos.evangelicos + 30);
        } else if (customData.profissao === 'professor' || customData.profissao === 'advogado') {
          fresh.popularidade.classes.classe_ab = Math.min(100, fresh.popularidade.classes.classe_ab + 15);
        }
      }

      // Modifiers for skin color (proxy for racial identity in Brazil context affecting demographics)
      if (customData.corPele) {
        if (['614335', 'd08b5b', 'ae5d29'].includes(customData.corPele)) { // Negra/Parda/Morena Escura
          fresh.popularidade.classes.classe_de = Math.min(100, fresh.popularidade.classes.classe_de + 10);
        }
      }

      if (customData.promessas) {`;

appContent = appContent.replace(applyModifiers, modifiersCode);

fs.writeFileSync('src/App.tsx', appContent);
