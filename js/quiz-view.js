// Page « Devine la suite ».

import { h, icon, subHead, segmented, loading, failure, toast } from './ui.js';
import { settings, save } from './store.js';
import { LANG } from './i18n.js';
import { surahs, getSurah, versePhonetic } from './quran.js';
import { recite, stopRecitation } from './recitation.js';
import { addToHifz } from './progress.js';
import { plain, knownParts, askable, pick, shuffle, surahChoices, wrongNext } from './quiz.js';

const HOME = '#/coran/reviser';
const set = (patch) => save({ quiz: { ...settings.quiz, ...patch } });
const button = (label, onclick, cls = '') => h('button', { type: 'button', class: `btn ${cls}`, onclick }, label);

/** Un verset, raccourci s'il est long : la fin pour la question, le début pour une réponse. */
function verseBlock(verse, max, end = false) {
  const cut = (text, n) => {
    const words = text.split(/\s+/);
    if (words.length <= n) return text;
    return end ? `… ${words.slice(-n).join(' ')}` : `${words.slice(0, n).join(' ')} …`;
  };
  return [h('span', { class: 'quran', lang: 'ar', dir: 'rtl' }, cut(plain(verse), max)),
    LANG !== 'ar' && settings.reader.phonetic && h('span', { class: 'phonetic', lang: 'ar-Latn', dir: 'ltr' }, cut(versePhonetic(verse), max))];
}

