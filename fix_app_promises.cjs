const fs = require('fs');
let content = fs.readFileSync('src/App.tsx', 'utf8');

content = content.replace(/import \{.*?\} from '\.\/types';/, "import { Ideology, GameState, Deputy, Minister, Law, AVAILABLE_PROMISES } from './types';");

const oldHandle = `  const handleStartNewGame = (scenarioId: string, customData?: {
    nome: string;
    sobrenome: string;
    partido: string;
    ideologia: any;
    slogan: string;
    foto?: string;
    idade?: number;
  }) => {
    const fresh = createInitialGameState(scenarioId);
    if (customData) {
      fresh.presidente.nome = customData.nome;
      fresh.presidente.sobrenome = customData.sobrenome;
      fresh.presidente.partido = customData.partido;
      fresh.presidente.ideologia = customData.ideologia;
      fresh.presidente.slogan = customData.slogan;
      if (customData.foto) fresh.presidente.foto = customData.foto;
      if (customData.idade) fresh.presidente.idade = customData.idade;
    }
    setGameState(fresh);
    setActiveTab('gabinete');
    showToast(\`Novo mandato iniciado! Boa sorte na Presidência da República.\`);
  };`;

const newHandle = `  const handleStartNewGame = (scenarioId: string, customData?: {
    nome: string;
    sobrenome: string;
    partido: string;
    ideologia: any;
    slogan: string;
    foto?: string;
    idade?: number;
    promessas?: string[];
  }) => {
    const fresh = createInitialGameState(scenarioId);
    fresh.promessas = [];
    
    if (customData) {
      fresh.presidente.nome = customData.nome;
      fresh.presidente.sobrenome = customData.sobrenome;
      fresh.presidente.partido = customData.partido;
      fresh.presidente.ideologia = customData.ideologia;
      fresh.presidente.slogan = customData.slogan;
      if (customData.foto) fresh.presidente.foto = customData.foto;
      if (customData.idade) fresh.presidente.idade = customData.idade;
      
      if (customData.promessas) {
        fresh.promessas = customData.promessas
          .map(id => AVAILABLE_PROMISES.find(p => p.id === id))
          .filter(Boolean) as any;
          
        // Apply initial modifiers based on promises
        customData.promessas.forEach(id => {
          if (id === 'superavit') {
            fresh.popularidade.grupos.mercado = Math.min(100, fresh.popularidade.grupos.mercado + 15);
            fresh.popularidade.classes.classe_de = Math.max(0, fresh.popularidade.classes.classe_de - 5);
          }
          if (id === 'desemprego') {
            fresh.popularidade.classes.classe_de = Math.min(100, fresh.popularidade.classes.classe_de + 10);
            fresh.popularidade.classes.classe_c = Math.min(100, fresh.popularidade.classes.classe_c + 5);
          }
          if (id === 'governabilidade') {
            fresh.congresso.relacaoPresidenteCamara = Math.min(100, fresh.congresso.relacaoPresidenteCamara + 15);
            fresh.popularidade.geral = Math.max(0, fresh.popularidade.geral - 5); // seen as old politics
          }
          if (id === 'pib') {
            fresh.popularidade.grupos.mercado = Math.min(100, fresh.popularidade.grupos.mercado + 5);
            fresh.popularidade.geral = Math.min(100, fresh.popularidade.geral + 5);
          }
          if (id === 'orcamento_livre') {
            fresh.congresso.relacaoPresidenteCamara = Math.min(100, fresh.congresso.relacaoPresidenteCamara + 10);
            fresh.popularidade.grupos.mercado = Math.max(0, fresh.popularidade.grupos.mercado - 10);
          }
          if (id === 'popularidade') {
            fresh.popularidade.geral = Math.min(100, fresh.popularidade.geral + 10);
          }
        });
      }
    }
    setGameState(fresh);
    setActiveTab('gabinete');
    showToast(\`Novo mandato iniciado! Boa sorte na Presidência da República.\`);
  };`;

content = content.replace(oldHandle, newHandle);
fs.writeFileSync('src/App.tsx', content);
