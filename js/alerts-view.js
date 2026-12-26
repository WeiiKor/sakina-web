import { h, icon, openPanel, closePanel, toast } from './ui.js';
import { settings, save } from './store.js';
import { t } from './i18n.js';
import { NATIVE, nativeStatus, checkSounds, alarmState, requestAlarms, TEST_SECONDS } from './native.js';
import { ANDROID } from './android.js';
import { DAILY_PRAYERS } from './schedule.js';
import {
  ADHANS, VIBRATIONS, canVibrate, alertFor, saveAlert, askPermission, playSound, stopSound,
  nowPlaying, onPlayer, importSound, deleteSound, fire, tryLocked,
} from './alerts.js';

/** Bandeau affiché à l'heure de la prière. */
export function showBanner(title, detail, link) {
  document.getElementById('alert')?.remove();
  const close = () => { stopSound(); banner.remove(); };
  const banner = h('div', { id: 'alert', role: 'alert' }, icon('bellOn'),
    h('div', {}, h('strong', {}, title), detail && h('span', {}, detail)),
    link && h('a', { class: 'btn', href: link, onclick: close }, 'Ouvrir'),
    h('button', { type: 'button', class: link ? 'icon-btn' : 'btn', 'aria-label': 'Arrêter', onclick: close }, link ? icon('close') : 'Arrêter'));
  document.body.append(banner);
}

/** Cloche d'une ligne de prière : pleine si l'alerte est active. */
export function bellButton(prayer, refresh) {
  const { on } = alertFor(prayer.id);
  return h('button', {
    type: 'button', class: on ? 'bell on' : 'bell',
    'aria-label': `Alerte ${prayer.fr} : ${on ? 'activée' : 'désactivée'}. Modifier`,
    onclick: () => openAlert(prayer, refresh),
  }, icon(on ? 'bellOn' : 'bell'));
}

function soundList(prayer) {
  const box = h('div', { class: 'sounds', role: 'radiogroup', 'aria-label': 'Son' });

  const row = ({ id, name, detail, mine }) => h('div', { class: 'sound' },
    h('label', {},
      h('input', {
        type: 'radio', name: 'sound', value: id, checked: alertFor(prayer.id).sound === id,
        onchange: () => saveAlert(prayer.id, { sound: id }),
      }),
      h('span', {}, name, detail && h('small', { class: 'muted' }, detail))),
    mine && h('button', {
      type: 'button', class: 'icon-btn', 'aria-label': `Supprimer ${t(name)}`,
      onclick: async () => { await deleteSound(id); draw(); },
    }, icon('close')),
    id !== 'none' && h('button', {
      type: 'button', class: 'icon-btn', 'data-play': id, 'aria-label': `Écouter ${t(name)}`,
      onclick: async () => {
        if (nowPlaying() === id) stopSound();
        else if (!await playSound(id)) toast('Lecture impossible. Les adhans de la liste demandent une connexion.');
      },
    }, icon(nowPlaying() === id ? 'stop' : 'play')));

  const file = h('input', {
    type: 'file', accept: 'audio/*', hidden: true,
    onchange: async (e) => {
      const [picked] = e.target.files;
      if (!picked) return;
      try { saveAlert(prayer.id, { sound: await importSound(picked) }); draw(); } catch (error) { toast(error.message); }
    },
  });

  const draw = () => box.replaceChildren(
    ...ADHANS.map((a) => row(a)),
    ...settings.mySounds.map((s) => row({ ...s, detail: 'Mon fichier', mine: true })),
    row({ id: 'chime', name: 'Carillon doux', detail: 'Court, disponible hors ligne' }),
    row({ id: 'none', name: 'Sans son' }),
    h('button', { type: 'button', class: 'btn quiet', onclick: () => file.click() }, 'Importer un autre adhan'), file);

  draw();
  const off = onPlayer((id) => {
    if (!box.isConnected) { off(); return; }
    for (const b of box.querySelectorAll('[data-play]')) b.replaceChildren(icon(b.dataset.play === id ? 'stop' : 'play'));
  });
  return box;
}

