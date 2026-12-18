import express from 'express';
import { createServer as createViteServer } from 'vite';
import fs from 'fs';
import path from 'path';

function saveBase64Image(dataUrl: string, name: string): string {
  if (!dataUrl || typeof dataUrl !== 'string') return dataUrl;
  if (!dataUrl.startsWith('data:image/')) return dataUrl;

  try {
    const match = dataUrl.match(/^data:image\/([a-zA-Z0-9+]+);base64,(.+)$/);
    if (!match) return dataUrl;

    let ext = match[1].toLowerCase();
    if (ext === 'jpeg') ext = 'jpg';
    if (ext === 'svg+xml') ext = 'svg';

    const safeName = (name || 'foto')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]/g, '_')
      .replace(/_+/g, '_')
      .replace(/^_|_$/g, '')
      .slice(0, 30) || 'foto';

    const filename = `${safeName}_${Date.now()}.${ext}`;
    const photosDir = path.resolve(process.cwd(), 'public/photos');
    if (!fs.existsSync(photosDir)) {
      fs.mkdirSync(photosDir, { recursive: true });
    }

    const filePath = path.join(photosDir, filename);
    const buffer = Buffer.from(match[2], 'base64');
    fs.writeFileSync(filePath, buffer);
    console.log(`📸 [Foto] Imagem salva fisicamente em public/photos/${filename}`);

    const distPhotosDir = path.resolve(process.cwd(), 'dist/photos');
    if (fs.existsSync(distPhotosDir)) {
      fs.writeFileSync(path.join(distPhotosDir, filename), buffer);
    }

    return `/photos/${filename}`;
  } catch (err) {
    console.error('Erro ao salvar imagem base64:', err);
    return dataUrl;
  }
}

async function ensureLocalPhoto(imageUrl: string, name: string): Promise<string> {
  if (!imageUrl || typeof imageUrl !== 'string') return imageUrl;
  if (imageUrl.startsWith('/photos/')) return imageUrl;
  if (imageUrl.startsWith('data:image/')) {
    return saveBase64Image(imageUrl, name);
  }
  if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
    try {
      const extMatch = imageUrl.match(/\.(png|jpg|jpeg|webp|gif|svg)(\?.*)?$/i);
      let ext = extMatch ? extMatch[1].toLowerCase() : 'jpg';
      if (ext === 'jpeg') ext = 'jpg';
      const safeName = (name || 'foto')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]/g, '_')
        .replace(/_+/g, '_')
        .replace(/^_|_$/g, '')
        .slice(0, 30) || 'foto';
      const filename = `${safeName}_${Date.now()}.${ext}`;
      const photosDir = path.resolve(process.cwd(), 'public/photos');
      if (!fs.existsSync(photosDir)) fs.mkdirSync(photosDir, { recursive: true });
      const destPath = path.join(photosDir, filename);

      const res = await fetch(imageUrl);
      if (res.ok) {
        const buffer = await res.arrayBuffer();
        if (buffer && buffer.byteLength > 100) {
          fs.writeFileSync(destPath, Buffer.from(buffer));
          const distDir = path.resolve(process.cwd(), 'dist/photos');
          if (fs.existsSync(distDir)) {
            fs.writeFileSync(path.join(distDir, filename), Buffer.from(buffer));
          }
          console.log(`📸 [Foto] Imagem remota baixada e salva localmente em public/photos/${filename}`);
          return `/photos/${filename}`;
        }
      }
    } catch (e) {
      console.warn('Não foi possível baixar foto remota:', e);
    }
  }
  return imageUrl;
}

