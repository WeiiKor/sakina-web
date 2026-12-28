// Données des widgets iPhone. L'app les prépare ; le widget, écrit en Swift, ne fait que les afficher.

import { settings, onSave } from './store.js';
import { NATIVE } from './native.js';
import { widgetColors } from './palette.js';
import { ANDROID } from './android.js';
import { LANG, t } from './i18n.js';
import { DAILY_PRAYERS, today, timesFor, mainTime } from './schedule.js';
import { addDays } from './prayer-times.js';
import { ramadan, hijriText } from './calendar.js';

const DAYS = 13;
const DAY = 864e5;
const noonOf = ({ y, m, d }) => Date.UTC(y, m - 1, d, 12);
const keyOf = (ms) => new Date(ms).toISOString().slice(0, 10);

/** Tout ce que le widget doit savoir pour vivre douze jours sans rouvrir l'app. */
export function widgetData() {
  if (!settings.place) return null;
  const { tz, name } = settings.place;
  const first = today();
  const days = Array.from({ length: DAYS }, (_, n) => {
    const date = addDays(first, n - 1); // depuis hier : avant le Fajr, la dernière prière passée est l'Isha de la veille
    const times = timesFor(date);
    const ms = noonOf(date);
    return {
      key: keyOf(ms),
      hijri: hijriText(ms, { year: false }),
      times: DAILY_PRAYERS.map((p) => ({ id: p.id, name: p.fr, at: mainTime(times, p.id) })).filter((p) => p.at),
      done: settings.tracker[keyOf(ms)] || [],
    };
  });
  const month = ramadan(noonOf(first));
  return {
    v: 1, lang: LANG, rtl: LANG === 'ar', tz, city: name, dark: settings.theme, colors: widgetColors(settings.palette),
    point: { lat: settings.place.lat, lon: settings.place.lon }, // pour placer le soleil ; reste sur l'appareil
    days,
    ramadan: month.length ? { start: keyOf(month[0].ms), end: keyOf(month.at(-1).ms), days: Math.round((month.at(-1).ms - month[0].ms) / DAY) + 1 } : null,
    text: {
      next: t('Prochaine prière'), done: t('Prières faites'), today: t('Aujourd’hui'), ramadan: t('Ramadan'),
      before: t('jours avant le Ramadan'), left: t('jours restants'), open: t('Ouvre Sakina pour mettre à jour.'),
    },
  };
}

/** null : inconnu ; true : les widgets lisent les données de l'app ; false : ils calculent seuls. */
let linked = null;
export const widgetsLinked = () => linked;

let last = '';
function push() {
  const data = widgetData();
  if (!data) return;
  const json = JSON.stringify(data);
  if (json === last) return;
  last = json;
  window.Capacitor.Plugins.Sakina?.setWidget({ json })?.then((r) => { if ('linked' in r) linked = Boolean(r.linked); }).catch(() => { last = ''; });
}

export function startWidgets() {
  if (!NATIVE || ANDROID) return;
  let timer;
  const later = () => { clearTimeout(timer); timer = setTimeout(push, 800); };
  onSave(later);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) later(); });
  later();
  // Un widget touché ouvre la page concernée.
  window.Capacitor.Plugins.Sakina?.addListener('open', ({ page }) => {
    if (/^[a-z0-9/]+$/.test(page || '')) window.location.hash = `#/${page}`;
  });
}
