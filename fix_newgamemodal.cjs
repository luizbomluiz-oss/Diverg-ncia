const fs = require('fs');

let content = fs.readFileSync('src/components/NewGameModal.tsx', 'utf8');

content = content.replace(/import \{ Ideology \} from '\.\.\/types';/, "import { Ideology, CampaignPromise, PromiseType } from '../types';");

const newProps = `interface NewGameModalProps {
  onStartGame: (scenarioId: string, customData?: {
    nome: string;
    sobrenome: string;
    partido: string;
    ideologia: Ideology;
    slogan: string;
    foto?: string;
    idade?: number;
    promessas: string[]; // store just IDs or the full objects. Let's pass the full objects
  }) => void;
  onClose?: () => void;
}`;

content = content.replace(/interface NewGameModalProps \{[\s\S]*?onClose\?: \(\) => void;\n\}/, newProps);

const promisesData = `
const AVAILABLE_PROMISES: CampaignPromise[] = [
  { id: 'pib', tipo: 'pib', alvo: 3.5, titulo: 'Milagre Econômico', descricao: 'Promete entregar crescimento do PIB acima de 3.5% ao ano médio.' },
  { id: 'desemprego', tipo: 'desemprego', alvo: 6.0, titulo: 'Pleno Emprego', descricao: 'Promete reduzir a taxa de desemprego para abaixo de 6.0%.' },
  { id: 'inflacao', tipo: 'inflacao', alvo: 3.5, titulo: 'Controle de Preços', descricao: 'Promete manter a inflação controlada abaixo de 3.5%.' },
  { id: 'superavit', tipo: 'superavit', alvo: 10, titulo: 'Responsabilidade Fiscal', descricao: 'Promete superávit primário (cortes de gastos) acima de R$ 10 Bi.' },
  { id: 'popularidade', tipo: 'popularidade', alvo: 60, titulo: 'Presidente do Povo', descricao: 'Promete manter aprovação popular sempre acima de 60%.' },
  { id: 'orcamento_livre', tipo: 'orcamento_livre', alvo: 60, titulo: 'Foco no Social', descricao: 'Promete garantir Orçamento Livre acima de R$ 60 Bi para programas.' },
  { id: 'governabilidade', tipo: 'governabilidade', alvo: 75, titulo: 'Paz Institucional', descricao: 'Promete manter forte relação com Congresso (acima de 75%).' }
];
`;

content = content.replace(/export const NewGameModal: React\.FC<NewGameModalProps> = \(\{/, promisesData + '\nexport const NewGameModal: React.FC<NewGameModalProps> = ({');

fs.writeFileSync('src/components/NewGameModal.tsx', content);
