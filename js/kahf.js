// Sourate Al-Kahf du vendredi : du jeudi au Maghrib (la nuit du vendredi) au vendredi au Maghrib.

import { h, icon, toast, subHead } from './ui.js';
import { settings, save } from './store.js';
import { NATIVE } from './native.js';
import { timesFor, mainTime, today } from './schedule.js';
import { addDays, clock } from './prayer-times.js';
import { calendarFile, shareCalendar } from './revision.js';
import { t } from './i18n.js';
import { askPermission } from './alerts.js';

export const KAHF_LINK = '#/coran/18';
const weekday = ({ y, m, d }) => new Date(Date.UTC(y, m - 1, d)).getUTCDay();

/** Semaine n° `offset` : { key, evening, morning, end } autour du vendredi à venir (ou en cours). */
export function kahfWeek(offset = 0) {
  if (!settings.place) return null;
  const now = today();
  const friday = addDays(now, ((5 - weekday(now) + 7) % 7) + offset * 7);
  const thursday = timesFor(addDays(friday, -1));
  const times = timesFor(friday);
  return {
    key: `${friday.y}-${friday.m}-${friday.d}`,
    evening: mainTime(thursday, 'maghrib'),
    morning: mainTime(times, 'fajr'),
    end: mainTime(times, 'maghrib'),
  };
}

/** Période en cours et pas encore lue, sinon null. */
export function kahfNow() {
  const week = kahfWeek();
  const now = Date.now();
  if (!week?.evening || now < week.evening || now >= week.end || settings.kahf.read === week.key) return null;
  return { ...week, night: now < week.morning };
}

const RECENT = 3 * 3600e3;

/** Rappel à donner maintenant : 'evening', 'morning' ou null. */
export function kahfDue(done) {
  const week = kahfNow();
  if (!week) return null;
  const now = Date.now();
  for (const part of ['morning', 'evening']) {
    const at = week[part] + settings.kahf.delay * 60e3;
    const id = `${week.key}-${part}`;
    if (settings.kahf[part] && now >= at && now - at < RECENT && !done.includes(id)) return { id, part };
  }
  return null;
}

const markRead = () => save({ kahf: { ...settings.kahf, read: kahfWeek().key } });

/** Carte en haut du Coran, du jeudi soir au vendredi soir. */
export function kahfCard(refresh) {
  const week = kahfNow();
  if (!week) return '';
  return h('div', { class: 'kahf-card' },
    h('a', { href: KAHF_LINK }, h('span', {}, week.night ? 'C’est la nuit du vendredi' : 'C’est vendredi'), h('strong', {}, 'Lire la sourate Al-Kahf')),
    h('button', { type: 'button', class: 'btn', onclick: () => { markRead(); toast('Lecture notée. À vendredi prochain, in cha Allah.'); refresh(); } }, icon('check'), 'C’est lu'));
}

/** Bouton en fin de sourate Al-Kahf pendant cette période. */
export function kahfReadButton(surah) {
  if (surah.id !== 18 || !kahfNow()) return '';
  const button = h('button', { type: 'button', class: 'btn primary', onclick: () => { markRead(); button.disabled = true; toast('Lecture notée. À vendredi prochain, in cha Allah.'); } }, icon('check'), 'J’ai lu Al-Kahf ce vendredi');
  return h('div', { class: 'listen-row revised' }, button);
}

function exportCalendar() {
  const events = [];
  for (let n = 0; n < 52; n++) {
    const week = kahfWeek(n);
    for (const part of ['evening', 'morning']) {
      if (settings.kahf[part] && week[part]) events.push({ id: `kahf-${week.key}-${part}`, at: week[part] + settings.kahf.delay * 60e3 });
    }
  }
  if (!events.length) { toast('Active au moins un rappel.'); return; }
  shareCalendar(calendarFile(events.filter((e) => e.at > Date.now()), t('Lire la sourate Al-Kahf'), t('Touche le lien pour ouvrir la sourate.'), `${location.origin}${location.pathname}${KAHF_LINK}`));
}

