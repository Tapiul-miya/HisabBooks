// Offline Bengali <-> English phonetic transliteration utility for Android / Capacitor APK
// Preserves all numbers (0-9), time syntax (am, pm, to, till, until, start, stop),
// unit suffixes (M, H), backticks, math operators, parentheses, and exact newlines.

const EN_TO_BN_DICT: Record<string, string> = {
  // Common schedule & vehicle words
  anytext: 'এনিটেক্সট',
  trip: 'ট্রিপ',
  trips: 'ট্রিপ',
  jcb: 'জেসিবি',
  tractor: 'ট্র্যাক্টর',
  trolley: 'ট্রলি',
  harvester: 'হার্ভেস্টার',
  diesel: 'ডিজেল',
  petrol: 'পেট্রোল',
  fuel: 'জ্বালানি',
  oil: 'তেল',
  bigha: 'বিঘা',
  katha: 'কাঠা',
  hour: 'ঘণ্টা',
  hours: 'ঘণ্টা',
  road: 'রোড',
  field: 'মাঠ',
  land: 'জমি',
  work: 'কাজ',
  extra: 'অতিরিক্ত',
  vip: 'ভিআইপি',
  ok: 'ওকে',
  dhaan: 'ধান',
  dhan: 'ধান',
  kata: 'কাটা',
  chash: 'চাষ',
  chas: 'চাষ',
  mati: 'মাটি',
  bali: 'বালি',
  it: 'ইট',
  pathor: 'পাথর',
  bag: 'বস্তা',
  bags: 'বস্তা',
  // Common Bengali names & surnames
  arun: 'অরুণ',
  sapon: 'স্বপন',
  swapan: 'স্বপন',
  manasaram: 'মনসারাম',
  mansaram: 'মনসারাম',
  akhuli: 'আখুলি',
  nondi: 'নন্দী',
  nandi: 'নন্দী',
  kundu: 'কুন্ডু',
  bauri: 'বাউরি',
  bouri: 'বাউরি',
  nayok: 'নায়ক',
  nayek: 'নায়েক',
  nayak: 'নায়ক',
  ghosh: 'ঘোষ',
  ghos: 'ঘোষ',
  bagdi: 'বাগদি',
  vandari: 'ভান্ডারী',
  bhandari: 'ভান্ডারী',
  das: 'দাস',
  de: 'দে',
  dey: 'দে',
  mondal: 'মন্ডল',
  mandal: 'মন্ডল',
  biswas: 'বিশ্বাস',
  roy: 'রায়',
  ray: 'রায়',
  paul: 'পাল',
  pal: 'পাল',
  sen: 'সেন',
  bose: 'বসু',
  mitra: 'মিত্র',
  dutta: 'দত্ত',
  datta: 'দত্ত',
  sarkar: 'সরকার',
  sardar: 'সর্দার',
  haldar: 'হালদার',
  halder: 'হালদার',
  patra: 'পাত্র',
  bera: 'বেড়া',
  maiti: 'মাইতি',
  maity: 'মাইতি',
  jana: 'জানা',
  manna: 'মান্না',
  hazra: 'হাজরা',
  khan: 'খান',
  sheikh: 'শেখ',
  sk: 'শেখ',
  mondol: 'মন্ডল',
  molla: 'মোল্লা',
  islam: 'ইসলাম',
  ali: 'আলী',
  rahman: 'রহমান',
  rahim: 'রহিম',
  karim: 'করিম',
  rahul: 'রাহুল',
  gorib: 'গরিব',
  garib: 'গরিব',
  tarok: 'তারক',
  tarak: 'তারক',
  kajol: 'কাজল',
  kajal: 'কাজল',
  manik: 'মানিক',
  dhononjoy: 'ধনঞ্জয়',
  dhananjoy: 'ধনঞ্জয়',
  sumvunath: 'শম্ভুনাথ',
  shambhunath: 'শম্ভুনাথ',
  barun: 'বরুণ',
  nobin: 'নবীন',
  nabin: 'নবীন',
  ramkrisno: 'রামকৃষ্ণ',
  ramkrishna: 'রামকৃষ্ণ',
  bidhan: 'বিধান',
  kornodeb: 'কর্ণদেব',
  karnadev: 'কর্ণদেব',
  vogiroth: 'ভগীরথ',
  bhagirath: 'ভগীরথ',
  sourup: 'সৌরূপ',
  sourov: 'সৌরভ',
  sourav: 'সৌরভ',
  raghunath: 'রঘুনাথ',
  voirob: 'ভৈরব',
  bhairab: 'ভৈরব',
  robin: 'রবিন',
  rabin: 'রবিন',
  alok: 'অলোক',
  basudeb: 'বাসুদেব',
  basudev: 'বাসুদেব',
  gopal: 'গোপাল',
  babu: 'বাবু',
  hiralal: 'হীরালাল',
  akal: 'অকাল',
  boren: 'বরেন',
  baren: 'বরেন',
  pores: 'পরেশ',
  paresh: 'পরেশ',
  bipottaron: 'বিপত্তারণ',
  bipattaran: 'বিপত্তারণ',
  ranjon: 'রঞ্জন',
  ranjan: 'রঞ্জন',
  tapiul: 'তাপিউল',
  kasim: 'কাসিম',
  kashem: 'কাশেম',
  hemti: 'হেমটি',
  md: 'মোঃ',
};

