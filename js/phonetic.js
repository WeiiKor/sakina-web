// Phonétique générée depuis l'arabe vocalisé, en écriture française, turque ou anglaise.
// Aide à la lecture, forcément approximative : elle ne remplace pas l'écoute ni un enseignant.

const STYLES = {
  fr: {
    letters: { ب: 'b', ت: 't', ث: 'th', ج: 'j', ح: 'h', خ: 'kh', د: 'd', ذ: 'dh', ر: 'r', ز: 'z', س: 's', ش: 'ch', ص: 's', ض: 'd', ط: 't', ظ: 'dh', ع: '‘', غ: 'gh', ف: 'f', ق: 'q', ك: 'k', ل: 'l', م: 'm', ن: 'n', ه: 'h', و: 'w', ي: 'y' },
    short: () => ({ a: 'a', i: 'i', u: 'ou' }),
    long: { a: 'â', i: 'î', u: 'oû' },
  },
  en: {
    letters: { ب: 'b', ت: 't', ث: 'th', ج: 'j', ح: 'h', خ: 'kh', د: 'd', ذ: 'dh', ر: 'r', ز: 'z', س: 's', ش: 'sh', ص: 's', ض: 'd', ط: 't', ظ: 'dh', ع: '‘', غ: 'gh', ف: 'f', ق: 'q', ك: 'k', ل: 'l', م: 'm', ن: 'n', ه: 'h', و: 'w', ي: 'y' },
    short: () => ({ a: 'a', i: 'i', u: 'u' }),
    long: { a: 'ā', i: 'ī', u: 'ū' },
  },
  tr: {
    letters: { ب: 'b', ت: 't', ث: 's', ج: 'c', ح: 'h', خ: 'h', د: 'd', ذ: 'z', ر: 'r', ز: 'z', س: 's', ش: 'ş', ص: 's', ض: 'd', ط: 't', ظ: 'z', ع: '‘', غ: 'ğ', ف: 'f', ق: 'k', ك: 'k', ل: 'l', م: 'm', ن: 'n', ه: 'h', و: 'v', ي: 'y' },
    // Le turc note l'emphase par la voyelle : kalın harflerden sonra a/ı/u, ince harflerden sonra e/i/ü.
    short: (c) => 'خصضطظغق'.includes(c) ? { a: 'a', i: 'ı', u: 'u' } : { a: 'رحع'.includes(c) ? 'a' : 'e', i: 'i', u: 'ü' },
    long: { a: 'â', i: 'î', u: 'û' },
  },
};

const FATHA = '\u064e';
const DAMMA = '\u064f';
const KASRA = '\u0650';
const SHADDA = '\u0651';
const SUKUN = '\u0652';
const MADDAH = '\u0653';
const DAGGER = '\u0670';
const TANWIN = { '\u064b': 'a', '\u064c': 'u', '\u064d': 'i' };
const SMALL_MEEM = /[\u06e2\u06ed]/;
const HAMZAS = 'ءأإؤئ';
const ALIFS = 'اٲى';
const NAMES = { ا: 'alif', ل: 'lâm', م: 'mîm', ص: 'sâd', ر: 'râ', ك: 'kâf', ه: 'hâ', ي: 'yâ', ى: 'yâ', ع: '‘ayn', ط: 'tâ', س: 'sîn', ح: 'hâ', ق: 'qâf', ن: 'noûn' };
const NAMES_TR = { ص: 'sâd', ق: 'kâf', ن: 'nûn' };

// Mots courants dont l'orthographe usuelle omet un « a » long.
const M = '[\u064b-\u0652]*';
const HIDDEN_ALIF = [
  new RegExp(`(إ${M}ل${FATHA})(?=ه)`, 'g'),
  new RegExp(`((?:^|\\s)[وفب]?${M}ه${FATHA})(?=ذ)`, 'g'),
  new RegExp(`(ذ${FATHA})(?=ل${KASRA}ك)`, 'g'),
  new RegExp(`(ح${SUKUN}م${FATHA})(?=ن)`, 'g'),
  new RegExp(`(س${M}م${FATHA})(?=و${FATHA}ا?ت|و${FATHA}ات)`, 'g'),
  new RegExp(`((?:^|\\s)[وف]?${M}ل${FATHA})(?=ك${KASRA}ن)`, 'g'),
  new RegExp(`(أ${DAMMA}ول${FATHA})(?=ئ)`, 'g'),
];

// Le texte tajwid de Quran.com écrit certains « آ » après l'article comme de simples « أ » (al-âkhira, al-âyât…).
const LONG_HAMZA = new RegExp(`(ل${SUKUN}أ${FATHA})(?=خ[${KASRA}${FATHA}]ر|ي${FATHA}(?:ـ?${DAGGER}ت|ة)|ث${KASRA}م${KASRA}|ف${KASRA}ل|ف${FATHA}ا|ص${FATHA}ا|م${KASRA}ر${DAMMA}|م${KASRA}ن${KASRA}|ك${KASRA}ل|ل${KASRA}ه|ز${KASRA}ف|ن${FATHA}(?:\\s|$))`, 'g');

const isMark = (c) => /\p{M}/u.test(c);