const DELAYS = [[0, 'tout de suite'], [15, '15 min après'], [30, '30 min après'], [60, '1 h après'], [120, '2 h après']];

/** Page « Al-Kahf du vendredi ». */
export function kahfPage(root) {
  const slot = h('div', {});
  const drawCard = () => slot.replaceChildren(kahfCard(drawCard));
  const outs = {};
  // Prochaine heure de chaque rappel, écrite en clair : la prière, son heure, puis celle du rappel.
  const showTimes = () => {
    for (const [part, out] of Object.entries(outs)) {
      const week = [kahfWeek(0), kahfWeek(1)].find((w) => w?.[part] && w[part] + settings.kahf.delay * 60e3 > Date.now());
      const prayer = t(part === 'evening' ? 'Maghrib' : 'Fajr');
      out.textContent = week ? t(`${prayer} à ${clock(week[part], settings.place.tz)}, rappel à ${clock(week[part] + settings.kahf.delay * 60e3, settings.place.tz)}`) : '';
    }
  };
  const set = (patch) => { save({ kahf: { ...settings.kahf, ...patch } }); showTimes(); };
  const toggle = (key, label, hint) => {
    outs[key] = h('small', { class: 'muted num' });
    return h('label', { class: 'setting switch' }, h('span', {}, label, h('small', { class: 'muted' }, hint), outs[key]),
      h('input', { type: 'checkbox', role: 'switch', checked: settings.kahf[key], onchange: (e) => { set({ [key]: e.target.checked }); if (e.target.checked) askPermission(); } }));
  };
  const delay = h('select', { class: 'field rhythm', 'aria-label': 'Quand te prévenir', onchange: (e) => set({ delay: Number(e.target.value) }) }, DELAYS.map(([v, name]) => h('option', { value: v }, name)));
  delay.value = settings.kahf.delay;
  drawCard();
  root.replaceChildren(
      subHead('Al-Kahf du vendredi', '#/coran'),
      h('div', { class: 'narrow stack' },
        slot,
        h('a', { class: 'btn primary', href: KAHF_LINK }, icon('quran'), 'Ouvrir la sourate Al-Kahf'),
        h('div', { class: 'card stack' }, h('h2', {}, 'Rappels'),
          toggle('evening', 'Jeudi soir', 'Après la prière du Maghrib'), toggle('morning', 'Vendredi matin', 'Après la prière du Fajr'),
          h('label', { class: 'setting' }, h('span', {}, 'Me prévenir', h('small', { class: 'muted' }, 'Après le Maghrib le jeudi, après le Fajr le vendredi')), delay),
          !NATIVE && h('button', { type: 'button', class: 'btn', onclick: exportCalendar }, icon('calendar'), 'Ajouter à mon calendrier'),
          h('p', { class: 'muted note' }, NATIVE ? 'Tu reçois la notification même app fermée. Touche-la pour ouvrir la bonne page.' : 'L’app te prévient si elle est ouverte. Pour un rappel même app fermée, ajoute-le à ton calendrier : il contient les 52 prochaines semaines, aux bonnes heures, avec un lien vers la sourate.'),
          !settings.place && h('p', { class: 'warning' }, 'Choisis d’abord ta ville dans Horaires.')),
        h('div', { class: 'card stack' }, h('h2', {}, 'Pourquoi le vendredi ?'),
          h('p', { class: 'dhikr-ar', lang: 'ar', dir: 'rtl' }, '«من قرأ سورة الكهف في يوم الجمعة أضاء له من النور ما بين الجمعتين»'),
          h('p', {}, '« Celui qui lit la sourate Al-Kahf le jour du vendredi, une lumière l’éclaire entre les deux vendredis. »'),
          h('p', { class: 'proof-ref' }, 'Al-Hakim et al-Bayhaqi. Jugé authentique par al-Albani ; d’autres savants y voient une parole du compagnon Abou Sa‘id al-Khoudri.'))));
  showTimes();
}