const BN_TO_EN_DICT: Record<string, string> = {
  এনিটেক্সট: 'Anytext',
  ট্রিপ: 'trip',
  জেসিবি: 'JCB',
  ট্র্যাক্টর: 'tractor',
  ট্রলি: 'trolley',
  ডিজেল: 'diesel',
  পেট্রোল: 'petrol',
  জ্বালানি: 'fuel',
  বিঘা: 'bigha',
  কাঠা: 'katha',
  ঘণ্টা: 'hour',
  রোড: 'road',
  মাঠ: 'field',
  জমি: 'land',
  কাজ: 'work',
  ধান: 'Dhan',
  কাটা: 'Kata',
  চাষ: 'Chash',
  মাটি: 'Mati',
  বালি: 'Bali',
  ইট: 'It',
  বস্তা: 'bag',
  ভিআইপি: 'VIP',
  ওকে: 'OK',
  অরুণ: 'Arun',
  স্বপন: 'Sapon',
  সপন: 'Sapon',
  মনসারাম: 'Manasaram',
  আঁখুলি: 'Akhuli',
  আখুলি: 'Akhuli',
  নন্দী: 'Nandi',
  কুন্ডু: 'Kundu',
  কুণ্ডু: 'Kundu',
  বাউরি: 'Bauri',
  বাউরী: 'Bauri',
  নায়ক: 'Nayak',
  নায়েক: 'Nayek',
  ঘোষ: 'Ghosh',
  বাগদি: 'Bagdi',
  বাগদী: 'Bagdi',
  ভান্ডারী: 'Bhandari',
  ভাণ্ডারী: 'Bhandari',
  দাস: 'Das',
  দে: 'De',
  মন্ডল: 'Mandal',
  মণ্ডল: 'Mandal',
  বিশ্বাস: 'Biswas',
  রায়: 'Roy',
  পাল: 'Pal',
  সেন: 'Sen',
  বসু: 'Bose',
  মিত্র: 'Mitra',
  দত্ত: 'Dutta',
  সরকার: 'Sarkar',
  সর্দার: 'Sardar',
  হালদার: 'Haldar',
  পাত্র: 'Patra',
  বেড়া: 'Bera',
  মাইতি: 'Maity',
  জানা: 'Jana',
  মান্না: 'Manna',
  হাজরা: 'Hazra',
  খান: 'Khan',
  শেখ: 'Sheikh',
  মোল্লা: 'Molla',
  ইসলাম: 'Islam',
  আলী: 'Ali',
  রহমান: 'Rahman',
  রহিম: 'Rahim',
  করিম: 'Karim',
  রাহুল: 'Rahul',
  গরিব: 'Gorib',
  তারক: 'Tarok',
  কাজল: 'Kajol',
  মানিক: 'Manik',
  ধনঞ্জয়: 'Dhononjoy',
  শম্ভুনাথ: 'Sumvunath',
  বরুণ: 'Barun',
  নবীন: 'Nobin',
  রামকৃষ্ণ: 'Ramkrisno',
  বিধান: 'Bidhan',
  কর্ণদেব: 'Kornodeb',
  ভগীরথ: 'Vogiroth',
  সৌরূপ: 'Sourup',
  সৌরভ: 'Sourav',
  রঘুনাথ: 'Raghunath',
  ভৈরব: 'Voirob',
  রবিন: 'Robin',
  অলোক: 'Alok',
  বাসুদেব: 'Basudeb',
  গোপাল: 'Gopal',
  বাবু: 'Babu',
  হীরালাল: 'Hiralal',
  অকাল: 'Akal',
  বরেন: 'Boren',
  পরেশ: 'Pores',
  বিপত্তারণ: 'Bipottaron',
  রঞ্জন: 'Ranjon',
  তাপিউল: 'Tapiul',
  কাসিম: 'Kasim',
  হেমটি: 'Hemti',
};

