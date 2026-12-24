// Année lunaire de la zakat (hawl) : du jour où l'épargne atteint le nisab au même jour hégirien, un an après.

import { h, icon, toast } from './ui.js';
import { settings, save } from './store.js';
import { t, LOCALE } from './i18n.js';
import { hijriYearLater } from './calendar.js';
import { dayKey, daysBetween } from './progress.js';
import { calendarFile, shareCalendar } from './revision.js';
import { askPermission } from './alerts.js';
import { NATIVE } from './native.js';

export const ZAKAT_LINK = '#/prieres/zakat';
const NOTICE = 7; // jours d'avance du premier rappel
const HOUR = 10;

const noon = (key) => Date.parse(`${key}T12:00:00Z`);
const show = (ms, options) => new Intl.DateTimeFormat(LOCALE, { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric', ...options }).format(ms);

let memo = {};
/** { ms, key } du jour où la zakat est due, ou null sans date de départ. */
function dueDate() {
  const { since } = settings.zakat;
  if (!since) return null;
  if (memo.since !== since) {
    const ms = hijriYearLater(noon(since));
    memo = { since, ms, key: new Date(ms).toISOString().slice(0, 10) };
  }
  return memo;
}

const daysLeft = (due) => daysBetween(dayKey(), due.key);
const inDays = (n) => (n > 0 ? `Dans ${n} jour${n > 1 ? 's' : ''}` : n === 0 ? 'C’est aujourd’hui' : `Depuis ${-n} jour${n < -1 ? 's' : ''}`);

/** Rappels datés : [{ id, at, soon }], sept jours avant puis le jour même. */
export function zakatReminders() {
  const due = dueDate();
  if (!due || settings.zakat.remind === false) return [];
  const [y, m, d] = due.key.split('-').map(Number);
  return [NOTICE, 0].map((before) => ({ id: `zakat-${due.key}-${before}`, at: new Date(y, m - 1, d - before, HOUR).getTime(), soon: before > 0 }));
}

export const zakatMessage = (soon) => [t(soon ? 'Ta zakat est due dans 7 jours' : 'Ta zakat est due'), t('Vérifie que ton épargne atteint le nisab.')];

/** Rappel à donner maintenant dans l'app, une seule fois chacun. */
export function zakatDue(done) {
  const now = Date.now();
  const past = zakatReminders().filter((r) => r.at <= now).at(-1);
  return past && !done.includes(past.id) ? past : null;
}

function paid() {
  save({ zakat: { ...settings.zakat, since: dueDate().key } });
  toast('C’est noté. Une nouvelle année lunaire commence.');
}

/** Carte en haut des Horaires quand la zakat est due. */
export function zakatCard() {
  const due = dueDate();
  if (!due || daysLeft(due) > 0) return '';
  return h('div', { class: 'kahf-card' },
    h('a', { href: ZAKAT_LINK }, h('span', {}, inDays(daysLeft(due))), h('strong', {}, 'Ta zakat est due')));
}

function exportCalendar() {
  const events = zakatReminders().filter((r) => r.at > Date.now());
  if (!events.length) { toast('Active au moins un rappel.'); return; }
  shareCalendar(calendarFile(events, t('Zakat'), `${t('Zakat due le')} ${show(dueDate().ms)}`, `${location.origin}${location.pathname}${ZAKAT_LINK}`));
}

/** Encadré de la page Zakat. */
export function hawlSection() {
  const details = h('div', { class: 'stack' });
  // Le champ reste en place quand le reste se redessine, sinon le calendrier de l'iPhone se refermerait.
  const since = h('input', {
    type: 'date', class: 'field', max: dayKey(), value: settings.zakat.since || '',
    onchange: () => {
      if (since.value > dayKey()) { toast('Choisis une date passée ou celle d’aujourd’hui.'); since.value = settings.zakat.since || ''; return; }
      set({ since: since.value });
      if (since.value && settings.zakat.remind !== false) askPermission();
    },
  });
  const set = (patch) => { save({ zakat: { ...settings.zakat, ...patch } }); draw(); };
  const draw = () => {
    const due = dueDate();
    const left = due && daysLeft(due);
    const remind = settings.zakat.remind !== false;
    details.replaceChildren(...[
      due && h('div', {},
        h('p', { class: 'muted' }, 'Zakat due le'),
        h('p', {}, h('strong', {}, show(due.ms))),
        h('p', { class: 'muted' }, show(due.ms, { calendar: 'islamic-umalqura' })),
        h('p', {}, inDays(left))),
      due && left <= 0 && h('button', { type: 'button', class: 'btn primary', onclick: () => { paid(); since.value = settings.zakat.since; draw(); } }, icon('check'), 'Zakat versée'),
      due && h('label', { class: 'setting switch' }, h('span', {}, 'Me rappeler', h('small', { class: 'muted' }, '7 jours avant, puis le jour même à 10 h')),
        h('input', { type: 'checkbox', role: 'switch', checked: remind, onchange: (e) => { set({ remind: e.target.checked }); if (e.target.checked) askPermission(); } })),
      due && remind && !NATIVE && left > 0 && h('button', { type: 'button', class: 'btn', onclick: exportCalendar }, icon('calendar'), 'Ajouter à mon calendrier'),
      due && remind && h('p', { class: 'muted note' }, NATIVE ? 'Tu reçois la notification même app fermée. Touche-la pour ouvrir la bonne page.' : 'L’app te prévient quand tu l’ouvres. Pour un rappel même app fermée, ajoute-le à ton calendrier.'),
      due && h('p', { class: 'muted note' }, 'Date calculée avec le calendrier Umm al-Qura : un jour d’écart est possible. Si ton épargne repasse sous le nisab pendant l’année, les avis diffèrent : demande à une personne de science.'),
    ].filter(Boolean));
  };
  draw();
  return h('section', { class: 'card stack' },
    h('h2', {}, 'Année lunaire'),
    h('p', { class: 'muted note' }, 'Indique le jour où ton épargne a atteint le nisab : ta zakat est due une année lunaire plus tard.'),
    h('label', { class: 'setting pick' }, h('span', {}, 'Nisab atteint le'), since),
    details);
}
