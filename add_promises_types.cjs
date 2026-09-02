const fs = require('fs');
let content = fs.readFileSync('src/types.ts', 'utf8');

const typesToAdd = `
export type PromiseType = 'pib' | 'desemprego' | 'inflacao' | 'superavit' | 'popularidade' | 'governabilidade' | 'orcamento_livre';

export interface CampaignPromise {
  id: string;
  titulo: string;
  descricao: string;
  tipo: PromiseType;
  alvo: number;
  cumprida?: boolean;
}
`;

content = content.replace('export interface GameState {', typesToAdd + '\nexport interface GameState {');
content = content.replace('  dificuldade: \'facil\' | \'realista\' | \'hardcore\';', '  dificuldade: \'facil\' | \'realista\' | \'hardcore\';\n  promessas: CampaignPromise[];');

fs.writeFileSync('src/types.ts', content);
