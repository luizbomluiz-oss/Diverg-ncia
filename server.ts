import express from 'express';
import { createServer as createViteServer } from 'vite';
import fs from 'fs';
import path from 'path';

function syncTraitToTraitsDataTs(trait: any) {
  try {
    const tsPath = path.resolve(process.cwd(), 'src/data/traitsData.ts');
    if (!fs.existsSync(tsPath)) return;
    let content = fs.readFileSync(tsPath, 'utf-8');

    const traitBlock = `  ${trait.id}: {\n` +
      `    id: ${JSON.stringify(trait.id)},\n` +
      `    name: ${JSON.stringify(trait.name || trait.id)},\n` +
      `    category: ${JSON.stringify(trait.category || 'personalidade')},\n` +
      `    icon: ${JSON.stringify(trait.icon || '🌟')},\n` +
      `    description: ${JSON.stringify(trait.description || '')},\n` +
      `    statModifiers: ${JSON.stringify(trait.statModifiers || {})},\n` +
      `    effects: ${JSON.stringify(trait.effects || {})},\n` +
      `    extraEffects: ${JSON.stringify(trait.extraEffects || {})}\n` +
      `  },`;

    const regex = new RegExp(`\\s*${trait.id}:\\s*\\{[\\s\\S]*?\\n\\s*\\},?`, 'm');
    if (regex.test(content)) {
      content = content.replace(regex, '\n' + traitBlock);
    } else {
      const insertMarker = 'export const BUILTIN_TRAITS: Record<string, Trait> = {';
      if (content.includes(insertMarker)) {
        content = content.replace(insertMarker, `${insertMarker}\n${traitBlock}`);
      }
    }

    fs.writeFileSync(tsPath, content, 'utf-8');
    console.log(`✅ [Debug] Código TypeScript em src/data/traitsData.ts atualizado diretamente com o traço ${trait.id}!`);
  } catch (err) {
    console.error('Erro ao atualizar traitsData.ts:', err);
  }
}

