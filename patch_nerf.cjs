const fs = require('fs');

function patchFile(filepath) {
  let content = fs.readFileSync(filepath, 'utf8');

  // Nerf bonuses
  content = content.replace(/bonus \+= 15;/g, 'bonus += 8;');
  content = content.replace(/bonus \+= 20;/g, 'bonus += 10;');
  
  // Add new traits to UI tags
  if (content.includes("dep.traits.includes('desenvolvimentista')")) {
    const tagsToAdd = `
                        {dep.traits.includes('lider') && <span className="text-[10px] bg-purple-900/50 text-purple-400 px-1.5 py-0.5 rounded uppercase tracking-wider">Líder</span>}
                        {dep.traits.includes('popular') && <span className="text-[10px] bg-pink-900/50 text-pink-400 px-1.5 py-0.5 rounded uppercase tracking-wider">Popular</span>}
                        {dep.traits.includes('impopular') && <span className="text-[10px] bg-stone-900/50 text-stone-400 px-1.5 py-0.5 rounded uppercase tracking-wider">Impopular</span>}
    `.trim();
    
    const targetStr = "{dep.traits.includes('desenvolvimentista') && <span className=\"text-[10px] bg-indigo-900/50 text-indigo-400 px-1.5 py-0.5 rounded uppercase tracking-wider\">Desenv.</span>}";
    content = content.replace(targetStr, targetStr + "\n                        " + tagsToAdd);
  }

  fs.writeFileSync(filepath, content);
}

patchFile('src/components/MinisterialManagementModal.tsx');
patchFile('src/components/MinisterialNegotiationModal.tsx');
