const fs = require('fs');
let content = fs.readFileSync('src/data/brazilLocationsData.ts', 'utf8');
content = content.replace('  ]\n};\n\n// Gera microrregiões e municípios padrão para os demais estados garantindo cobertura 100% dos 27 estados', '  ],');
fs.writeFileSync('src/data/brazilLocationsData.ts', content);