function syncPartyToPartiesTs(party: any) {
  try {
    const tsPath = path.resolve(process.cwd(), 'src/data/parties.ts');
    if (!fs.existsSync(tsPath)) return;
    let content = fs.readFileSync(tsPath, 'utf-8');

    const partyRegex = new RegExp(`(\\{[\\s\\S]*?id:\\s*['"]${party.id}['"][\\s\\S]*?\\})`, 'm');
    if (partyRegex.test(content)) {
      let match = content.match(partyRegex)?.[0];
      if (match) {
        let updatedMatch = match;
        if (party.simbolo) {
          updatedMatch = updatedMatch.replace(/simbolo:\s*['"][^'"]*['"]/, `simbolo: ${JSON.stringify(party.simbolo)}`);
        }
        if (party.cor) {
          updatedMatch = updatedMatch.replace(/cor:\s*['"][^'"]*['"]/, `cor: ${JSON.stringify(party.cor)}`);
        }
        if (party.nomeCompleto) {
          updatedMatch = updatedMatch.replace(/nomeCompleto:\s*['"][^'"]*['"]/, `nomeCompleto: ${JSON.stringify(party.nomeCompleto)}`);
        }
        content = content.replace(match, updatedMatch);
      }
    }
    fs.writeFileSync(tsPath, content, 'utf-8');
    console.log(`✅ [Debug] Código TypeScript em src/data/parties.ts atualizado com o partido ${party.sigla}!`);
  } catch (err) {
    console.error('Erro ao atualizar parties.ts:', err);
  }
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  // Body parser with 50mb limit for full state payloads
  app.use(express.json({ limit: '50mb' }));

  // API to save base game parameters directly into the repository files
  app.post('/api/save-base-game', (req, res) => {
    try {
      const data = req.body;
      const filePath = path.resolve(process.cwd(), 'src/data/customBaseParameters.json');
      fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
      console.log('✅ [Debug Hub] Parâmetros base persistidos em src/data/customBaseParameters.json com sucesso!');

      // Sincroniza arquivos de dados individuais do repositório para estarem disponíveis a TODOS que acessarem o site
      if (data.customTraits && typeof data.customTraits === 'object') {
        const traitsPath = path.resolve(process.cwd(), 'src/data/customTraits.json');
        fs.writeFileSync(traitsPath, JSON.stringify(data.customTraits, null, 2), 'utf-8');
        Object.values(data.customTraits).forEach(t => syncTraitToTraitsDataTs(t));
        console.log('✅ [Debug Hub] customTraits.json e traitsData.ts sincronizados nos arquivos do jogo!');
      }

      if (Array.isArray(data.partidos) && data.partidos.length > 0) {
        const partiesPath = path.resolve(process.cwd(), 'src/data/customParties.json');
        fs.writeFileSync(partiesPath, JSON.stringify(data.partidos, null, 2), 'utf-8');
        data.partidos.forEach(p => syncPartyToPartiesTs(p));
        console.log('✅ [Debug Hub] customParties.json e parties.ts sincronizados nos arquivos do jogo!');
      }

      if (Array.isArray(data.customSymbols)) {
        const symbolsPath = path.resolve(process.cwd(), 'src/data/customSymbols.json');
        fs.writeFileSync(symbolsPath, JSON.stringify(data.customSymbols, null, 2), 'utf-8');
        console.log('✅ [Debug Hub] customSymbols.json sincronizado nos arquivos do jogo!');
      }

      if (Array.isArray(data.customEntities)) {
        const entitiesPath = path.resolve(process.cwd(), 'src/data/customEntities.json');
        fs.writeFileSync(entitiesPath, JSON.stringify(data.customEntities, null, 2), 'utf-8');
        console.log('✅ [Debug Hub] customEntities.json sincronizado nos arquivos do jogo!');
      }

      if (data.events && (Array.isArray(data.events.events) || Array.isArray(data.events.deletedIds))) {
        const eventsPath = path.resolve(process.cwd(), 'src/data/customEvents.json');
        fs.writeFileSync(eventsPath, JSON.stringify(data.events, null, 2), 'utf-8');
        console.log('✅ [Debug Hub] customEvents.json sincronizado nos arquivos do jogo!');
      }

      res.json({ success: true, message: 'Parâmetros gravados nos arquivos do repositório para exportação no Vercel!' });
    } catch (err: any) {
      console.error('❌ Erro ao gravar parâmetros no arquivo:', err);
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // API to save a single trait directly into the game source files
  app.post('/api/save-trait', (req, res) => {
    try {
      const trait = req.body;
      if (!trait || !trait.id) return res.status(400).json({ error: 'Trait inválido' });
      const traitsPath = path.resolve(process.cwd(), 'src/data/customTraits.json');
      let currentTraits: Record<string, any> = {};
      if (fs.existsSync(traitsPath)) {
        try { currentTraits = JSON.parse(fs.readFileSync(traitsPath, 'utf-8')); } catch (e) {}
      }
      currentTraits[trait.id] = trait;
      fs.writeFileSync(traitsPath, JSON.stringify(currentTraits, null, 2), 'utf-8');
      syncTraitToTraitsDataTs(trait);
      console.log(`✅ [Debug] Traço "${trait.name || trait.id}" gravado no arquivo src/data/customTraits.json e em traitsData.ts!`);

      // Atualiza também no customBaseParameters.json
      const basePath = path.resolve(process.cwd(), 'src/data/customBaseParameters.json');
      if (fs.existsSync(basePath)) {
        try {
          const baseData = JSON.parse(fs.readFileSync(basePath, 'utf-8'));
          if (!baseData.customTraits) baseData.customTraits = {};
          baseData.customTraits[trait.id] = trait;
          fs.writeFileSync(basePath, JSON.stringify(baseData, null, 2), 'utf-8');
        } catch (e) {}
      }

      res.json({ success: true, trait });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // API to delete a trait directly from the game source files
  app.post('/api/delete-trait', (req, res) => {
    try {
      const { id } = req.body;
      if (!id) return res.status(400).json({ error: 'ID inválido' });
      const traitsPath = path.resolve(process.cwd(), 'src/data/customTraits.json');
      let currentTraits: Record<string, any> = {};
      if (fs.existsSync(traitsPath)) {
        try { currentTraits = JSON.parse(fs.readFileSync(traitsPath, 'utf-8')); } catch (e) {}
      }
      delete currentTraits[id];
      fs.writeFileSync(traitsPath, JSON.stringify(currentTraits, null, 2), 'utf-8');
      console.log(`✅ [Debug] Traço "${id}" removido do arquivo src/data/customTraits.json!`);

      const basePath = path.resolve(process.cwd(), 'src/data/customBaseParameters.json');
      if (fs.existsSync(basePath)) {
        try {
          const baseData = JSON.parse(fs.readFileSync(basePath, 'utf-8'));
          if (baseData.customTraits) delete baseData.customTraits[id];
          if (!baseData.deletedTraitIds) baseData.deletedTraitIds = [];
          if (!baseData.deletedTraitIds.includes(id)) baseData.deletedTraitIds.push(id);
          fs.writeFileSync(basePath, JSON.stringify(baseData, null, 2), 'utf-8');
        } catch (e) {}
      }

      res.json({ success: true, id });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // API to save party directly to customParties.json
  app.post('/api/save-party', (req, res) => {
    try {
      const party = req.body;
      if (!party || !party.id) return res.status(400).json({ error: 'Partido inválido' });
      const partiesPath = path.resolve(process.cwd(), 'src/data/customParties.json');
      let list: any[] = [];
      if (fs.existsSync(partiesPath)) {
        try { list = JSON.parse(fs.readFileSync(partiesPath, 'utf-8')); } catch (e) {}
      }
      const idx = list.findIndex(p => p.id === party.id);
      if (idx >= 0) list[idx] = party;
      else list.push(party);
      fs.writeFileSync(partiesPath, JSON.stringify(list, null, 2), 'utf-8');
      syncPartyToPartiesTs(party);
      console.log(`✅ [Debug] Partido ${party.sigla} gravado em src/data/customParties.json e em parties.ts!`);
      res.json({ success: true, party });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // API to save symbol directly to customSymbols.json
  app.post('/api/save-symbol', (req, res) => {
    try {
      const symbol = req.body;
      if (!symbol || !symbol.id) return res.status(400).json({ error: 'Símbolo inválido' });
      const symbolsPath = path.resolve(process.cwd(), 'src/data/customSymbols.json');
      let list: any[] = [];
      if (fs.existsSync(symbolsPath)) {
        try { list = JSON.parse(fs.readFileSync(symbolsPath, 'utf-8')); } catch (e) {}
      }
      const idx = list.findIndex(s => s.id === symbol.id);
      if (idx >= 0) list[idx] = symbol;
      else list.push(symbol);
      fs.writeFileSync(symbolsPath, JSON.stringify(list, null, 2), 'utf-8');
      console.log(`✅ [Debug] Símbolo ${symbol.name} gravado em src/data/customSymbols.json!`);
      res.json({ success: true, symbol });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // API to delete symbol directly from customSymbols.json
  app.post('/api/delete-symbol', (req, res) => {
    try {
      const { id } = req.body;
      if (!id) return res.status(400).json({ error: 'ID inválido' });
      const symbolsPath = path.resolve(process.cwd(), 'src/data/customSymbols.json');
      let list: any[] = [];
      if (fs.existsSync(symbolsPath)) {
        try { list = JSON.parse(fs.readFileSync(symbolsPath, 'utf-8')); } catch (e) {}
      }
      list = list.filter(s => s.id !== id);
      fs.writeFileSync(symbolsPath, JSON.stringify(list, null, 2), 'utf-8');
      console.log(`✅ [Debug] Símbolo ${id} removido de src/data/customSymbols.json!`);
      res.json({ success: true, id });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // API to save an event directly into customEvents.json
  app.post('/api/save-event', (req, res) => {
    try {
      const event = req.body;
      if (!event || !event.id) return res.status(400).json({ error: 'Evento inválido' });
      const eventsPath = path.resolve(process.cwd(), 'src/data/customEvents.json');
      let data: { events: any[]; deletedIds: string[] } = { events: [], deletedIds: [] };
      if (fs.existsSync(eventsPath)) {
        try { data = JSON.parse(fs.readFileSync(eventsPath, 'utf-8')); } catch (e) {}
      }
      if (!Array.isArray(data.events)) data.events = [];
      if (!Array.isArray(data.deletedIds)) data.deletedIds = [];

      // Remove dos deletados se estava lá
      data.deletedIds = data.deletedIds.filter(id => id !== event.id);

      const idx = data.events.findIndex(e => e.id === event.id);
      if (idx >= 0) data.events[idx] = event;
      else data.events.push(event);

      fs.writeFileSync(eventsPath, JSON.stringify(data, null, 2), 'utf-8');
      console.log(`✅ [Debug] Evento "${event.nome || event.id}" salvo em src/data/customEvents.json!`);
      res.json({ success: true, event });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // API to delete an event directly from customEvents.json
  app.post('/api/delete-event', (req, res) => {
    try {
      const { id } = req.body;
      if (!id) return res.status(400).json({ error: 'ID inválido' });
      const eventsPath = path.resolve(process.cwd(), 'src/data/customEvents.json');
      let data: { events: any[]; deletedIds: string[] } = { events: [], deletedIds: [] };
      if (fs.existsSync(eventsPath)) {
        try { data = JSON.parse(fs.readFileSync(eventsPath, 'utf-8')); } catch (e) {}
      }
      if (!Array.isArray(data.events)) data.events = [];
      if (!Array.isArray(data.deletedIds)) data.deletedIds = [];

      data.events = data.events.filter(e => e.id !== id);
      if (!data.deletedIds.includes(id)) {
        data.deletedIds.push(id);
      }

      fs.writeFileSync(eventsPath, JSON.stringify(data, null, 2), 'utf-8');
      console.log(`✅ [Debug] Evento ${id} removido e registrado em src/data/customEvents.json!`);
      res.json({ success: true, id });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // API to retrieve base game parameters
  app.get('/api/get-base-game', (_req, res) => {
    try {
      const filePath = path.resolve(process.cwd(), 'src/data/customBaseParameters.json');
      if (fs.existsSync(filePath)) {
        const raw = fs.readFileSync(filePath, 'utf-8');
        res.json(JSON.parse(raw));
      } else {
        res.json({});
      }
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(process.cwd(), 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(process.cwd(), 'dist', 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
