import { Capacitor, CapacitorHttp } from '@capacitor/core';

const SHARED_APP_ORIGIN =
  'https://ais-pre-5m5qezjamhttmumpanzlve-333961791263.asia-southeast1.run.app';

const TIME_PAREN_REGEX =
  /\(\s*\d{1,2}:\d{2}\s*(?:am|pm)?\s*(?::?\s*(?:to|till|until|stop|-)\s*:?)\s*\d{1,2}:\d{2}\s*(?:am|pm)?\s*\)/gi;
const TIME_START_STOP_REGEX =
  /\bstart\s*\d{1,2}:\d{2}\s*(?:am|pm)?\s*\bstop\s*\d{1,2}:\d{2}\s*(?:am|pm)?/gi;
const UNIT_SUFFIX_REGEX = /\b\d+(?:\.\d+)?[MH]\b/g;
const PHRASE_REGEX =
  /[A-Za-z\u0980-\u09FF]+(?:(?:[ \t]+|\.[ \t]*|['’])[A-Za-z\u0980-\u09FF]+)*/g;

function getConfiguredApiBaseUrl(): string {
  const raw = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim();
  if (raw) {
    return raw.replace(/\/+$/, '');
  }
  return SHARED_APP_ORIGIN;
}

function isRunningInNativeApk(): boolean {
  if (Capacitor.isNativePlatform()) {
    return true;
  }
  if (typeof window !== 'undefined') {
    const { protocol, hostname } = window.location;
    if (protocol === 'capacitor:' || protocol === 'file:') {
      return true;
    }
    // Android Capacitor uses https://localhost as its local WebView origin
    if (hostname === 'localhost' && protocol === 'https:') {
      return true;
    }
  }
  return false;
}

async function fetchJsonWithTimeout(
  url: string,
  options: RequestInit,
  timeoutMs: number
): Promise<{ status: number; data: any }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    const data = await res.json().catch(() => null);
    return { status: res.status, data };
  } finally {
    clearTimeout(timer);
  }
}

async function httpGetJson(url: string): Promise<any> {
  if (Capacitor.isNativePlatform()) {
    try {
      const res = await CapacitorHttp.get({
        url,
        connectTimeout: 8000,
        readTimeout: 8000,
      });
      if (res.status >= 200 && res.status < 300) {
        return typeof res.data === 'string' ? JSON.parse(res.data) : res.data;
      }
    } catch {
      // Fall through to standard WebView fetch
    }
  }

  const { status, data } = await fetchJsonWithTimeout(url, { method: 'GET' }, 8000);
  if (status < 200 || status >= 300 || !data) {
    throw new Error(`HTTP_${status}`);
  }
  return data;
}

async function transliteratePhraseOnlineForApk(
  phrase: string,
  targetLang: 'bn' | 'en'
): Promise<string> {
  if (targetLang === 'bn') {
    try {
      const inputToolsUrl =
        `https://inputtools.google.com/request?text=${encodeURIComponent(phrase)}` +
        `&itc=bn-t-i0-und&num=1&cp=0&cs=1&ie=utf-8&oe=utf-8`;
      const data = await httpGetJson(inputToolsUrl);
      const candidate = data?.[1]?.[0]?.[1]?.[0];
      if (typeof candidate === 'string' && candidate.trim()) {
        return candidate.trim();
      }
    } catch {
      // Fallback to translate.googleapis.com (has Access-Control-Allow-Origin: *)
    }

    const gtxBnUrl =
      `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=bn&dt=t&q=${encodeURIComponent(phrase)}`;
    const gtxData = await httpGetJson(gtxBnUrl);
    const translated = Array.isArray(gtxData?.[0])
      ? gtxData[0].map((seg: unknown) => (Array.isArray(seg) ? seg[0] || '' : '')).join('').trim()
      : '';
    return translated || phrase;
  }

  // targetLang === 'en'
  const gtxEnUrl =
    `https://translate.googleapis.com/translate_a/single?client=gtx&sl=bn&tl=en&dt=rm&dt=t&q=${encodeURIComponent(phrase)}`;
  const gtxData = await httpGetJson(gtxEnUrl);
  const translated = Array.isArray(gtxData?.[0])
    ? gtxData[0]
        .map((seg: unknown) => (Array.isArray(seg) && typeof seg[0] === 'string' ? seg[0] : ''))
        .join('')
        .trim()
    : '';
  const romanized = Array.isArray(gtxData?.[0])
    ? gtxData[0]
        .map((seg: unknown) => (Array.isArray(seg) && typeof seg[3] === 'string' ? seg[3] : ''))
        .join('')
        .trim()
    : '';

  if (romanized && /^the\s+/i.test(translated)) {
    return romanized;
  }
  return translated || romanized || phrase;
}

async function convertViaApkOnline(
  rawText: string,
  targetLang: 'bn' | 'en'
): Promise<string> {
  const protectedTokens: string[] = [];
  const protect = (match: string) => {
    const idx = protectedTokens.length;
    protectedTokens.push(match);
    return `\uE010${idx}\uE011`;
  };

  const masked = rawText
    .replace(TIME_PAREN_REGEX, protect)
    .replace(TIME_START_STOP_REGEX, protect)
    .replace(UNIT_SUFFIX_REGEX, protect);

  const uniquePhrases: string[] = [];
  const seen = new Set<string>();

  for (const match of masked.matchAll(PHRASE_REGEX)) {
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

  const translationMap = new Map<string, string>();
  const batchSize = 5;
  for (let i = 0; i < uniquePhrases.length; i += batchSize) {
    const chunk = uniquePhrases.slice(i, i + batchSize);
    const results = await Promise.all(
      chunk.map((phrase) => transliteratePhraseOnlineForApk(phrase, targetLang))
    );
    chunk.forEach((src, idx) => {
      translationMap.set(src, results[idx] || src);
    });
  }

  const convertedMasked = masked.replace(PHRASE_REGEX, (phrase) => {
    return translationMap.get(phrase) ?? phrase;
  });

  return convertedMasked.replace(/\uE010(\d+)\uE011/g, (_m, idxStr) => {
    return protectedTokens[Number(idxStr)] ?? '';
  });
}

export async function convertScheduleLanguage(
  text: string,
  targetLang: 'bn' | 'en'
): Promise<string> {
  const nativeApk = isRunningInNativeApk();

  if (!nativeApk) {
    const response = await fetch('/api/convert-bengali', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, targetLang }),
    });

    const data = await response.json().catch(() => null);
    if (!response.ok || typeof data?.convertedText !== 'string') {
      throw new Error(data?.error || 'ভাষা রূপান্তর করা যায়নি। আবার চেষ্টা করুন।');
    }
    return data.convertedText;
  }

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new Error('ইন্টারনেট সংযোগ নেই। অনলাইন হয়ে আবার চেষ্টা করুন।');
  }

  // Try configured/hosted server backend first if available
  const baseUrl = getConfiguredApiBaseUrl();
  if (baseUrl) {
    try {
      if (Capacitor.isNativePlatform()) {
        const res = await CapacitorHttp.post({
          url: `${baseUrl}/api/convert-bengali`,
          headers: { 'Content-Type': 'application/json' },
          data: { text, targetLang },
          connectTimeout: 5000,
          readTimeout: 12000,
        });
        const body = typeof res.data === 'string' ? JSON.parse(res.data) : res.data;
        if (res.status >= 200 && res.status < 300 && typeof body?.convertedText === 'string') {
          return body.convertedText;
        }
      } else {
        const { status, data } = await fetchJsonWithTimeout(
          `${baseUrl}/api/convert-bengali`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text, targetLang }),
          },
          6000
        );
        if (status >= 200 && status < 300 && typeof data?.convertedText === 'string') {
          return data.convertedText;
        }
      }
    } catch {
      // Backend unreachable or not publicly deployed; fall through to online APK conversion
    }
  }

  try {
    return await convertViaApkOnline(text, targetLang);
  } catch {
    throw new Error(
      'অনলাইন ভাষা রূপান্তর ব্যর্থ হয়েছে। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।'
    );
  }
}
