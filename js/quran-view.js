import { h, ar, icon, openPanel, loading, failure, fold, mainHead, part, backLink, subHead, toast, undoable } from './ui.js';
import { settings, save } from './store.js';
import { surahs, getSurah, parseTajwid, versePhonetic } from './quran.js';
import { LANG, t } from './i18n.js';
import { explainPicker } from './settings-view.js';
import { quranTools, isProgressPage, renderProgress, starButton, readButton, showStop } from './progress-view.js';
import { kahfCard, kahfReadButton } from './kahf.js';
import { revisedButton } from './revision-view.js';
import { recite, openAudioSettings, warm } from './recitation.js';
import { offlineButton } from './offline-view.js';
import { RULES, RULE_BY_ID } from './tajwid-rules.js';
import { ruleCard } from './tajwid-view.js';
import { openTafsir } from './tafsir-view.js';

const BASMALA = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ';

const marked = (surah, ayah) => settings.bookmarks.some((b) => b.surah === surah && (ayah == null || b.ayah === ayah));
const unmark = (surah, ayah) => save({ bookmarks: settings.bookmarks.filter((b) => b.surah !== surah || b.ayah !== ayah) });
const SHOWN = 3; // au-delà, la liste se déplie

/** Signets posés, du plus récent au plus ancien. Un toucher ramène au verset. */
function bookmarkCards(all, refresh) {
  const box = h('div', { class: 'bookmarks' });
  let open = false;
  const card = ({ surah, ayah }) => {
    const { name } = all[surah - 1];
    const row = h('div', { class: 'resume marked' },
      h('a', { href: `#/coran/${surah}/${ayah}` }, h('span', { class: 'resume-icon' }, icon('bookmarkOn')),
        h('span', { class: 'menu-text' }, h('strong', {}, name), h('span', { class: 'muted' }, `Verset ${ayah}`)), icon('next')),
      h('button', {
        type: 'button', class: 'icon-btn', 'aria-label': `Retirer le signet : ${name}, verset ${ayah}`,
        onclick: () => undoable('Signet retiré.', ['bookmarks'], () => { unmark(surah, ayah); row.classList.add('leaving'); setTimeout(() => { draw(); refresh(); }, 260); }, () => { draw(); refresh(); }),
      }, icon('close')));
    return row;
  };
  const draw = () => {
    const list = settings.bookmarks;
    box.replaceChildren(...(list.length ? [part(list.length > 1 ? `Mes signets (${list.length})` : 'Mon signet', null,
      h('div', {}, (open ? list : list.slice(0, SHOWN)).map(card)),
      list.length > SHOWN && h('button', { type: 'button', class: 'btn quiet', onclick: () => { open = !open; draw(); } }, open ? 'Réduire' : `Voir les ${list.length} signets`))] : []));
  };
  draw();
  return box;
}

/** Bouton sous un verset : pose un signet, ou le retire. */
function bookmarkButton(surah, ayah) {
  const button = h('button', {
    type: 'button', class: 'icon-btn mark-btn', 'data-ayah': ayah,
    onclick: () => {
      const here = marked(surah.id, ayah);
      if (here) unmark(surah.id, ayah); else save({ bookmarks: [{ surah: surah.id, ayah }, ...settings.bookmarks] });
      showBookmark(button.closest('.verses'), surah.id);
      toast(here ? 'Signet retiré.' : 'Signet posé. Tu le retrouves en haut de la page Coran.');
    },
  });
  return button;
}

const TOUCHES = ['touchstart', 'pointerdown', 'wheel', 'keydown'];

/** Place le verset juste sous la barre et l'y garde si la page bouge encore, jusqu'au premier geste ou 4 secondes. */
function settleOn(verse, article) {
  const bar = article.querySelector('.reader-bar');
  const place = () => scrollTo(0, Math.max(0, verse.getBoundingClientRect().top + scrollY - bar.offsetHeight - 10));
  const watch = new ResizeObserver(place);
  const stop = () => { watch.disconnect(); clearTimeout(timer); TOUCHES.forEach((name) => removeEventListener(name, stop, true)); };
  const timer = setTimeout(stop, 4000);
  TOUCHES.forEach((name) => addEventListener(name, stop, { capture: true, passive: true }));
  place();
  watch.observe(article);
  return stop;
}

/** Montre le verset où l'on arrive, puis s'efface. Un signet garde sa propre couleur. */
function light(verse) {
  verse.classList.add('lit');
  setTimeout(() => verse.classList.remove('lit'), 2600);
}

