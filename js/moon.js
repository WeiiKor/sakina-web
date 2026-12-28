// La lune : âge et phase, d'après sa position calculée (principaux termes de Meeus). Juste à quelques heures près.

const sin = (d) => Math.sin((d * Math.PI) / 180);
const wrap = (d) => ((d % 360) + 360) % 360;

/** Âge de la lune : 0 nouvelle, 0,25 premier quartier, 0,5 pleine, 0,75 dernier quartier. */
export function moonAge(ms) {
  const d = ms / 864e5 + 2440587.5 - 2451545;
  const D = 297.8501921 + 12.19074912 * d; // écart moyen avec le soleil
  const S = 357.5291092 + 0.98560028 * d;
  const M = 134.9633964 + 13.06499295 * d;
  return wrap(D + 6.289 * sin(M) - 2.1 * sin(S) + 1.274 * sin(2 * D - M) + 0.658 * sin(2 * D) + 0.214 * sin(2 * M) + 0.11 * sin(D)) / 360;
}

/** Part éclairée, de 0 à 1. */
export const moonLight = (age) => (1 - Math.cos(2 * Math.PI * age)) / 2;

/** Instant de la prochaine nouvelle lune. */
export function nextNewMoon(ms) {
  let t = ms + (1 - moonAge(ms)) * 29.530588 * 864e5;
  for (let i = 0; i < 6; i++) { const age = moonAge(t); t -= (age > 0.5 ? age - 1 : age) * 29.530588 * 864e5; }
  return t;
}

const NAMES = ['Nouvelle lune', 'Premier croissant', 'Premier quartier', 'Gibbeuse croissante', 'Pleine lune', 'Gibbeuse décroissante', 'Dernier quartier', 'Dernier croissant'];
/** Nom de la phase ; les quatre phases exactes durent un jour. */
export function phaseName(age) {
  const quarter = Math.round(age * 4);
  return NAMES[Math.abs(age - quarter / 4) < 0.5 / 29.53 ? (quarter % 4) * 2 : Math.floor(age * 4) * 2 + 1];
}