const EN_CONSONANT_CLUSTERS: Array<[string, string]> = [
  ['chh', 'ছ'],
  ['ksh', 'ক্ষ'],
  ['sh', 'শ'],
  ['ch', 'চ'],
  ['kh', 'খ'],
  ['gh', 'ঘ'],
  ['jh', 'ঝ'],
  ['th', 'থ'],
  ['dh', 'ধ'],
  ['ph', 'ফ'],
  ['bh', 'ভ'],
  ['ng', 'ং'],
  ['ny', 'ঞ'],
  ['nd', 'ন্দ'],
  ['nt', 'ন্ত'],
  ['nj', 'ঞ্জ'],
  ['nk', 'ঙ্ক'],
  ['st', 'স্ত'],
  ['sk', 'স্ক'],
  ['sp', 'স্প'],
  ['tr', 'ত্র'],
  ['kr', 'ক্র'],
  ['pr', 'প্র'],
  ['br', 'ব্র'],
  ['gr', 'গ্র'],
  ['dr', 'দ্র'],
  ['sr', 'শ্র'],
  ['k', 'ক'],
  ['g', 'গ'],
  ['c', 'ক'],
  ['j', 'জ'],
  ['t', 'ত'],
  ['d', 'দ'],
  ['n', 'ন'],
  ['p', 'প'],
  ['f', 'ফ'],
  ['b', 'ব'],
  ['v', 'ভ'],
  ['m', 'ম'],
  ['y', 'য়'],
  ['r', 'র'],
  ['l', 'ল'],
  ['s', 'স'],
  ['h', 'হ'],
  ['w', 'ও'],
  ['x', 'ক্স'],
  ['z', 'জ'],
  ['q', 'ক'],
];

const EN_VOWEL_STANDALONE: Array<[string, string]> = [
  ['aa', 'আ'],
  ['ee', 'ঈ'],
  ['ii', 'ঈ'],
  ['oo', 'উ'],
  ['uu', 'ঊ'],
  ['oi', 'ঐ'],
  ['ou', 'ঔ'],
  ['ri', 'ঋ'],
  ['a', 'অ'],
  ['i', 'ই'],
  ['u', 'উ'],
  ['e', 'এ'],
  ['o', 'ও'],
];

const EN_VOWEL_KAR: Array<[string, string]> = [
  ['aa', 'া'],
  ['ee', 'ী'],
  ['ii', 'ী'],
  ['oo', 'ু'],
  ['uu', 'ূ'],
  ['oi', 'ৈ'],
  ['ou', 'ৌ'],
  ['ri', 'ৃ'],
  ['a', 'া'],
  ['i', 'ি'],
  ['u', 'ু'],
  ['e', 'ে'],
  ['o', ''],
];

function transliterateWordEnToBn(word: string): string {
  if (!word || !/[A-Za-z]/.test(word)) return word;
  const lower = word.toLowerCase();
  if (EN_TO_BN_DICT[lower]) {
    return EN_TO_BN_DICT[lower];
  }

  let out = '';
  let i = 0;
  let lastWasConsonant = false;

  while (i < lower.length) {
    const rest = lower.slice(i);

    if (lastWasConsonant) {
      let matchedVowel = false;
      for (const [pat, kar] of EN_VOWEL_KAR) {
        if (rest.startsWith(pat)) {
          // If 'o' is at the end of word and previous consonant wasn't silent, often 'ো'
          if (pat === 'o' && i + 1 === lower.length && out.length > 0) {
            out += 'ো';
          } else {
            out += kar;
          }
          i += pat.length;
          lastWasConsonant = false;
          matchedVowel = true;
          break;
        }
      }
      if (matchedVowel) continue;
    } else {
      let matchedStandalone = false;
      for (const [pat, v] of EN_VOWEL_STANDALONE) {
        if (rest.startsWith(pat)) {
          out += v;
          i += pat.length;
          lastWasConsonant = false;
          matchedStandalone = true;
          break;
        }
      }
      if (matchedStandalone) continue;
    }

    let matchedConsonant = false;
    for (const [pat, cons] of EN_CONSONANT_CLUSTERS) {
      if (rest.startsWith(pat)) {
        // Special handling for 'y' after vowel/consonant at end -> 'য়' or '্য'
        out += cons;
        i += pat.length;
        lastWasConsonant = pat !== 'ng' && pat !== 'y';
        matchedConsonant = true;
        break;
      }
    }
    if (matchedConsonant) continue;

    out += word[i];
    i += 1;
    lastWasConsonant = false;
  }

  return out;
}