/** Met à jour les boutons et le contour du verset marqué. */
function showBookmark(list, surah) {
  for (const button of list.querySelectorAll('.mark-btn')) {
    const on = marked(surah, Number(button.dataset.ayah));
    if (button.childElementCount && button.classList.contains('on') === on) continue;
    button.classList.toggle('on', on);
    const verse = button.closest('.verse');
    verse.classList.toggle('bookmarked', on);
    if (!on) verse.classList.remove('lit');
    button.setAttribute('aria-pressed', String(on));
    button.setAttribute('aria-label', t(on ? 'Retirer le signet' : 'Poser le signet ici'));
    button.replaceChildren(icon(on ? 'bookmarkOn' : 'bookmark'));
  }
}

/** Gros bouton de reprise, avec de quoi l'effacer. */
function resume(surah) {
  const place = settings.lastRead;
  const box = h('div', { class: 'resume' },
    h('a', { href: `#/coran/${surah.id}/${place.ayah}` }, h('span', { class: 'resume-icon' }, icon('play')),
      h('span', { class: 'menu-text' }, h('strong', {}, 'Reprendre la lecture'), h('span', {}, `${surah.name}, verset ${place.ayah}`))),
    h('button', {
      type: 'button', class: 'icon-btn', 'aria-label': 'Effacer la reprise',
      onclick: () => {
        const hide = () => { box.classList.add('leaving'); setTimeout(() => { if (!settings.lastRead) box.hidden = true; }, 260); };
        undoable('Reprise effacée. Elle reviendra à ta prochaine lecture.', ['lastRead'], () => { save({ lastRead: null }); hide(); }, () => { box.hidden = false; box.classList.remove('leaving'); });
      },
    }, icon('close')));
  return box;
}

function surahList(all, current) {
  const list = h('ol', { class: 'surahs' });
  const draw = (query = '') => {
    const q = fold(query);
    const found = all.filter((s) => !q || String(s.id) === q || [s.name, s.latin, s.meaning, s.fr, s.ar].some((x) => fold(x).includes(q)));
    list.replaceChildren(...(found.length ? found.map((s) => h('li', {},
      h('a', { href: `#/coran/${s.id}`, 'aria-current': s.id === current ? 'page' : null },
        h('span', { class: 'num id' }, String(s.id)),
        h('span', { class: 'names' }, h('strong', {}, s.name),
          h('span', { class: 'muted' }, h('bdi', {}, s.meaning), !current && ' · ', !current && `${s.verses} versets`)),
        h('span', { class: 'surah-end' }, marked(s.id) && icon('bookmarkOn'), ar(s.ar, 'surah-ar'))))) : [h('li', { class: 'state' }, `Aucune sourate pour « ${query} ».`)]));
  };
  draw();
  const kahfSlot = h('div', {});
  const drawKahf = () => kahfSlot.replaceChildren(kahfCard(drawKahf));
  drawKahf();
  const last = settings.lastRead && all[settings.lastRead.surah - 1];
  return h('div', { class: 'surah-list' },
    mainHead('Coran'),
    !current && kahfSlot,
    last && !current && resume(last),
    !current && bookmarkCards(all, () => draw(list.parentElement?.querySelector('input')?.value)),
    !current && part('Mes lectures', null, quranTools(all)),
    part('Les sourates', null, h('input', {
      type: 'search', class: 'field search', placeholder: 'Nom ou numéro de sourate', 'aria-label': 'Chercher une sourate',
      oninput: (e) => draw(e.target.value),
    }),
    list));
}

export function verseText(verse) {
  const nodes = parseTajwid(verse.text).map(({ text, rule }) =>
    rule ? h('span', { class: 'tj', 'data-rule': rule, style: `--c:var(--tj-${rule})` }, text) : text);
  const number = Number(verse.key.split(':')[1]).toLocaleString('ar-EG', { useGrouping: false });
  return h('p', { class: 'quran', lang: 'ar', dir: 'rtl' }, nodes, ' ', h('span', { class: 'ayah-end' }, `﴿${number}﴾`));
}

const COLORED = RULES.filter((r) => r.color);
const swatch = (rule, cls) => h('span', { class: cls, style: `background:var(--tj-${rule.id})` });

const openRule = (rule) => openPanel('Règle de tajwid', ruleCard(rule),
  h('button', { type: 'button', class: 'btn', onclick: openMeanings }, 'Voir toutes les couleurs'));

/** Volet : chaque couleur, le nom de sa règle et sa définition. */
function openMeanings() {
  const list = h('ul', { class: 'meanings' });
  const draw = () => {
    const lang = settings.tajwidLang;
    list.replaceChildren(...COLORED.map((r) => h('li', {}, h('button', { type: 'button', onclick: () => openRule(r) },
      swatch(r, 'swatch'),
      h('span', {},
        h('span', { class: 'names' }, lang !== 'ar' && h('strong', {}, r.fr), ar(r.ar)),
        lang !== 'ar' && h('span', { class: 'sub' }, [r.sub, r.beats].filter(Boolean).join(' · ')),
        lang !== 'ar' && h('span', { class: 'def' }, r.dfr),
        lang !== 'fr' && ar(r.dar, 'def'))))));
  };
  draw();
  openPanel('Signification des couleurs',
    explainPicker(draw),
    list);
}

