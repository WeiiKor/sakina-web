// Boussole : le capteur donne des mesures irrégulières, on les lisse à chaque image de l'écran.

import { h, svg, openPanel } from './ui.js';
import { NATIVE } from './native.js';
import { androidSensor } from './android.js';
import { t } from './i18n.js';

const SMOOTH = 0.13;   // secondes : temps de réponse de l'aiguille
const wrap = (a) => ((a % 360) + 540) % 360 - 180;
const listeners = new Set(); // précision, suivie aussi par le volet de calibrage
let accuracyNow = null;

/** Suit un cap brut et rend un cap fluide, toujours par le côté le plus court. */
export function smoother(onturn) {
  let target = null;
  let shown = null;
  let speed = 0;
  let last = 0;
  let frame = 0;
  const step = (now) => {
    frame = requestAnimationFrame(step);
    if (target == null) return;
    if (shown == null) { shown = target; onturn(shown); last = now; return; }
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    // Ressort amorti : pas de saccade au départ, pas de dépassement à l'arrivée.
    const pull = 1 / SMOOTH;
    const gap = wrap(target - shown);
    speed += (gap * pull * pull - 2 * pull * speed) * dt;
    if (Math.abs(gap) < 0.05 && Math.abs(speed) < 0.05) return;
    shown = (shown + speed * dt + 360) % 360;
    onturn(shown);
  };
  frame = requestAnimationFrame(step);
  return { set: (heading) => { target = heading; }, stop: () => cancelAnimationFrame(frame) };
}

const report = (accuracy) => { accuracyNow = accuracy; listeners.forEach((fn) => fn(accuracy)); };

/**
 * Démarre la boussole. Rend { stop }, { error } ou { waiting } si Safari exige d'abord un toucher.
 * Dans l'app iPhone, iOS fournit le nord vrai ; dans Safari, seulement le nord magnétique.
 */
export async function startCompass({ onturn, onaccuracy, asked }) {
  const sensor = androidSensor || (NATIVE && window.Capacitor.Plugins.Sakina);
  if (!sensor && typeof DeviceOrientationEvent?.requestPermission === 'function') {
    if (!asked) return { waiting: true };
    try { if (await DeviceOrientationEvent.requestPermission() !== 'granted') return { error: 'Accès à la boussole refusé.' }; } catch { return { error: 'Accès à la boussole refusé.' }; }
  }
  const flow = smoother(onturn);
  listeners.add(onaccuracy);
  let off;
  if (sensor) {
    const handle = await sensor.addListener('heading', (e) => { flow.set(e.heading); if (e.accuracy !== accuracyNow) report(e.accuracy); });
    await sensor.startHeading();
    off = () => { handle.remove(); sensor.stopHeading(); };
  } else {
    const name = 'ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation';
    const read = (e) => {
      const heading = e.webkitCompassHeading ?? (e.absolute && e.alpha != null ? 360 - e.alpha : null);
      if (heading == null) return;
      const turned = (screen.orientation?.angle || 0);
      flow.set((heading + turned) % 360);
      const accuracy = e.webkitCompassAccuracy ?? null;
      if (accuracy !== accuracyNow) report(accuracy);
    };
    addEventListener(name, read);
    off = () => removeEventListener(name, read);
  }
  return { stop: () => { off(); flow.stop(); listeners.delete(onaccuracy); accuracyNow = null; } };
}

/** Volet : le geste en « 8 », avec la précision en direct. */
export function openCalibration() {
  const state = h('p', { class: 'qibla-status', role: 'status' });
  const show = (accuracy) => {
    if (!state.isConnected && state.dataset.shown) { listeners.delete(show); return; }
    state.textContent = t(accuracy == null ? '' : accuracy < 0 || accuracy > 30 ? 'Continue le mouvement…' : accuracy > 15 ? 'Presque bon, encore un peu.' : 'La boussole est bien réglée.');
  };
  const path = 'M0 0C26 -46 74 -40 74 0S26 46 0 0S-74 -40 -74 0S-26 46 0 0Z';
  const phone = svg('g', { class: 'phone' }, svg('rect', { x: -11, y: -19, width: 22, height: 38, rx: 5 }), svg('line', { x1: -4, x2: 4, y1: 14, y2: 14 }));
  phone.append(svg('animateMotion', { dur: '4s', repeatCount: 'indefinite', path }));
  openPanel('Recalibrer la boussole',
    svg('svg', { viewBox: '-110 -70 220 140', class: 'eight', role: 'img', 'aria-label': t('Téléphone qui dessine un huit dans l’air') }, svg('path', { d: path }), phone),
    h('p', {}, 'Tiens le téléphone devant toi et dessine un grand « 8 » dans l’air, trois ou quatre fois, en tournant le poignet.'),
    h('p', { class: 'muted' }, 'Éloigne-toi du métal, d’une voiture, d’un ordinateur ou d’une coque aimantée : ils trompent la boussole.'),
    state);
  state.dataset.shown = '1';
  listeners.add(show);
  show(accuracyNow);
}