/** Découpe un mot en lettres accompagnées de leurs signes. */
function split(word) {
  const out = [];
  for (const c of word) {
    if (c === 'ـ' || c === '\u200c') continue;
    if (c === '\u0654' && out.length) { out.push({ c: 'ء', m: '' }); continue; }
    if (isMark(c)) { if (out.length) out.at(-1).m += c; } else if (c === 'آ') out.push({ c: 'ء', m: FATHA }, { c: 'ا', m: '' });
    else if (/\p{L}/u.test(c)) out.push({ c, m: '' });
  }
  out.forEach((x, i) => {
    // « لاَ » : certains textes posent la voyelle sur l'alif au lieu de la lettre qui précède.
    const before = out[i - 1];
    if (x.c === 'ا' && before && !/[\u064b-\u0652]/.test(before.m) && /[\u064e\u0651]/.test(x.m)) { before.m += x.m; x.m = ''; }
    // Ya écrit sans points.
    if (x.c === 'ى' && /[\u064b-\u0652]/.test(x.m)) x.c = 'ي';
  });
  // و، ف، ب، ك + article ou hamza de liaison : l'alif ne se prononce pas.
  const [a, b, c, d] = out;
  if (c && 'وفبك'.includes(a.c) && b.c === 'ا' && !b.m && (c.m.includes(SUKUN) || (c.c === 'ل' && !c.m && d))) {
    b.c = 'ٱ';
    if (!a.m && 'وف'.includes(a.c)) a.m = FATHA;
  }
  // Voyelles omises mais évidentes devant une lettre d'allongement.
  out.forEach((x, i) => {
    const after = out[i + 1];
    if (/[\u064b-\u0650\u0652]/.test(x.m) || x.m.includes(DAGGER) || 'اٱىٲ'.includes(x.c)) return;
    if (x.c === 'إ') x.m += KASRA;
    else if (after && !/[\u064b-\u0652]/.test(after.m) && !x.m.includes(MADDAH)) {
      if (after.c === 'ا') x.m += FATHA;
      else if (i > 0 && after.c === 'و' && out[i + 2] && out[i + 2].c !== 'ا') x.m += DAMMA;
      else if (i > 0 && after.c === 'ي' && out[i + 2]) x.m += KASRA;
    }
  });
  return out;
}

const vowelOf = (m) => (m.includes(FATHA) ? 'a' : m.includes(KASRA) ? 'i' : m.includes(DAMMA) ? 'u' : '');
const tanwinOf = (m) => {
  for (const k in TANWIN) if (m.includes(k)) return TANWIN[k];
  return SMALL_MEEM.test(m) ? vowelOf(m) : '';
};
const isBare = (x) => x && !vowelOf(x.m) && !tanwinOf(x.m) && !x.m.includes(SHADDA);