/** Encadré en tête de sourate : les couleurs présentes dans cette sourate. */
function colorKey(verseList) {
  const used = new Set([...verseList.querySelectorAll('.tj')].map((el) => el.dataset.rule));
  return h('details', {
    class: 'color-key', open: settings.reader.key !== false,
    ontoggle: (e) => save({ reader: { ...settings.reader, key: e.currentTarget.open } }),
  },
  h('summary', {}, 'Que veulent dire les couleurs ?', icon('next')),
  h('p', { class: 'muted' }, 'Touche une couleur, ou une lettre colorée du texte, pour lire sa définition.'),
  h('ul', {}, COLORED.filter((r) => used.has(r.id)).map((r) => h('li', {},
    h('button', { type: 'button', onclick: () => openRule(r) }, swatch(r, 'dot'), r.fr)))));
}

/** iPad : la liste des sourates à côté du texte, ou le texte sur toute la largeur. */
function showList() {
  const view = document.getElementById('view');
  view.classList.toggle('list-off', settings.listOff);
  const button = view.querySelector('.list-toggle');
  button?.setAttribute('aria-pressed', String(!settings.listOff));
}

function reader(surah, verses, all) {
  const root = h('article', { class: 'reader', 'data-surah': surah.id });
  const apply = () => {
    const { colors, translation, phonetic, mask, size } = settings.reader;
    root.classList.toggle('masked', Boolean(mask));
    root.classList.toggle('plain', !colors);
    root.classList.toggle('no-translation', !translation);
    root.classList.toggle('no-phonetic', !phonetic);
    root.style.setProperty('--quran-size', `${size}px`);
  };
  const set = (patch) => { save({ reader: { ...settings.reader, ...patch } }); apply(); };
  const option = (key, label, hint) => h('label', { class: 'setting switch' },
    h('span', {}, label, hint && h('small', { class: 'muted' }, hint)),
    h('input', { type: 'checkbox', role: 'switch', checked: settings.reader[key], onchange: (e) => set({ [key]: e.target.checked }) }));
  const openDisplay = () => openPanel('Affichage',
    LANG !== 'ar' && option('phonetic', 'Phonétique', 'Prononciation approximative, en lettres latines'),
    LANG !== 'ar' && option('translation', 'Traduction'),
    option('colors', 'Couleurs du tajwid'),
    option('mask', 'Masquer le texte', 'Pour réciter de mémoire : touche un verset pour le révéler'));
  const resize = (step, label, text) => h('button', {
    type: 'button', class: 'chip', 'aria-label': label,
    onclick: () => set({ size: Math.min(56, Math.max(22, settings.reader.size + step)) }),
  }, text);

  const sibling = (id, label, name) => {
    const s = all[id - 1];
    return s ? h('a', { href: `#/coran/${s.id}`, class: 'sibling' }, name === 'back' && icon('back'), h('span', { 'aria-label': `${label} : ${s.name}` }, s.name), name === 'next' && icon('next')) : h('span');
  };

  const verseList = h('ol', { class: 'verses' }, verses.map((v, i) => h('li', { class: 'verse', id: `v${i + 1}`, 'data-ayah': i + 1 },
      verseText(v),
      LANG !== 'ar' && h('p', { class: 'phonetic', lang: 'ar-Latn' }, versePhonetic(v)),
      v.full && h('p', { class: 'translation' }, v.full),
      v.note && h('details', { class: 'source foot-note' }, h('summary', {}, 'Note du traducteur'), h('p', {}, v.note)),
      h('div', { class: 'verse-actions' },
        h('span', { class: 'num muted' }, v.key),
        h('span', { class: 'spacer' }),
        h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Écouter à partir d’ici', onclick: () => recite(surah, i + 1) }, icon('play')),
        bookmarkButton(surah, i + 1),
        starButton(`v/${v.key}`),
        settings.khatm && readButton(surah, i + 1),
        h('button', { type: 'button', class: 'btn quiet', onclick: () => openTafsir(surah, v) }, 'Tafsir')))));

  showBookmark(verseList, surah.id);
  showStop(verseList, surah.id).catch(() => {});

  root.append(
    h('div', { class: 'reader-bar' },
      backLink('#/coran', 'Toutes les sourates'),
      h('button', { type: 'button', class: 'chip list-toggle', onclick: () => { save({ listOff: !settings.listOff }); showList(); } }, 'Sourates'),
      h('button', { type: 'button', class: 'chip', onclick: openDisplay }, 'Affichage'),
      h('button', { type: 'button', class: 'chip', onclick: openMeanings }, 'Couleurs'),
      h('span', { class: 'spacer' }),
      resize(-3, 'Réduire le texte', 'A−'), resize(3, 'Agrandir le texte', 'A+')),
    h('header', { class: 'surah-head' },
      h('h1', {}, surah.name), ar(surah.ar, 'surah-title'),
      h('p', { class: 'muted' }, h('bdi', {}, surah.meaning), ' · ', `${surah.verses} versets`, ' · ', surah.place === 'makkah' ? 'Mecquoise' : 'Médinoise')),
    surah.bismillah ? h('p', { class: 'quran basmala', lang: 'ar', dir: 'rtl' }, BASMALA) : '',
    h('div', { class: 'listen-row' },
      h('button', { type: 'button', class: 'btn', onclick: () => recite(surah, 1) }, icon('play'), 'Écouter la sourate'),
      h('button', { type: 'button', class: 'btn quiet', onclick: openAudioSettings }, 'Récitateur')),
    offlineButton(surah),
    colorKey(verseList), verseList,
    revisedButton(surah), kahfReadButton(surah),
    h('nav', { class: 'siblings', 'aria-label': 'Sourates voisines' },
      sibling(surah.id - 1, 'Sourate précédente', 'back'), sibling(surah.id + 1, 'Sourate suivante', 'next')));

  // Toucher une lettre colorée ouvre la règle correspondante.
  root.addEventListener('click', (e) => {
    if (settings.reader.mask && e.target.closest('.quran')) { e.target.closest('.verse')?.classList.toggle('revealed'); return; }
    const rule = RULE_BY_ID[e.target.closest?.('.tj')?.dataset.rule];
    if (rule && settings.reader.colors) openRule(rule);
  });
  apply();
  return root;
}