export function openAlert(prayer, refresh) {
  const alert = alertFor(prayer.id);
  const picker = (label, options, value, onpick) => {
    const select = h('select', { class: 'field', 'aria-label': label, onchange: (e) => onpick(e.target.value) },
      options.map(([v, t]) => h('option', { value: v }, t)));
    select.value = value;
    return h('label', { class: 'setting pick' }, h('span', {}, label), select);
  };

  const done = (message) => { stopSound(); closePanel(); refresh(); toast(message); };

  const options = h('section', { class: 'card inset stack', id: 'alert-options', hidden: true },
    picker('Rappel avant l’heure', [[0, 'Aucun'], [5, '5 min avant'], [10, '10 min avant'], [15, '15 min avant'], [30, '30 min avant']],
      alert.before, (v) => saveAlert(prayer.id, { before: Number(v) })),
    canVibrate
      ? picker('Vibration', Object.entries(VIBRATIONS).map(([id, v]) => [id, v.name]), alert.vibration, (v) => {
        saveAlert(prayer.id, { vibration: v });
        navigator.vibrate(VIBRATIONS[v].pattern);
      })
      : !NATIVE && h('p', { class: 'muted note' }, 'Vibration : Safari ne permet pas à une app web de faire vibrer l’iPhone.'),
    h('button', {
      type: 'button', class: 'btn',
      onclick: () => fire({ prayer, alert: alertFor(prayer.id), kind: 'time', at: Date.now() }, showBanner),
    }, icon('bell'), 'Essayer l’alerte maintenant'));
  const status = NATIVE && !ANDROID && h('p', { class: 'muted note' });
  const showStatus = async () => {
    const { allowed, count } = await nativeStatus();
    status.className = allowed ? 'muted note' : 'warning';
    status.replaceChildren(t(allowed ? `Rappels en attente dans l’iPhone : ${count}` : 'Les notifications de Sakina sont coupées. Rallume-les dans Réglages de l’iPhone, Notifications, Sakina.'));
  };
  if (status) showStatus().catch(() => {});
  if (NATIVE) options.append(...[
    h('button', {
      type: 'button', class: 'btn',
      onclick: async (e) => {
        const button = e.currentTarget;
        stopSound();
        button.disabled = true;
        toast('Préparation de l’adhan…');
        try { await tryLocked(prayer); toast(`Verrouille le téléphone : l’alerte sonne dans ${TEST_SECONDS} secondes.`); } catch { toast('Essai impossible.'); }
        button.disabled = false;
        if (status) showStatus().catch(() => {});
      },
    }, icon('bellOn'), 'Essayer téléphone verrouillé'),
    !ANDROID && h('button', {
      type: 'button', class: 'btn',
      onclick: async () => {
        stopSound();
        try { await checkSounds(alertFor(prayer.id)); toast('Trois sons vont se suivre pendant une minute. Garde l’app ouverte.'); } catch { toast('Essai impossible.'); }
      },
    }, icon('bellOn'), 'Vérifier le son des notifications'), status].filter(Boolean));

  // iOS 26 : l'adhan sonne comme une alarme. Le réglage vaut pour toutes les prières.
  const alarm = NATIVE && !ANDROID && h('label', { class: 'setting switch', hidden: true },
    h('span', {}, 'Sonner comme une alarme', h('small', { class: 'muted' }, 'Pour toutes les prières. L’iPhone sonne même en silencieux et la montre est prévenue.')),
    h('input', {
      type: 'checkbox', role: 'switch', checked: settings.alarm,
      onchange: async (e) => {
        const box = e.target;
        if (box.checked && await requestAlarms().catch(() => 'denied') !== 'granted') {
          box.checked = false;
          toast('Autorise les alarmes pour Sakina dans Réglages de l’iPhone.');
        }
        save({ alarm: box.checked });
      },
    }));
  if (alarm) alarmState().then((state) => { alarm.hidden = state === 'unsupported'; }).catch(() => {});

  const details = h('div', { class: 'stack', hidden: !alert.on }, alarm,
    h('section', { class: 'stack' }, h('h3', {}, 'Son'),
      prayer.id === 'fajr' && h('p', { class: 'muted note' }, 'L’adhan du Fajr comporte une phrase de plus (« as-salatu khayrun mina-n-nawm »). Ces enregistrements ne la contiennent pas forcément : tu peux en importer un propre au Fajr.'),
      soundList(prayer)));

  const more = h('button', {
    type: 'button', class: 'btn', 'aria-expanded': 'false', 'aria-controls': 'alert-options', hidden: !alert.on,
    onclick: () => {
      options.hidden = !options.hidden;
      more.setAttribute('aria-expanded', String(!options.hidden));
      if (!options.hidden) requestAnimationFrame(() => options.scrollIntoView({ behavior: 'smooth', block: 'center' }));
    },
  }, icon('gear'), 'Options');

  const foot = h('div', { class: 'panel-foot actions' },
    h('button', { type: 'button', class: 'btn primary', onclick: () => done(alertFor(prayer.id).on ? `Alerte ${prayer.fr} enregistrée.` : `Alerte ${prayer.fr} coupée.`) }, 'Valider'),
    more,
    h('button', {
      type: 'button', class: 'btn quiet wide',
      onclick: () => {
        const same = alertFor(prayer.id);
        save({ alerts: Object.fromEntries(DAILY_PRAYERS.map((p) => [p.id, { ...same }])) });
        done('Réglage appliqué aux cinq prières.');
      },
    }, 'Appliquer aux cinq prières'));

  openPanel(`Alerte ${prayer.fr}`,
    h('label', { class: 'setting switch' }, h('strong', {}, 'Me prévenir'),
      h('input', {
        type: 'checkbox', role: 'switch', checked: alert.on,
        onchange: async (e) => {
          const on = e.target.checked;
          saveAlert(prayer.id, { on });
          details.hidden = more.hidden = !on;
          if (!on) { options.hidden = true; more.setAttribute('aria-expanded', 'false'); }
          if (!on) stopSound();
          refresh();
          if (on && await askPermission() === 'denied') toast('Les notifications sont bloquées pour cette app. Le son et le bandeau marcheront quand elle est ouverte.');
        },
      })),
    ANDROID
      ? h('p', { class: 'muted note' }, 'Tu es prévenu même app fermée, avec l’adhan en entier. Touche « Arrêter » dans la notification pour le couper. En mode silencieux, le téléphone reste muet.')
    : NATIVE
      ? h('p', { class: 'muted note' }, 'Tu reçois la notification même app fermée. L’adhan y dure 29 secondes au plus, limite fixée par Apple : touche-la aussitôt pour l’entendre en entier. En mode silencieux, Ne pas déranger ou Sommeil, l’iPhone reste muet.')
      : h('p', { class: 'warning' }, 'Dans cette version web, l’alerte ne se déclenche que si l’app est ouverte à l’écran.'),
    details, options, foot);
}
