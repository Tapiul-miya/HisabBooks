import express from 'express';
import path from 'node:path';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const BENGALI_LIST_INSTRUCTION = `You are a Bengali transliteration engine.
You receive a JSON array of short English/Romanized names, acronyms, or words (e.g. customer names, place names, work notes like "Arun nondi", "Sapon nondi", "trip", "Anytext", "JCB", "VIP").
Return a JSON array of the EXACT SAME LENGTH, in the EXACT SAME ORDER, converting EVERY item completely into natural Bengali script (বাংলা).
Rules:
1. Convert EVERY English word, name, or acronym phonetically into Bengali script (e.g. "Arun nondi" -> "অরুণ নন্দী", "Sapon nondi" -> "স্বপন নন্দী", "trip" -> "ট্রিপ", "JCB" -> "জেসিবি"). Do NOT leave any English letters unconverted.
2. Keep any digits (0-9) in English numerals if present.
3. Never merge, split, skip, or reorder array items. Output length MUST equal input length.`;

const ENGLISH_LIST_INSTRUCTION = `You are an English/Romanized transliteration engine.
You receive a JSON array of short Bengali names or words (e.g. "অরুণ নন্দী", "স্বপন নন্দী", "ট্রিপ", "জেসিবি").
Return a JSON array of the EXACT SAME LENGTH, in the EXACT SAME ORDER, converting EVERY item completely into clean, natural English/Romanized spelling (e.g. "অরুণ নন্দী" -> "Arun Nandi", "স্বপন নন্দী" -> "Sapon Nandi", "ট্রিপ" -> "trip", "জেসিবি" -> "JCB").
Rules:
1. Do NOT leave any Bengali characters unconverted.
2. Keep any digits (0-9 or ০-৯) untouched if present.
3. Never merge, split, skip, or reorder array items. Output length MUST equal input length.`;

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error('MISSING_API_KEY');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      const err = new Error(`${label} timed out after ${ms}ms`) as Error & { status?: number };
      err.status = 504;
      reject(err);
    }, ms);
    promise.then(
      (val) => {
        clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

function isRetryableError(err: unknown): boolean {
  const status = typeof (err as { status?: unknown })?.status === 'number'
    ? (err as { status: number }).status
    : undefined;
  const msg = err instanceof Error ? err.message : String(err);
  if (status === 400 || status === 403 || /API_KEY_INVALID|PERMISSION_DENIED/i.test(msg)) {
    return false;
  }
  return (
    status === 429 ||
    status === 500 ||
    status === 502 ||
    status === 503 ||
    status === 504 ||
    /UNAVAILABLE|RESOURCE_EXHAUSTED|timed out|fetch failed|ECONNRESET/i.test(msg)
  );
}

async function translatePhraseBatch(
  ai: GoogleGenAI,
  phrases: string[],
  targetLang: 'bn' | 'en'
): Promise<string[]> {
  const systemInstruction =
    targetLang === 'en' ? ENGLISH_LIST_INSTRUCTION : BENGALI_LIST_INSTRUCTION;

  const attempts: Array<{ model: string; thinkingLevel: ThinkingLevel }> = [
    { model: 'gemini-3.5-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL },
    { model: 'gemini-3.5-flash-lite', thinkingLevel: ThinkingLevel.MINIMAL },
    { model: 'gemini-4-hydrogen', thinkingLevel: ThinkingLevel.LOW },
  ];

  let lastError: unknown;

  for (let i = 0; i < attempts.length; i++) {
    const { model, thinkingLevel } = attempts[i];
    try {
      const response = await withTimeout(
        ai.models.generateContent({
          model,
          contents: JSON.stringify(phrases),
          config: {
            systemInstruction,
            thinkingConfig: { thinkingLevel },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
        }),
        15000,
        model
      );

      const rawJson = (response.text ?? '').trim();
      const parsed = JSON.parse(rawJson);
      if (
        Array.isArray(parsed) &&
        parsed.length === phrases.length &&
        parsed.every((item) => typeof item === 'string')
      ) {
        return parsed.map((s) => s.trim() || '');
      }

      throw new Error(`Mismatched translation array length (${Array.isArray(parsed) ? parsed.length : 'non-array'} vs ${phrases.length})`);
    } catch (err) {
      lastError = err;
      if (!isRetryableError(err) && i === attempts.length - 1) {
        throw err;
      }
      const status = typeof (err as { status?: unknown })?.status === 'number'
        ? (err as { status: number }).status
        : undefined;
      if (status === 400 || status === 403 || /API_KEY_INVALID|PERMISSION_DENIED/i.test(String(err))) {
        throw err;
      }
      if (i < attempts.length - 1) {
        await new Promise((resolve) => setTimeout(resolve, 350 * (i + 1)));
      }
    }
  }

  throw lastError;
}

async function convertScheduleTextPreservingSyntax(
  ai: GoogleGenAI,
  rawText: string,
  targetLang: 'bn' | 'en'
): Promise<string> {
  const protectedTokens: string[] = [];
  const protect = (match: string) => {
    const idx = protectedTokens.length;
    protectedTokens.push(match);
    return `\uE010${idx}\uE011`;
  };

  // Protect time ranges inside parentheses, start..stop ranges, and numeric unit suffixes like 120M / 2H
  const masked = rawText
    .replace(
      /\(\s*\d{1,2}:\d{2}\s*(?:am|pm)?\s*(?::?\s*(?:to|till|until|stop|-)\s*:?)\s*\d{1,2}:\d{2}\s*(?:am|pm)?\s*\)/gi,
      protect
    )
    .replace(
      /\bstart\s*\d{1,2}:\d{2}\s*(?:am|pm)?\s*\bstop\s*\d{1,2}:\d{2}\s*(?:am|pm)?/gi,
      protect
    )
    .replace(/\b\d+(?:\.\d+)?[MH]\b/g, protect);

  const phraseRegex =
    /[A-Za-z\u0980-\u09FF]+(?:(?:[ \t]+|\.[ \t]*|['’])[A-Za-z\u0980-\u09FF]+)*/g;

  const uniquePhrases: string[] = [];
  const seen = new Set<string>();

  for (const match of masked.matchAll(phraseRegex)) {
    const phrase = match[0];
    const needsConversion =
      targetLang === 'bn'
        ? /[A-Za-z]/.test(phrase)
        : /[\u0980-\u09FF]/.test(phrase);

    if (needsConversion && !seen.has(phrase)) {
      seen.add(phrase);
      uniquePhrases.push(phrase);
    }
  }

  if (uniquePhrases.length === 0) {
    return rawText;
  }

  const chunkSize = 40;
  const translationMap = new Map<string, string>();

  for (let start = 0; start < uniquePhrases.length; start += chunkSize) {
    const batch = uniquePhrases.slice(start, start + chunkSize);
    const convertedBatch = await translatePhraseBatch(ai, batch, targetLang);
    batch.forEach((src, idx) => {
      const dst = convertedBatch[idx];
      translationMap.set(src, dst && dst.length > 0 ? dst : src);
    });
  }

  const convertedMasked = masked.replace(phraseRegex, (phrase) => {
    return translationMap.get(phrase) ?? phrase;
  });

  return convertedMasked.replace(/\uE010(\d+)\uE011/g, (_m, idxStr) => {
    return protectedTokens[Number(idxStr)] ?? '';
  });
}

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
    const targetLang: 'bn' | 'en' = rawTargetLang === 'en' ? 'en' : 'bn';

    if (typeof rawText !== 'string' || !rawText.trim()) {
      res.status(400).json({ error: 'রূপান্তর করার জন্য কোনো টেক্সট পাওয়া যায়নি।' });
      return;
    }

    if (rawText.length > 25000) {
      res.status(400).json({ error: 'টেক্সট অনেক বড় (সর্বোচ্চ ২৫,০০০ অক্ষর)।' });
      return;
    }

    let ai: GoogleGenAI;
    try {
      ai = getGeminiClient();
    } catch {
      res.status(500).json({
        error: 'Gemini API Key পাওয়া যায়নি। Settings > Secrets প্যানেলে API Key পরীক্ষা করুন।',
      });
      return;
    }

    try {
      const convertedText = await convertScheduleTextPreservingSyntax(
        ai,
        rawText,
        targetLang
      );
      res.json({ convertedText });
    } catch (err) {
      const status = typeof (err as { status?: unknown })?.status === 'number'
        ? (err as { status: number }).status
        : 500;
      const message = err instanceof Error ? err.message : String(err);

      if (status === 400 || status === 403 || /API_KEY_INVALID|PERMISSION_DENIED/i.test(message)) {
        res.status(status === 403 ? 403 : 400).json({
          error: 'API Key অনুমোদিত নয় বা অবৈধ। Settings > Secrets প্যানেলে API Key পরীক্ষা করুন।',
        });
        return;
      }

      if (status === 429 || /RESOURCE_EXHAUSTED/i.test(message)) {
        res.status(429).json({
          error: 'অনুরোধের সীমা অতিক্রম করেছে। কিছুক্ষণ পর আবার চেষ্টা করুন।',
        });
        return;
      }

      console.error('Gemini /api/convert-bengali error:', err);
      res.status(502).json({
        error: 'ভাষা রূপান্তর করতে সমস্যা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।',
      });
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