export function renderQuran(root, [surahId, ayah]) {
  if (isProgressPage(surahId)) return renderProgress(root, surahId);
  const id = Number(surahId) || null;
  let alive = true;
  let observer;
  let release;
  const left = new AbortController();
  root.classList.add('quran-layout');
  root.classList.toggle('reading', Boolean(id));
  root.classList.toggle('list-off', Boolean(id) && settings.listOff);

  const start = async () => {
    root.replaceChildren(loading());
    try {
      const all = await surahs();
      const surah = id && all[id - 1];
      if (!alive) return;
      if (!surah) { root.replaceChildren(surahList(all)); return; }

      const slot = h('div', { class: 'reader-slot' }, loading());
      root.replaceChildren(surahList(all, id), slot);
      root.querySelector('[aria-current]')?.scrollIntoView({ block: 'center' });
      const verses = await getSurah(id);
      if (!alive) return;
      const article = reader(surah, verses, all);
      warm(id);
      slot.replaceChildren(article);
      showList();

      // La police change la hauteur des versets : on l'attend avant de se placer, sans bloquer hors ligne.
      await Promise.race([Promise.allSettled([document.fonts?.load('28px "Amiri Quran"', BASMALA), document.fonts?.ready]), new Promise((done) => { setTimeout(done, 1200); })]);
      if (!alive) return;
      const target = ayah && article.querySelector(`#v${Number(ayah)}`);
      if (target) { release = settleOn(target, article); light(target); } else scrollTo(0, 0);

      // Mémorise le verset lu : celui qui passe sous la barre, en haut de l'écran.
      // Consulter un verset en passant (favori, exemple) ne déplace pas la reprise : il faut lire quelques secondes et défiler.
      const opened = Date.now();
      let moved = false;
      addEventListener('scroll', () => { if (Date.now() - opened > 5000) moved = true; }, { passive: true, signal: left.signal });
      observer = new IntersectionObserver((entries) => {
        const seen = entries.find((x) => x.isIntersecting);
        if (seen && moved) save({ lastRead: { surah: id, ayah: Number(seen.target.dataset.ayah) } });
      }, { rootMargin: '-20% 0px -78% 0px' });
      article.querySelectorAll('.verse').forEach((v) => observer.observe(v));
    } catch {
      if (alive) root.replaceChildren(subHead('Coran', '#/coran'),
        failure('Impossible de charger le texte. Vérifie la connexion ; une sourate déjà ouverte reste lisible hors ligne.', start));
    }
  };
  start();

  return () => { alive = false; left.abort(); release?.(); observer?.disconnect(); root.classList.remove('quran-layout', 'reading', 'list-off'); };
}
