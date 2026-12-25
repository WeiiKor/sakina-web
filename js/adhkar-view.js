// Rubrique Adhkar : les 132 chapitres et 267 invocations de Hisn al-Muslim, avec compteur.

import { h, ar, icon, undoable, loading, failure, fetchJSON, fold, mainHead, subHead, backLink, part, menu } from './ui.js';
import { LANG } from './i18n.js';
import { settings, save } from './store.js';
import { phonetic } from './phonetic.js';
import { starButton } from './progress-view.js';
import { renderTasbih } from './tools-view.js';
import { playList, toggle, isCurrent } from './recitation.js';

/** Récitation de l'invocation. item.a : son numéro chez hisnmuslim.com, associé en comparant les textes arabes. */
const audioOf = (item) => `https://www.hisnmuslim.com/audio/ar/${item.a}.mp3`;
const idOf = (chapter, index) => `d${chapter.id}-${index + 1}`;
const BY = 'Hisn al-Muslim';

function listen(chapter, at = 0) {
  const id = idOf(chapter, at);
  if (isCurrent(id)) { toggle(); return; }
  playList(chapter.items.map((item, i) => ({ title: `${chapter[LANG]} (${i + 1}/${chapter.items.length})`, url: audioOf(item), mark: idOf(chapter, i) })), at, BY);
}

// Chapitres mis en avant : ceux que l'on ouvre tous les jours.
const DAILY = [1, 27, 2, 3, 8, 9, 7, 69, 70, 10, 11, 12, 35, 34, 28, 96];

let bookPromise;
const book = () => (bookPromise ??= fetchJSON('data/adhkar.json').catch((e) => { bookPromise = null; throw e; }));


const search = (oninput) => h('input', {
  type: 'search', class: 'field search', placeholder: 'Chercher : voyage, sommeil, pardon…', 'aria-label': 'Chercher une invocation',
  oninput: (e) => oninput(e.target.value),
});
const findIn = (chapters, q) => chapters.filter((c) => [c.fr, c.tr, c.en, c.ar, ...c.items.map((x) => x[LANG])].some((s) => fold(s).includes(q)));
const results = (found, query) => h('ul', { class: 'chapters' }, found.length ? found.map(chapterLink) : h('li', { class: 'state' }, `Aucune invocation pour « ${query} ».`));

function renderBook(root, chapters) {
  const body = h('div', { class: 'parts' });
  const home = [
    part('Au quotidien', null, h('ul', { class: 'chapters' }, DAILY.map((id) => chapterLink(chapters[id - 1])))),
    part('Aller plus loin', null, menu([
      { href: '#/adhkar/tous', icon: 'book', title: 'Tous les chapitres', count: chapters.length },
      { href: '#/adhkar/tasbih', icon: 'adhkar', title: 'Tasbih' },
      { href: '#/coran/favoris', icon: 'star', title: 'Favoris' }])),
    h('p', { class: 'muted note' }, 'D’après Hisn al-Muslim (La Citadelle du musulman) de Sa‘id al-Qahtani.')];
  const draw = (query = '') => { const q = fold(query); body.replaceChildren(...(q ? [results(findIn(chapters, q), query)] : home)); };
  root.replaceChildren(mainHead('Adhkar'), search(draw), body);
  draw();
}

function renderAll(root, chapters) {
  const body = h('div', {});
  const draw = (query = '') => { const q = fold(query); body.replaceChildren(results(q ? findIn(chapters, q) : chapters, query)); };
  root.replaceChildren(subHead('Tous les chapitres', '#/adhkar'), search(draw), body);
  draw();
}

// Les comptes d'un chapitre restent trois heures après le dernier toucher : on peut quitter la page et revenir,
// et tout est prêt pour la prière suivante.
const KEEP = 3 * 3600e3;
const saidIn = (id) => { const s = settings.said[id]; return s && Date.now() - s.at < KEEP ? s.n : {}; };
function setSaid(id, index, times) {
  const fresh = Object.fromEntries(Object.entries(settings.said).filter(([, s]) => Date.now() - s.at < KEEP));
  save({ said: { ...fresh, [id]: { at: Date.now(), n: { ...saidIn(id), [index]: times } } } });
}

/** Invocations à dire d'un chapitre, et celles déjà dites. */
const toSayIn = (chapter) => chapter.items.map((item, i) => [item, i]).filter(([item]) => !item.info);
const saidCount = (chapter) => { const n = saidIn(chapter.id); return toSayIn(chapter).filter(([item, i]) => (n[i] || 0) >= item.n).length; };

function chapterLink(c) {
  const said = saidCount(c);
  const all = toSayIn(c).length;
  return h('li', {}, h('a', { href: `#/adhkar/${c.id}` },
    h('span', { class: 'names' }, h('strong', {}, c[LANG]), ar(c.ar, 'muted')),
    said > 0 ? h('span', { class: 'num said-count' }, said === all ? icon('check') : `${said}/${all}`) : h('span', { class: 'num muted' }, String(c.items.length))));
}

