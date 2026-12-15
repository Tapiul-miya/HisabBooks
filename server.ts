import express from 'express';
import path from 'node:path';
import {
  convertScheduleTextAndroidHybrid,
  convertScheduleTextOnlineOnly,
} from './src/util/transliterate.ts';

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.use('/api/convert-bengali', (req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  app.post('/api/convert-bengali', async (req, res) => {
    const rawText = req.body?.text;
    const rawTargetLang = req.body?.targetLang;
    const strictOnline = req.body?.strictOnline !== false;
    const targetLang: 'bn' | 'en' = rawTargetLang === 'en' ? 'en' : 'bn';

    if (typeof rawText !== 'string' || !rawText.trim()) {
      res.status(400).json({ error: 'রূপান্তর করার জন্য কোনো টেক্সট পাওয়া যায়নি।' });
      return;
    }

    if (rawText.length > 25000) {
      res.status(400).json({ error: 'টেক্সট অনেক বড় (সর্বোচ্চ ২৫,০০০ অক্ষর)।' });
      return;
    }

    try {
      const convertedText = strictOnline
        ? await convertScheduleTextOnlineOnly(rawText, targetLang)
        : await convertScheduleTextAndroidHybrid(rawText, targetLang);
      res.json({ convertedText });
    } catch (err) {
      console.error('Language conversion error:', err);
      const message =
        err instanceof Error && err.message
          ? err.message
          : 'অনলাইন সার্ভারে সংযোগ করা যায়নি। আবার চেষ্টা করুন।';
      res.status(502).json({ error: message });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.use((_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Hisab Book server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
