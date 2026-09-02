const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

content = content.replace(
  'competencia: deputy.competenciaCalculada || deputy.competencia,',
  'competencia: (deputy as any).competenciaCalculada || deputy.competencia,'
);

// We should also remove the duplicate `foto: '🏛️'` that might be below the new `foto: deputy.foto` we injected!
content = content.replace(
  "foto: '🏛️',",
  ""
);

fs.writeFileSync('src/App.tsx', content);
