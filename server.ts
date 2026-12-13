import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  extractApiError,
  generateFastStoryContinuation,
  generateSceneIllustration,
  sendCompanionChatTurn,
} from './server/gemini.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function createApp() {
  const app = express();
  app.use(express.json({ limit: '4mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/story/continue', async (req: Request, res: Response) => {
    try {
      const body = req.body;
      if (!body || typeof body.playerAction !== 'string' || !body.playerAction.trim()) {
        res.status(400).json({
          code: 'INVALID_REQUEST',
          message: 'Please provide an action or branch prompt to continue the story.',
        });
        return;
      }

      const result = await generateFastStoryContinuation(body);
      res.json(result);
    } catch (error) {
      const errInfo = extractApiError(error);
      res.status(errInfo.status).json(errInfo);
    }
  });

  app.post('/api/image/generate', async (req: Request, res: Response) => {
    try {
      const { prompt, imageSize, aspectRatio } = req.body ?? {};
      if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
        res.status(400).json({
          code: 'INVALID_REQUEST',
          message: 'Please enter an illustration prompt.',
        });
        return;
      }

      const result = await generateSceneIllustration({
        prompt: prompt.trim(),
        imageSize,
        aspectRatio,
      });
      res.json(result);
    } catch (error) {
      const errInfo = extractApiError(error);
      res.status(errInfo.status).json(errInfo);
    }
  });

  app.post('/api/chat', async (req: Request, res: Response) => {
    try {
      const body = req.body;
      if (!body || typeof body.message !== 'string' || !body.message.trim()) {
        res.status(400).json({
          code: 'INVALID_REQUEST',
          message: 'Please enter a message for the story companion.',
        });
        return;
      }

      const result = await sendCompanionChatTurn({
        model: body.model,
        rolePreset: body.rolePreset,
        storyContext: body.storyContext,
        history: Array.isArray(body.history) ? body.history : [],
        message: body.message.trim(),
      });
      res.json(result);
    } catch (error) {
      const errInfo = extractApiError(error);
      res.status(errInfo.status).json(errInfo);
    }
  });

  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found.');
      }
    });
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`Folio & Branch studio listening on http://localhost:${port}`);
  });
}

createApp().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
