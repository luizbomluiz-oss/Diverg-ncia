const fs = require('fs');

let content = fs.readFileSync('src/types.ts', 'utf8');

const promisesData = `
export const AVAILABLE_PROMISES: CampaignPromise[] = [
  { id: 'pib', tipo: 'pib', alvo: 3.5, titulo: 'Milagre Econômico', descricao: 'Promete entregar crescimento do PIB acima de 3.5% ao ano médio.' },
  { id: 'desemprego', tipo: 'desemprego', alvo: 6.0, titulo: 'Pleno Emprego', descricao: 'Promete reduzir a taxa de desemprego para abaixo de 6.0%.' },
  { id: 'inflacao', tipo: 'inflacao', alvo: 3.5, titulo: 'Controle de Preços', descricao: 'Promete manter a inflação controlada abaixo de 3.5%.' },
  { id: 'superavit', tipo: 'superavit', alvo: 10, titulo: 'Responsabilidade Fiscal', descricao: 'Promete superávit primário (cortes de gastos) acima de R$ 10 Bi.' },
  { id: 'popularidade', tipo: 'popularidade', alvo: 60, titulo: 'Presidente do Povo', descricao: 'Promete manter aprovação popular sempre acima de 60%.' },
  { id: 'orcamento_livre', tipo: 'orcamento_livre', alvo: 60, titulo: 'Foco no Social', descricao: 'Promete garantir Orçamento Livre acima de R$ 60 Bi para programas.' },
  { id: 'governabilidade', tipo: 'governabilidade', alvo: 75, titulo: 'Paz Institucional', descricao: 'Promete manter forte relação com Congresso (acima de 75%).' }
];
`;

content += '\n' + promisesData;
fs.writeFileSync('src/types.ts', content);

let modalContent = fs.readFileSync('src/components/NewGameModal.tsx', 'utf8');
modalContent = modalContent.replace(/import \{ Ideology, CampaignPromise, PromiseType \} from '\.\.\/types';/, "import { Ideology, CampaignPromise, PromiseType, AVAILABLE_PROMISES } from '../types';");
// Remove the internal AVAILABLE_PROMISES definition
modalContent = modalContent.replace(/const AVAILABLE_PROMISES: CampaignPromise\[\] = \[\s*\{[\s\S]*?\];\s*/, "");
fs.writeFileSync('src/components/NewGameModal.tsx', modalContent);