function word(letters, style, { first, pause, lang, quran }) {
  const L = STYLES[style];
  let out = '';
  let i = 0;
  let joined = false;

  // Lettres isolées qui ouvrent certaines sourates (Alif-lâm-mîm…).
  if (quran && letters.length <= 5 && letters.some((x) => x.m.includes(MADDAH) || letters.length === 2)
    && letters.every((x) => !vowelOf(x.m) && !x.m.includes(SUKUN) && !x.m.includes(SHADDA) && NAMES[x.c])) {
    return { text: letters.map((x) => (lang === 'tr' && NAMES_TR[x.c]) || NAMES[x.c]).join('-').replace(/[âîû]|oû/g, (v) => (lang === 'en' ? { â: 'ā', î: 'ī', û: 'ū', oû: 'ū' }[v] : v)), joined: false };
  }

  for (let k = 0; k + 2 < letters.length; k++) { // « Allah » : a long non écrit
    if (letters[k].c === 'ل' && letters[k + 1].c === 'ل' && letters[k + 1].m.includes(SHADDA) && letters[k + 2].c === 'ه'
      && (k + 3 === letters.length || letters[k + 3].c === 'م')) {
      letters[k + 1].m = SHADDA + FATHA + DAGGER;
      if (isBare(letters[k])) letters[k].skip = true;
    }
  }

  while (i < letters.length) {
    const { c, m, skip } = letters[i];
    const next = letters[i + 1];
    if (skip) { i++; continue; }
    // « lil- » : li + article devant une lettre solaire (linnâs).
    if (c === 'ل' && !m && letters[i - 1]?.c === 'ل' && next?.m.includes(SHADDA)) { i++; continue; }

    const wasl = c === 'ٱ' || (c === 'ا' && !m && i === 0);
    if (wasl) {
      const article = next?.c === 'ل';
      if (i === 0 && first) out += article ? (style === 'tr' && letters[i + 2]?.c !== 'ل' ? 'e' : 'a') : letters[i + 2]?.m.includes(DAMMA) ? L.short('').u : 'i';
      else if (i === 0) joined = true;
      i++;
      if (article && isBare(next) && !next.skip) {
        const after = letters[i + 1];
        if (after?.m.includes(SHADDA)) out += `${L.letters[after.c]}-`; // lettre solaire : le lam s'assimile
        else out += 'l-';
        if (after?.m.includes(SHADDA)) after.m = after.m.replace(SHADDA, '');
        i++;
      }
      continue;
    }

    if (ALIFS.includes(c) && !vowelOf(m)) {
      if (tanwinOf(m)) {
        out = out.replace(/[ae]$/, ''); // la voyelle est déjà notée sur la lettre précédente
        out += pause && !next ? L.long.a : `${L.short(letters[i - 1]?.c ?? '')[tanwinOf(m)]}n`;
      }
      else if (m.includes(DAGGER)) out += L.long.a;
      i++;
      continue;
    }
    if (c === 'ۥ' || c === 'ۦ') { i++; continue; }

    const last = i === letters.length - 1 || (letters.slice(i + 1).every((x) => 'ۥۦ'.includes(x.c)));
    let cons = HAMZAS.includes(c) || ALIFS.includes(c) ? (i === 0 || out.endsWith('-') ? '' : '’')
      : c === 'ة' ? (last && pause ? 'h' : 't') : L.letters[c] ?? '';
    if (m.includes(SHADDA) && i > 0 && cons) cons = cons[0] + cons;
    out += cons;
    i++;

    const tanwin = tanwinOf(m);
    if (tanwin) {
      const end = letters.slice(i).every((x) => ALIFS.includes(x.c));
      if (pause && end) out += tanwin === 'a' && c !== 'ة' ? L.long.a : '';
      else out += `${L.short(c)[tanwin]}n`;
      while (i < letters.length && ALIFS.includes(letters[i].c) && isBare(letters[i])) i++;
      continue;
    }

    const v = vowelOf(m);
    if (!v) { if (m.includes(DAGGER)) out += L.long.a; continue; }
    if (last && pause && !m.includes(DAGGER)) { i = letters.length; continue; }

    const follow = letters[i];
    const hasSukun = follow?.m.includes(SUKUN);
    let long = m.includes(DAGGER) && v === 'a';
    if (follow && !long && isBare(follow)) {
      if (v === 'a' && ALIFS.includes(follow.c)) { long = true; i++; }
      else if (v === 'a' && follow.c === 'و' && follow.m.includes(DAGGER)) { long = true; i++; }
      else if (v === 'i' && 'يىۦ'.includes(follow.c)) { long = true; i++; }
      else if (v === 'u' && 'وۥ'.includes(follow.c) && !(letters[i + 1]?.c === 'ا' && tanwinOf(letters[i + 1].m))) { long = true; i++; }
    } else if (long && follow && isBare(follow) && ALIFS.includes(follow.c) && !hasSukun) i++;
    out += long ? L.long[v] : L.short(c)[v];
  }
  return { text: out, joined };
}

const capital = (s, lang) => s.replace(/\p{L}/u, (c) => c.toLocaleUpperCase(lang));

const bare = (s) => s.replace(/\p{M}/gu, '');
const NOTE = /(^|\s)(مرات|مرة|ثلاثا|يقول|ويقول|قال|وقال|فقال|فليقل|كل صلاة|إذا أصبح|إذا أمسى|بعد السلام)(\s|$)/;
const vocalised = (s) => (s.match(/[\u064b-\u0650\u0652]/g) || []).length > bare(s).replace(/\s/g, '').length * 0.3;

/** Texte arabe vocalisé → phonétique. Les ponctuations (et ۝) marquent les pauses. */
export function phonetic(arabic, wanted, { quran = false } = {}) {
  const lang = STYLES[wanted] ? wanted : 'en';
  let text = arabic;
  text = text.replace(/ص\p{M}*ل\p{M}*ى\p{M}* ا\p{M}*ل\p{M}*ل\p{M}*ه\p{M}* ع\p{M}*ل\p{M}*ي\p{M}*ه\p{M}* و\p{M}*س\p{M}*ل\p{M}*م\p{M}*/gu, '');
  // Consignes (« trois fois », « le soir, on dit… ») : à lire, pas à réciter.
  if (!quran) text = text.replace(/[([][^()[\]]*[)\]]/g, (g) => (NOTE.test(bare(g.slice(1, -1))) || !vocalised(g) ? '،' : g));
  if (quran) text = text.replace(LONG_HAMZA, `$1${DAGGER}`);
  for (const re of HIDDEN_ALIF) text = text.replace(re, `$1${DAGGER}`);
  const phrases = text.split(/[،.؛:!؟?()[\]﴿﴾«»۝,]+/).map((p) => (quran ? p : p.replace(/\s\S+\s+(?=م\p{M}*ر\p{M}*ا\p{M}*ت)\S+.*$/u, '')).trim())
    .filter((p) => p && (quran || (vocalised(p) && !NOTE.test(bare(p)))));
  return phrases.map((phrase) => {
    const words = phrase.split(/\s+/).map(split).filter((w) => w.length);
    let out = '';
    words.forEach((letters, n) => {
      const { text: t, joined } = word(letters, lang, { first: n === 0, pause: n === words.length - 1, lang, quran });
      out += (n && !joined ? ' ' : n ? '-' : '') + t;
    });
    return capital(out, lang);
  }).filter(Boolean).join(', ');
}