export async function quizPage(root, alive) {
  const all = await surahs();
  if (!alive()) return;

  /* ---------- Ce que je connais ---------- */
  const setup = () => {
    const hasKnown = Object.keys(settings.known).length > 0;
    if (settings.quiz.source === 'known' && !hasKnown) set({ source: 'range' });
    const count = h('p', { class: 'muted', role: 'status' });
    const start = button('Commencer', () => play(), 'primary');
    const refresh = () => {
      const n = askable(knownParts(all)).length;
      count.textContent = '';
      count.append(...h('p', {}, n ? n > 1 ? `${n} versets peuvent être posés` : '1 verset peut être posé' : 'Choisis au moins deux versets qui se suivent.').childNodes);
      start.disabled = !n;
    };
    const bound = (key, label, verseLabel) => {
      const surah = h('select', { class: 'field', 'aria-label': label }, all.map((s) => h('option', { value: s.id }, `${s.id}. ${s.name}`)));
      const ayah = h('input', { type: 'number', inputmode: 'numeric', class: 'field short', min: 1, 'aria-label': verseLabel });
      const show = () => { [surah.value, ayah.value] = settings.quiz[key]; ayah.max = all[settings.quiz[key][0] - 1].verses; };
      surah.addEventListener('change', () => { const id = Number(surah.value); set({ [key]: [id, key === 'from' ? 1 : all[id - 1].verses] }); show(); refresh(); });
      ayah.addEventListener('change', () => { const id = Number(surah.value); set({ [key]: [id, Math.min(all[id - 1].verses, Math.max(1, Math.round(Number(ayah.value)) || 1))] }); show(); refresh(); });
      show();
      return h('div', { class: 'quiz-bound' }, h('span', { class: 'muted' }, label), surah, h('label', {}, h('span', { class: 'muted' }, 'verset'), ayah));
    };
    const quick = (label, from, to) => h('button', { type: 'button', class: 'chip', onclick: () => { set({ from, to }); setup(); } }, label);
    refresh();
    root.replaceChildren(subHead('Devine la suite', HOME), h('div', { class: 'narrow stack' },
      h('p', {}, 'Un verset tombe au hasard dans ce que tu connais. À toi de trouver la suite, puis la sourate.'),
      h('div', { class: 'card stack' },
        h('h2', {}, 'Je connais le Coran'),
        hasKnown && segmented('Je connais le Coran', [['range', 'D’un verset à l’autre'], ['known', 'Mes sourates']], settings.quiz.source, (source) => { set({ source }); setup(); }),
        settings.quiz.source === 'known'
          ? h('a', { class: 'btn', href: '#/coran/revision' }, 'Modifier mes sourates')
          : [bound('from', 'De la sourate', 'Du verset'), bound('to', 'À la sourate', 'Au verset'),
            h('div', { class: 'row wrap' }, quick('Juz Amma', [78, 1], [114, 6]), quick('Tout le Coran', [1, 1], [114, 6]))],
        count),
      h('div', { class: 'card stack' },
        h('h2', {}, 'Pour trouver la suite'),
        segmented('Pour trouver la suite', [['choice', 'Choisir'], ['recite', 'Réciter']], settings.quiz.mode, (mode) => { set({ mode }); setup(); }),
        h('p', { class: 'muted' }, settings.quiz.mode === 'choice' ? 'Trois suites proposées, une seule est la bonne.' : 'Récite de mémoire, puis affiche la suite pour vérifier.')),
      start));
  };

  /* ---------- La partie ---------- */
  const play = () => {
    const parts = knownParts(all);
    const pool = askable(parts);
    const recent = [];
    const score = { good: 0, total: 0 };
    let turn = 0;

    const next = async () => {
      const mine = ++turn;
      stopRecitation();
      const fresh = pool.filter(([s, a]) => !recent.includes(`${s}:${a}`));
      ask(mine, ...pick(fresh.length ? fresh : pool));
    };

    const ask = async (mine, s, a) => {
      const choosing = settings.quiz.mode === 'choice';
      const back = h('button', { type: 'button', class: 'icon-btn round back', 'aria-label': 'Retour', onclick: () => { turn++; stopRecitation(); setup(); scrollTo(0, 0); } }, icon('back'));
      const head = h('header', { class: 'page-head sub' }, back, h('h1', {}, 'Devine la suite'));
      root.replaceChildren(head, loading());
      let verses;
      let more = [];
      try {
        verses = await getSurah(s);
        if (choosing && wrongNext(verses, a).length < 2) more = await getSurah(s === 114 ? 113 : s + 1);
      } catch { verses = null; }
      if (!alive() || mine !== turn) return;
      if (!verses) { root.replaceChildren(head, failure('Impossible de charger le texte.', () => ask(mine, s, a))); return; }
      recent.push(`${s}:${a}`);
      if (recent.length > Math.min(40, pool.length - 1)) recent.shift();

      const surah = all[s - 1];
      const answer = verses[a];
      const points = h('p', { class: 'muted num', role: 'status' });
      const drawPoints = () => points.replaceChildren(...h('p', {}, score.total ? `${score.good} sur ${score.total} justes` : 'Première question').childNodes);
      const mark = (ok) => { score.total++; if (ok) score.good++; navigator.vibrate?.(ok ? 12 : [30, 40, 30]); drawPoints(); };
      drawPoints();
      const steps = h('div', { class: 'stack' });
      const reveal = (el) => { steps.append(el); requestAnimationFrame(() => el.scrollIntoView({ behavior: 'smooth', block: 'nearest' })); };
      let missed = false;

      /** Réponses à toucher : la bonne se colore toujours, la mauvaise seulement si on l'a choisie. */
      const answers = (label, cls, options, isRight, draw, then) => {
        const list = h('div', { class: `answers ${cls}`, role: 'group', 'aria-label': label });
        options.forEach((option) => list.append(h('button', {
          type: 'button', class: 'answer',
          onclick: (e) => {
            const ok = isRight(option);
            [...list.children].forEach((b, i) => { b.disabled = true; if (isRight(options[i])) { b.classList.add('right'); b.append(icon('check')); } });
            if (!ok) { e.currentTarget.classList.add('wrong'); e.currentTarget.append(icon('close')); }
            mark(ok);
            then(ok);
          },
        }, h('span', {}, draw(option)))));
        return h('section', { class: 'card stack' }, h('h2', {}, label), list);
      };

      const finish = () => {
        const add = settings.hifz[`${s}:${a + 1}`] ? '' : button('Ajouter à mes révisions', (e) => { addToHifz(s, a, a + 1); e.currentTarget.disabled = true; toast('Versets ajoutés à tes révisions.'); });
        reveal(h('section', { class: 'card stack' },
          h('a', { class: 'quiz-where', href: `#/coran/${s}/${a}` }, h('strong', {}, surah.name), h('span', { class: 'muted' }, `versets ${a} et ${a + 1}`), icon('next')),
          h('div', { class: 'row wrap' }, h('button', { type: 'button', class: 'btn', onclick: () => recite(surah, a, a + 1) }, icon('play'), 'Écouter'), missed && add),
          button('Question suivante', () => { scrollTo(0, 0); next(); }, 'primary')));
      };
      const askSurah = () => {
        if (parts.length < 2) { finish(); return; } // une seule sourate choisie : la réponse serait évidente
        reveal(answers('De quelle sourate ?', 'names', surahChoices(s, parts), (id) => id === s, (id) => all[id - 1].name, (ok) => { missed ||= !ok; finish(); }));
      };

      if (choosing) {
        steps.append(answers('Quelle est la suite ?', '', shuffle([answer, ...wrongNext(verses, a, more)]), (v) => v === answer, (v) => verseBlock(v, 12), (ok) => { missed ||= !ok; askSurah(); }));
      } else {
        const box = h('section', { class: 'card stack' }, h('h2', {}, 'Récite la suite'));
        const show = button('Montrer la suite', () => {
          const judge = h('div', { class: 'row wrap' });
          const said = (ok) => { missed ||= !ok; mark(ok); judge.remove(); askSurah(); };
          judge.append(button('Je le savais', () => said(true), 'primary'), button('À revoir', () => said(false)));
          show.replaceWith(h('div', { class: 'quiz-verse' }, verseBlock(answer, 60)), judge);
        }, 'primary');
        box.append(show);
        steps.append(box);
      }
      root.replaceChildren(head, h('div', { class: 'narrow stack' }, points,
        h('section', { class: 'card quiz-verse' }, verseBlock(verses[a - 1], 30, true)), steps));
    };
    scrollTo(0, 0);
    next();
  };
  setup();
}
