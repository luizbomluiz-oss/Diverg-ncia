const fs = require('fs');
let content = fs.readFileSync('src/types.ts', 'utf8');

content = content.replace(/    idade\?: number;\n  \};/, "    idade?: number;\n    profissao?: string;\n    corPele?: string;\n  };");
fs.writeFileSync('src/types.ts', content);
