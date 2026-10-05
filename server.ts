import express from 'express';
import { createServer as createViteServer } from 'vite';
import fs from 'fs';
import path from 'path';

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
      res.json({ success: true, message: 'Parâmetros gravados no arquivo do repositório para exportação no Vercel!' });
    } catch (err: any) {
      console.error('❌ Erro ao gravar parâmetros no arquivo:', err);
      res.status(500).json({ success: false, error: err.message });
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