/** Compteur : un toucher par répétition. */
function counter(total, chapter, index, onchange) {
  let done = saidIn(chapter.id)[index] || 0;
  const label = h('span', { class: 'num' });
  const button = h('button', {
    type: 'button', class: 'counter',
    onclick: () => {
      done = done >= total ? 0 : done + 1;
      setSaid(chapter.id, index, done);
      navigator.vibrate?.(done === total ? 60 : 12);
      draw();
      onchange(done === total && index);
    },
  }, label);
  const draw = () => {
    label.textContent = done >= total ? '✓' : `${done} / ${total}`;
    button.style.setProperty('--done', `${(done / total) * 100}%`);
    button.classList.toggle('full', done >= total);
    button.setAttribute('aria-label', `${done} / ${total}`);
  };
  draw();
  return button;
}

function dhikr(item, index, chapter, onchange) {
  const sound = !item.info && LANG !== 'ar' && phonetic(item.ar, LANG);
  return h('li', { class: item.info ? 'dhikr info' : 'dhikr', id: idOf(chapter, index) },
    h('p', { class: 'dhikr-ar', lang: 'ar', dir: 'rtl' }, item.ar),
    sound && h('p', { class: 'phonetic', lang: 'ar-Latn' }, sound),
    LANG !== 'ar' && h('p', { class: 'meaning' }, item[LANG]),
    h('div', { class: 'dhikr-foot' },
      item.ref ? h('details', { class: 'source' }, h('summary', {}, 'Source'), h('p', { lang: 'ar', dir: 'rtl', class: 'ar' }, item.ref)) : h('span', { class: 'source' }),
      h('button', { type: 'button', class: 'icon-btn', 'aria-label': 'Écouter', onclick: () => listen(chapter, index) }, icon('play')),
      starButton(`d/${chapter.id}:${index + 1}`),
      !item.info && counter(item.n, chapter, index, onchange)));
}

function renderChapter(root, chapters, id) {
  const chapter = chapters[id - 1];
  const toSay = toSayIn(chapter);
  const isSaid = ([item, i]) => (saidIn(id)[i] || 0) >= item.n;
  const progress = h('div', { class: 'said', role: 'status' });
  const drawProgress = () => {
    const n = toSay.filter(isSaid).length;
    progress.hidden = toSay.length < 2 || !Object.values(saidIn(id)).some(Boolean);
    progress.replaceChildren(h('progress', { max: toSay.length, value: n, 'aria-label': 'Invocations dites' }),
      h('span', { class: 'num' }, n === toSay.length ? 'Tout est dit' : `${n} sur ${toSay.length} dites`),
      h('button', { type: 'button', class: 'btn quiet', onclick: () => undoable('Compteurs remis à zéro.', ['said'], () => { const { [id]: _, ...rest } = settings.said; save({ said: rest }); renderChapter(root, chapters, id); }, () => renderChapter(root, chapters, id)) }, 'Recommencer'));
  };
  /** Une invocation terminée amène doucement à la suivante. */
  const counted = (index) => {
    drawProgress();
    const next = index !== false && toSay.find((x) => x[1] > index && !isSaid(x));
    if (next) setTimeout(() => document.getElementById(idOf(chapter, next[1]))?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 380);
  };
  const list = h('ol', { class: 'dhikrs' }, chapter.items.map((item, i) => dhikr(item, i, chapter, counted)));
  drawProgress();

  list.classList.toggle('no-phonetic', !settings.adhkarPhonetic);
  const link = (c, dir) => (c ? h('a', { href: `#/adhkar/${c.id}`, class: 'sibling' }, dir === 'back' && icon('back'), h('span', {}, c[LANG]), dir === 'next' && icon('next')) : h('span'));

  root.replaceChildren(h('article', { class: 'chapter' },
    h('div', { class: 'chapter-bar' },
      backLink('#/adhkar'),
      LANG !== 'ar' && h('button', {
        type: 'button', class: 'chip', 'aria-pressed': String(settings.adhkarPhonetic),
        onclick: (e) => {
          save({ adhkarPhonetic: !settings.adhkarPhonetic });
          e.currentTarget.setAttribute('aria-pressed', String(settings.adhkarPhonetic));
          list.classList.toggle('no-phonetic', !settings.adhkarPhonetic);
        },
      }, 'Phonétique')),
    h('header', { class: 'surah-head' }, h('h1', {}, chapter[LANG]), ar(chapter.ar, 'chapter-ar')),
    h('div', { class: 'listen-row' }, h('button', { type: 'button', class: 'btn', onclick: () => listen(chapter) }, icon('play'), chapter.items.length > 1 ? 'Écouter tout le chapitre' : 'Écouter')),
    progress, list,
    h('p', { class: 'muted note' }, 'Traduction automatique et phonétique approximative, pas encore relues par un enseignant. Le texte arabe fait foi.'),
    h('nav', { class: 'siblings', 'aria-label': 'Chapitres voisins' }, link(chapters[id - 2], 'back'), link(chapters[id], 'next'))));
}

export function renderAdhkar(root, [chapterId]) {
  if (chapterId === 'tasbih') { renderTasbih(root); return undefined; }
  let alive = true;
  const start = async () => {
    root.replaceChildren(loading());
    try {
      const chapters = await book();
      if (!alive) return;
      const id = Number(chapterId);
      if (chapters[id - 1]) renderChapter(root, chapters, id); else if (chapterId === 'tous') renderAll(root, chapters); else renderBook(root, chapters);
    } catch {
      if (alive) root.replaceChildren(failure('Impossible de charger les invocations.', start));
    }
  };
  start();
  return () => { alive = false; };
}
