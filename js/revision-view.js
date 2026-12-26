// Page « Réviser mes sourates ».

import { h, icon, subHead, openPanel, closePanel, toast, fold } from './ui.js';
import { settings, save } from './store.js';
import { NATIVE } from './native.js';
import { LOCALE, t } from './i18n.js';
import { surahs } from './quran.js';
import { recite } from './recitation.js';
import { askPermission } from './alerts.js';
import { RHYTHMS, setKnown, setRhythm, revised, dueSurahs, lateBy, catchUp, calendarFile, shareCalendar } from './revision.js';

const showDate = (key) => new Intl.DateTimeFormat(LOCALE, { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(`${key}T12:00Z`));

/** Pastille sur l'onglet Coran : nombre de sourates à réviser. */
export function updateBadge() {
  const tab = document.querySelector('#nav [data-tab="coran"]');
  const count = dueSurahs().length;
  tab?.querySelector('.badge')?.remove();
  if (count) tab?.append(h('b', { class: 'badge num' }, String(count)));
}

function openPicker(all, done) {
  const chosen = new Set(Object.keys(settings.known).map(Number));
  const list = h('div', { class: 'picker' });
  const count = h('p', { class: 'muted', role: 'status' });
  const draw = (query = '') => {
    const q = fold(query);
    count.textContent = t(`${chosen.size} sourates cochées`);
    list.replaceChildren(...all.filter((s) => !q || String(s.id) === q || [s.name, s.latin, s.ar].some((x) => fold(x).includes(q))).map((s) => h('label', {},
      h('input', {
        type: 'checkbox', checked: chosen.has(s.id),
        onchange: (e) => { if (e.target.checked) chosen.add(s.id); else chosen.delete(s.id); count.textContent = t(`${chosen.size} sourates cochées`); },
      }),
      h('span', {}, `${s.id}. ${s.name}`), h('span', { class: 'ar muted', lang: 'ar' }, s.ar))));
  };
  const search = h('input', { type: 'search', class: 'field', placeholder: 'Nom ou numéro de sourate', 'aria-label': 'Chercher une sourate', oninput: (e) => draw(e.target.value) });
  const quick = (label, action) => h('button', { type: 'button', class: 'chip', onclick: () => { action(); draw(search.value); } }, label);
  draw();
  openPanel('Les sourates que je connais', search,
    h('div', { class: 'row wrap' },
      quick('Juz Amma (78 à 114)', () => { for (let i = 78; i <= 114; i++) chosen.add(i); }),
      quick('Tout cocher', () => all.forEach((s) => chosen.add(s.id))),
      quick('Tout décocher', () => chosen.clear())),
    count, list,
    h('div', { class: 'panel-foot' }, h('button', { type: 'button', class: 'btn primary', onclick: () => { setKnown([...chosen], all); closePanel(); done(); } }, 'Enregistrer')));
}

const addToCalendar = (time) => time && shareCalendar(calendarFile([{ id: 'revision', daily: time }], t('Réviser le Coran'), t('Ouvre Sakina pour voir les sourates du jour.'),
  `${location.origin}${location.pathname}#/coran/revision`));

export async function revisionPage(root, alive) {
  const all = await surahs();
  if (!alive()) return;

  const rhythm = (value, label, onpick) => {
    const select = h('select', { class: 'field rhythm', 'aria-label': label, onchange: (e) => onpick(Number(e.target.value)) },
      RHYTHMS.map(([n, name]) => h('option', { value: n }, name)));
    select.value = value;
    return select;
  };

  // Le champ garde sa place quand on choisit l'heure : le redessiner refermerait la roulette de l'iPhone.
  const toCalendar = !NATIVE && h('button', { type: 'button', class: 'btn', hidden: !settings.reviseAt, onclick: () => addToCalendar(settings.reviseAt) }, icon('calendar'), 'Ajouter à mon calendrier');
  const time = h('input', {
    type: 'time', class: 'field short', value: settings.reviseAt,
    onchange: () => { save({ reviseAt: time.value }); if (time.value) askPermission(); if (toCalendar) toCalendar.hidden = !time.value; },
  });

  const draw = () => {
    updateBadge();
    const ids = Object.keys(settings.known).map(Number);
    const due = dueSurahs();
    const head = subHead('Réviser mes sourates', '#/coran/reviser');
    const defaultRhythm = h('label', { class: 'setting' }, h('span', {}, 'Revoir chaque sourate tous les'), rhythm(settings.reviseEvery, 'Rythme', (n) => { save({ reviseEvery: n }); draw(); }));

    if (!ids.length) {
      root.replaceChildren(head, h('div', { class: 'narrow stack' },
        h('p', {}, 'Coche les sourates que tu connais déjà et choisis un rythme. L’app répartit les révisions sur les jours et te dit chaque jour lesquelles revoir.'),
        h('div', { class: 'card stack' }, defaultRhythm),
        h('button', { type: 'button', class: 'btn primary', onclick: () => openPicker(all, draw) }, 'Choisir mes sourates')));
      return;
    }

    const answer = (id, again) => { revised(id, again); toast(again ? 'À revoir demain.' : `Prochaine révision : ${showDate(settings.known[id].due)}`); draw(); };
    const next = ids.filter((id) => !due.includes(id)).sort((a, b) => settings.known[a].due.localeCompare(settings.known[b].due))[0];

    root.replaceChildren(head, h('div', { class: 'two-cols' },
      h('div', { class: 'stack' },
        h('div', { class: 'card' },
          h('h2', {}, due.length ? `${due.length} sourate${due.length > 1 ? 's' : ''} à réviser aujourd’hui` : 'Rien à réviser aujourd’hui'),
          !due.length && next && h('p', { class: 'muted' }, `Prochaine : ${all[next - 1].name}, ${showDate(settings.known[next].due)}`),
          h('ul', { class: 'due-list' }, due.map((id) => h('li', {},
            h('div', { class: 'due-name' },
              h('a', { href: `#/coran/${id}` }, all[id - 1].name),
              h('small', { class: 'muted' }, lateBy(id) > 0 ? `En retard de ${lateBy(id)} j` : `${all[id - 1].verses} versets`)),
            h('button', { type: 'button', class: 'icon-btn', 'aria-label': `Écouter ${all[id - 1].name}`, onclick: () => recite(all[id - 1], 1) }, icon('play')),
            h('button', { type: 'button', class: 'btn quiet', onclick: () => answer(id, true) }, 'Demain'),
            h('button', { type: 'button', class: 'btn primary', onclick: () => answer(id, false) }, icon('check'), 'Révisée')))),
          due.length > 5 && h('button', { type: 'button', class: 'btn quiet', onclick: () => { catchUp(all); draw(); toast('Révisions réparties sur 7 jours.'); } }, 'Trop pour aujourd’hui ? Répartir sur la semaine')),
        h('div', { class: 'card stack' },
          h('h2', {}, 'Rappel quotidien'),
          h('label', { class: 'setting' }, h('span', {}, 'Heure du rappel'),
            time),
          toCalendar,
          h('p', { class: 'muted note' }, NATIVE ? 'Tu reçois la notification même app fermée. Touche-la pour ouvrir la bonne page.' : 'L’app te prévient à cette heure si elle est ouverte. Pour un rappel même app fermée, ajoute-le à ton calendrier : il sonnera chaque jour. Si tu changes l’heure, supprime l’ancien rappel du calendrier.'))),
      h('div', { class: 'card' },
        h('div', { class: 'setting' }, h('h2', {}, `Mes sourates (${ids.length})`), h('button', { type: 'button', class: 'btn quiet', onclick: () => openPicker(all, draw) }, 'Modifier')),
        defaultRhythm,
        h('button', { type: 'button', class: 'btn quiet', onclick: () => { setRhythm(ids, settings.reviseEvery, all); draw(); toast('Rythme appliqué à toutes tes sourates.'); } }, 'Appliquer à toutes'),
        h('ul', { class: 'plain-list' }, ids.sort((a, b) => a - b).map((id) => h('li', {},
          h('span', {}, h('strong', {}, all[id - 1].name), h('small', { class: 'muted' }, showDate(settings.known[id].due))),
          rhythm(settings.known[id].every, `Rythme de ${all[id - 1].name}`, (n) => { setRhythm([id], n, all); draw(); })))))));
  };
  draw();
}

/** En fin de sourate, si elle fait partie des sourates connues. */
export function revisedButton(surah) {
  if (!settings.known[surah.id]) return '';
  const button = h('button', {
    type: 'button', class: 'btn primary',
    onclick: () => { revised(surah.id); updateBadge(); button.disabled = true; toast(`Prochaine révision : ${showDate(settings.known[surah.id].due)}`); },
  }, icon('check'), 'J’ai révisé cette sourate');
  return h('div', { class: 'listen-row revised' }, button);
}