function syncTraitToTraitsDataTs(trait: any) {
  try {
    const tsPath = path.resolve(process.cwd(), 'src/data/traitsData.ts');
    if (!fs.existsSync(tsPath)) return;
    let content = fs.readFileSync(tsPath, 'utf-8');

    const autScore = typeof trait.pontosAutoritarioLiberal === 'number' && !isNaN(trait.pontosAutoritarioLiberal) ? trait.pontosAutoritarioLiberal : 0;
    const esqScore = typeof trait.pontosEsquerdaDireita === 'number' && !isNaN(trait.pontosEsquerdaDireita) ? trait.pontosEsquerdaDireita : 0;

    const traitBlock = `  ${trait.id}: {\n` +
      `    id: ${JSON.stringify(trait.id)},\n` +
      `    name: ${JSON.stringify(trait.name || trait.id)},\n` +
      `    category: ${JSON.stringify(trait.category || 'personalidade')},\n` +
      `    icon: ${JSON.stringify(trait.icon || '🌟')},\n` +
      `    description: ${JSON.stringify(trait.description || '')},\n` +
      `    statModifiers: ${JSON.stringify(trait.statModifiers || {})},\n` +
      `    effects: ${JSON.stringify(trait.effects || {})},\n` +
      `    extraEffects: ${JSON.stringify(trait.extraEffects || {})},\n` +
      `    pontosAutoritarioLiberal: ${autScore},\n` +
      `    pontosEsquerdaDireita: ${esqScore}\n` +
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

  // API to save an entity directly into customEntities.json and repo files
  app.post('/api/save-entity', async (req, res) => {
    try {
      const entity = req.body;
      if (!entity || !entity.id) return res.status(400).json({ error: 'Entidade inválida' });

      // Garante foto física local em public/photos/
      if (entity.foto) {
        entity.foto = await ensureLocalPhoto(entity.foto, entity.nome || 'personagem');
        entity.avatarUrl = entity.foto;
      }

      const entitiesPath = path.resolve(process.cwd(), 'src/data/customEntities.json');
      let list: any[] = [];
      if (fs.existsSync(entitiesPath)) {
        try { list = JSON.parse(fs.readFileSync(entitiesPath, 'utf-8')); } catch (e) {}
      }
      if (!Array.isArray(list)) list = [];

      const strId = String(entity.id);
      const idx = list.findIndex(e => String(e.id) === strId || (e.characterId && String(e.characterId) === strId));
      if (idx >= 0) {
        list[idx] = { ...list[idx], ...entity };
      } else {
        list.push(entity);
      }

      fs.writeFileSync(entitiesPath, JSON.stringify(list, null, 2), 'utf-8');
      console.log(`👤 [Entidade] Entidade "${entity.nome}" (ID ${entity.id}) salva fisicamente em src/data/customEntities.json!`);

      // Sincroniza também com customBaseParameters.json
      const basePath = path.resolve(process.cwd(), 'src/data/customBaseParameters.json');
      if (fs.existsSync(basePath)) {
        try {
          const baseData = JSON.parse(fs.readFileSync(basePath, 'utf-8'));
          if (!Array.isArray(baseData.customEntities)) baseData.customEntities = [];
          const bIdx = baseData.customEntities.findIndex((e: any) => String(e.id) === strId || (e.characterId && String(e.characterId) === strId));
          if (bIdx >= 0) baseData.customEntities[bIdx] = { ...baseData.customEntities[bIdx], ...entity };
          else baseData.customEntities.push(entity);

          // Se for suplente, sincroniza em bancoSuplentes do baseData também
          const roleStr = (entity.cargo || entity.category || '').toLowerCase();
          if (roleStr.includes('suplente') && Array.isArray(baseData.bancoSuplentes)) {
            const sIdx = baseData.bancoSuplentes.findIndex((s: any) => String(s.id) === strId || (s.characterId && String(s.characterId) === strId));
            if (sIdx >= 0) baseData.bancoSuplentes[sIdx] = { ...baseData.bancoSuplentes[sIdx], ...entity };
            else baseData.bancoSuplentes.push(entity);
          }

          fs.writeFileSync(basePath, JSON.stringify(baseData, null, 2), 'utf-8');
        } catch (e) {}
      }

      res.json({ success: true, entity });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // API to delete an entity directly from customEntities.json and repo files
  app.post('/api/delete-entity', (req, res) => {
    try {
      const { id } = req.body;
      if (!id) return res.status(400).json({ error: 'ID inválido' });
      const strId = String(id);

      const entitiesPath = path.resolve(process.cwd(), 'src/data/customEntities.json');
      let list: any[] = [];
      if (fs.existsSync(entitiesPath)) {
        try { list = JSON.parse(fs.readFileSync(entitiesPath, 'utf-8')); } catch (e) {}
      }
      if (Array.isArray(list)) {
        list = list.filter(e => String(e.id) !== strId && String(e.characterId) !== strId);
        fs.writeFileSync(entitiesPath, JSON.stringify(list, null, 2), 'utf-8');
      }

      // Adiciona aos excluídos no customBaseParameters.json
      const basePath = path.resolve(process.cwd(), 'src/data/customBaseParameters.json');
      if (fs.existsSync(basePath)) {
        try {
          const baseData = JSON.parse(fs.readFileSync(basePath, 'utf-8'));
          if (!Array.isArray(baseData.deletedEntityIds)) baseData.deletedEntityIds = [];
          if (!baseData.deletedEntityIds.includes(strId)) baseData.deletedEntityIds.push(strId);
          if (Array.isArray(baseData.customEntities)) {
            baseData.customEntities = baseData.customEntities.filter((e: any) => String(e.id) !== strId && String(e.characterId) !== strId);
          }
          if (Array.isArray(baseData.bancoSuplentes)) {
            baseData.bancoSuplentes = baseData.bancoSuplentes.filter((s: any) => String(s.id) !== strId && String(s.characterId) !== strId);
          }
          fs.writeFileSync(basePath, JSON.stringify(baseData, null, 2), 'utf-8');
        } catch (e) {}
      }

      console.log(`👤 [Entidade] Entidade ${id} removida do repositório!`);
      res.json({ success: true, id });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // API to save base game parameters directly into the repository files
  app.post('/api/save-base-game', async (req, res) => {
    try {
      const data = req.body;

      // 1. Converte fotos base64 de personagens para arquivos estáticos em public/photos/
      const sanitizeEntityPhoto = (entity: any) => {
        if (entity && entity.foto && typeof entity.foto === 'string' && entity.foto.startsWith('data:image/')) {
          entity.foto = saveBase64Image(entity.foto, entity.nome || 'personagem');
          if (entity.avatarUrl && entity.avatarUrl.startsWith('data:image/')) {
            entity.avatarUrl = entity.foto;
          }
        }
      };

      if (data.presidente) sanitizeEntityPhoto(data.presidente);
      if (data.vicePresidente) sanitizeEntityPhoto(data.vicePresidente);
      if (Array.isArray(data.ministros)) data.ministros.forEach(sanitizeEntityPhoto);
      if (Array.isArray(data.deputados)) data.deputados.forEach(sanitizeEntityPhoto);
      if (Array.isArray(data.senadores)) data.senadores.forEach(sanitizeEntityPhoto);
      if (Array.isArray(data.governadores)) data.governadores.forEach(sanitizeEntityPhoto);
      if (Array.isArray(data.bancoSuplentes)) data.bancoSuplentes.forEach(sanitizeEntityPhoto);
      if (Array.isArray(data.bancoJuristas)) data.bancoJuristas.forEach(sanitizeEntityPhoto);
      if (Array.isArray(data.bancoPgr)) data.bancoPgr.forEach(sanitizeEntityPhoto);
      if (Array.isArray(data.customEntities)) data.customEntities.forEach(sanitizeEntityPhoto);
      if (data.stf && Array.isArray(data.stf.ministros)) data.stf.ministros.forEach(sanitizeEntityPhoto);

      // 2. Sincroniza biblioteca de fotos e converte imagens base64 em arquivos estáticos
      if (Array.isArray(data.photoLibrary)) {
        const customPhotos = data.photoLibrary.map((item: any) => {
          if (item.url && item.url.startsWith('data:image/')) {
            item.url = saveBase64Image(item.url, item.name || 'foto_custom');
          }
          return item;
        });

        const photosJsonPath = path.resolve(process.cwd(), 'src/data/customPhotos.json');
        fs.writeFileSync(photosJsonPath, JSON.stringify(customPhotos, null, 2), 'utf-8');
        console.log('✅ [Debug Hub] customPhotos.json sincronizado nos arquivos do jogo!');
      }

      // 3. Sincroniza arquivos de dados individuais do repositório para estarem disponíveis a TODOS que acessarem o site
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

      if (Array.isArray(data.customLaws)) {
        const lawsPath = path.resolve(process.cwd(), 'src/data/customLaws.json');
        fs.writeFileSync(lawsPath, JSON.stringify(data.customLaws, null, 2), 'utf-8');
        console.log('✅ [Debug Hub] customLaws.json sincronizado nos arquivos do jogo!');
      }

      // 4. Salva customBaseParameters.json com dados sanitizados
      const filePath = path.resolve(process.cwd(), 'src/data/customBaseParameters.json');
      fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
      console.log('✅ [Debug Hub] Parâmetros base persistidos em src/data/customBaseParameters.json com sucesso!');

      res.json({ success: true, message: 'Parâmetros e fotos gravados nos arquivos do repositório para exportação no Vercel!' });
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

  // API to save a custom law directly to customLaws.json
  app.post('/api/save-law', (req, res) => {
    try {
      const law = req.body;
      if (!law || !law.id) return res.status(400).json({ error: 'Lei inválida' });
      const lawsPath = path.resolve(process.cwd(), 'src/data/customLaws.json');
      let list: any[] = [];
      if (fs.existsSync(lawsPath)) {
        try { list = JSON.parse(fs.readFileSync(lawsPath, 'utf-8')); } catch (e) {}
      }
      if (!Array.isArray(list)) list = [];
      const idx = list.findIndex(l => l.id === law.id);
      if (idx >= 0) list[idx] = law;
      else list.unshift(law);
      fs.writeFileSync(lawsPath, JSON.stringify(list, null, 2), 'utf-8');
      console.log(`📜 [Lei] Proposição legislativa "${law.titulo}" salva em customLaws.json!`);
      res.json({ success: true, law });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // API to delete a custom law directly from customLaws.json
  app.post('/api/delete-law', (req, res) => {
    try {
      const { id } = req.body;
      if (!id) return res.status(400).json({ error: 'ID inválido' });
      const lawsPath = path.resolve(process.cwd(), 'src/data/customLaws.json');
      let list: any[] = [];
      if (fs.existsSync(lawsPath)) {
        try { list = JSON.parse(fs.readFileSync(lawsPath, 'utf-8')); } catch (e) {}
      }
      if (Array.isArray(list)) {
        list = list.filter(l => l.id !== id);
        fs.writeFileSync(lawsPath, JSON.stringify(list, null, 2), 'utf-8');
      }
      console.log(`📜 [Lei] Lei ${id} removida de customLaws.json!`);
      res.json({ success: true, id });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // API to upload and physically save a photo into public/photos/
  app.post('/api/upload-photo', (req, res) => {
    try {
      const { name, dataUrl, category, gender, tags } = req.body;
      if (!dataUrl) return res.status(400).json({ error: 'URL da foto ausente' });

      let staticUrl = dataUrl;
      if (dataUrl.startsWith('data:image/')) {
        staticUrl = saveBase64Image(dataUrl, name || 'foto_custom');
      }

      const photoItem = {
        id: `custom_photo_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        name: name || 'Foto Importada',
        url: staticUrl,
        category: category || 'politico',
        gender: gender || 'qualquer',
        tags: Array.isArray(tags) ? tags : ['custom'],
        addedAt: Date.now(),
        isCustom: true
      };

      const photosJsonPath = path.resolve(process.cwd(), 'src/data/customPhotos.json');
      let currentPhotos: any[] = [];
      if (fs.existsSync(photosJsonPath)) {
        try { currentPhotos = JSON.parse(fs.readFileSync(photosJsonPath, 'utf-8')); } catch (e) {}
      }
      if (!Array.isArray(currentPhotos)) currentPhotos = [];

      currentPhotos.unshift(photoItem);
      fs.writeFileSync(photosJsonPath, JSON.stringify(currentPhotos, null, 2), 'utf-8');
      console.log(`📸 [Foto] Foto "${photoItem.name}" registrada em customPhotos.json com URL ${photoItem.url}!`);

      res.json({ success: true, photo: photoItem, url: staticUrl });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // API to save a photo item into customPhotos.json
  app.post('/api/save-photo', (req, res) => {
    try {
      const photo = req.body;
      if (!photo || !photo.url) return res.status(400).json({ error: 'Foto inválida' });

      if (photo.url.startsWith('data:image/')) {
        photo.url = saveBase64Image(photo.url, photo.name || 'foto_custom');
      }

      const photosJsonPath = path.resolve(process.cwd(), 'src/data/customPhotos.json');
      let list: any[] = [];
      if (fs.existsSync(photosJsonPath)) {
        try { list = JSON.parse(fs.readFileSync(photosJsonPath, 'utf-8')); } catch (e) {}
      }
      if (!Array.isArray(list)) list = [];

      const idx = list.findIndex(p => p.id === photo.id || p.url === photo.url);
      if (idx >= 0) list[idx] = { ...list[idx], ...photo };
      else list.unshift(photo);

      fs.writeFileSync(photosJsonPath, JSON.stringify(list, null, 2), 'utf-8');
      console.log(`📸 [Foto] Foto "${photo.name}" atualizada em customPhotos.json!`);
      res.json({ success: true, photo });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // API to delete a photo from customPhotos.json
  app.post('/api/delete-photo', (req, res) => {
    try {
      const { id, url } = req.body;
      const photosJsonPath = path.resolve(process.cwd(), 'src/data/customPhotos.json');
      let list: any[] = [];
      if (fs.existsSync(photosJsonPath)) {
        try { list = JSON.parse(fs.readFileSync(photosJsonPath, 'utf-8')); } catch (e) {}
      }
      if (Array.isArray(list)) {
        list = list.filter(p => p.id !== id && p.url !== url);
        fs.writeFileSync(photosJsonPath, JSON.stringify(list, null, 2), 'utf-8');
      }
      console.log(`📸 [Foto] Foto ${id || url} removida de customPhotos.json!`);
      res.json({ success: true, id, url });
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