const BN_CONSONANTS: Record<string, string> = {
  ক: 'k',
  খ: 'kh',
  গ: 'g',
  ঘ: 'gh',
  ঙ: 'ng',
  চ: 'ch',
  ছ: 'chh',
  জ: 'j',
  ঝ: 'jh',
  ঞ: 'n',
  ট: 't',
  ঠ: 'th',
  ড: 'd',
  ঢ: 'dh',
  ণ: 'n',
  ত: 't',
  থ: 'th',
  দ: 'd',
  ধ: 'dh',
  ন: 'n',
  প: 'p',
  ফ: 'ph',
  ব: 'b',
  ভ: 'bh',
  ম: 'm',
  য: 'j',
  র: 'r',
  ল: 'l',
  শ: 'sh',
  ষ: 'sh',
  স: 's',
  হ: 'h',
  'ড়': 'r',
  'ঢ়': 'rh',
  'য়': 'y',
  'ৎ': 't',
  'ং': 'ng',
  'ঃ': 'h',
  'ঁ': '',
};

const BN_INDEPENDENT_VOWELS: Record<string, string> = {
  অ: 'a',
  আ: 'a',
  ই: 'i',
  ঈ: 'i',
  উ: 'u',
  ঊ: 'u',
  ঋ: 'ri',
  এ: 'e',
  ঐ: 'oi',
  ও: 'o',
  ঔ: 'ou',
};

const BN_KARS: Record<string, string> = {
  'া': 'a',
  'ি': 'i',
  'ী': 'i',
  'ু': 'u',
  'ূ': 'u',
  'ৃ': 'ri',
  'ে': 'e',
  'ৈ': 'oi',
  'ো': 'o',
  'ৌ': 'ou',
};

function transliterateWordBnToEn(word: string): string {
  if (!word || !/[\u0980-\u09FF]/.test(word)) return word;
  if (BN_TO_EN_DICT[word]) {
    return BN_TO_EN_DICT[word];
  }

  const chars = Array.from(word);
  let out = '';

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const next = chars[i + 1];

    // Special conjuncts: ক্ষ, জ্ঞ
    if (ch === 'ক' && next === '্' && chars[i + 2] === 'ষ') {
      out += i === 0 ? 'kh' : 'ksh';
      i += 2;
      const after = chars[i + 1];
      if (!after || (!BN_KARS[after] && after !== '্' && i + 1 < chars.length)) {
        if (after && BN_CONSONANTS[after]) out += 'a';
      }
      continue;
    }
    if (ch === 'জ' && next === '্' && chars[i + 2] === 'ঞ') {
      out += 'g';
      i += 2;
      continue;
    }

    if (BN_INDEPENDENT_VOWELS[ch] !== undefined) {
      out += BN_INDEPENDENT_VOWELS[ch];
      continue;
    }

    if (BN_KARS[ch] !== undefined) {
      out += BN_KARS[ch];
      continue;
    }

    if (ch === '্') {
      continue;
    }

    if (BN_CONSONANTS[ch] !== undefined) {
      // Handle nukta combinations (ড+়, ঢ+়, য+়) if not precomposed
      if ((ch === 'ড' || ch === 'ঢ' || ch === 'য') && next === '়') {
        out += ch === 'য' ? 'y' : ch === 'ড' ? 'r' : 'rh';
        i += 1;
        const afterNukta = chars[i + 1];
        if (afterNukta && BN_CONSONANTS[afterNukta]) {
          out += 'o';
        }
        continue;
      }

      if (ch === 'ং' || ch === 'ৎ' || ch === 'ঃ' || ch === 'ঁ') {
        out += BN_CONSONANTS[ch];
        continue;
      }

      out += BN_CONSONANTS[ch];

      // Add inherent vowel 'o' or 'a' if followed directly by another consonant (not hasant, not kar, not end of word)
      if (next && next !== '্' && !BN_KARS[next] && BN_CONSONANTS[next] !== undefined) {
        if (next !== 'ং' && next !== 'ঃ' && next !== 'ঁ') {
          out += 'o';
        }
      }
      continue;
    }

    out += ch;
  }

  if (!out) return word;
  return out.charAt(0).toUpperCase() + out.slice(1);
}

function transliteratePhrase(phrase: string, targetLang: 'bn' | 'en'): string {
  const parts = phrase.split(/([ \t.']+)/);
  return parts
    .map((part) => {
      if (!part || /^[ \t.']+$/.test(part)) return part;
      return targetLang === 'bn'
        ? transliterateWordEnToBn(part)
        : transliterateWordBnToEn(part);
    })
    .join('');
}

export function convertScheduleTextOffline(
  rawText: string,
  targetLang: 'bn' | 'en'
): string {
  if (!rawText || !rawText.trim()) return rawText;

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

  const convertedMasked = masked.replace(phraseRegex, (phrase) => {
    const needsConversion =
      targetLang === 'bn'
        ? /[A-Za-z]/.test(phrase)
        : /[\u0980-\u09FF]/.test(phrase);
    if (!needsConversion) return phrase;
    return transliteratePhrase(phrase, targetLang);
  });

  return convertedMasked.replace(/\uE010(\d+)\uE011/g, (_m, idxStr) => {
    return protectedTokens[Number(idxStr)] ?? '';
  });
}
