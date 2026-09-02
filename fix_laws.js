const fs = require('fs');
let content = fs.readFileSync('src/data/laws.ts', 'utf-8');
content = content.replace(/mulheres:\s*-?\d+,?\s*/g, '');
content = content.replace(/artistas:\s*-?\d+,?\s*/g, '');
content = content.replace(/indigenas:\s*-?\d+,?\s*/g, '');
// Handle trailing commas manually or rely on Prettier, but simple regex is fine since they are at the end mostly
fs.writeFileSync('src/data/laws.ts', content);
