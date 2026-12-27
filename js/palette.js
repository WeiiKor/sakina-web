// Couleurs de l'app. Chaque palette reprend la clarté des beiges et bruns d'origine et n'en change que la teinte :
// les textes restent donc aussi lisibles d'une couleur à l'autre.

// Mêmes valeurs que :root et [data-theme=dark] dans css/app.css.
const BASE = {
  light: { bg: '#f0e4d0', surface: '#fffcf6', sunken: '#e2d0b5', ink: '#24160d', muted: '#573f2c', line: '#cfb995', accent: '#6d3a17', 'on-accent': '#fff9ef', 'accent-soft': '#e6cfab' },
  dark: { bg: '#17100b', surface: '#281d15', sunken: '#3b2c20', ink: '#fbf4ea', muted: '#d5c2ab', line: '#5a4636', accent: '#efbf88', 'on-accent': '#231406', 'accent-soft': '#573d25' },
};

/** id, nom, teinte (degrés), force de la couleur : fonds puis accent. */
export const PALETTES = [
  { id: 'beige', name: 'Beige' },
  { id: 'olive', name: 'Olive', hue: 122, soft: 0.95, strong: 1 },
  { id: 'emeraude', name: 'Émeraude', hue: 165, soft: 0.75, strong: 1.05 },
  { id: 'ocean', name: 'Océan', hue: 225, soft: 0.75, strong: 1.15 },
  { id: 'nuit', name: 'Bleu nuit', hue: 268, soft: 0.8, strong: 1.45 },
  { id: 'prune', name: 'Prune', hue: 325, soft: 0.75, strong: 1.25 },
  { id: 'rose', name: 'Rose', hue: 8, soft: 0.95, strong: 1.4 },
  { id: 'ardoise', name: 'Gris', hue: 250, soft: 0.2, strong: 0.25 },
];

const linear = (v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const gamma = (v) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);

/** #rrggbb → [clarté, force, teinte] dans l'espace OKLCH, où une même clarté se voit pareil pour toutes les teintes. */
function toLch(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => linear(parseInt(hex.slice(i, i + 2), 16) / 255));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const c = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(a, c), (Math.atan2(c, a) * 180) / Math.PI];
}

function toHex(L, C, H) {
  const rad = (H * Math.PI) / 180;
  for (let c = C; ; c *= 0.94) { // une couleur hors de l'écran est adoucie jusqu'à exister
    const [a, b] = [c * Math.cos(rad), c * Math.sin(rad)];
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
    const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
    const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
    const rgb = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
    if (c < 0.001 || rgb.every((v) => v > -0.0005 && v < 1.0005)) {
      return `#${rgb.map((v) => Math.round(gamma(Math.min(1, Math.max(0, v))) * 255).toString(16).padStart(2, '0')).join('')}`;
    }
  }
}

/** Couleur choisie à la main : sa teinte et sa vivacité, appliquées aux mêmes clartés. */
const custom = (hex) => { const [, c, hue] = toLch(hex); const k = Math.min(1.7, c / 0.075); return { hue, soft: Math.min(1, k * 0.75), strong: k }; };

/** Couleur libre : [teinte 0-359, intensité 0-100]. Les anciennes étaient enregistrées en #rrggbb. */
export function ownColor(choice) {
  const own = /^lch:(\d+):(\d+)$/.exec(choice || '');
  if (own) return [Number(own[1]), Number(own[2])];
  const old = /^#[0-9a-f]{6}$/i.test(choice || '') ? custom(choice) : PALETTES.find((x) => x.id === choice && x.hue != null) || { hue: 60, strong: 0.9 };
  return [Math.round(old.hue + 360) % 360, Math.round(Math.min(100, (old.strong / 1.7) * 100))];
}
export const isOwnColor = (choice) => /^(lch:|#)/.test(choice || '');
/** Couleurs du cercle, pour dessiner la réglette. */
export const RAINBOW = Array.from({ length: 13 }, (_, i) => toHex(0.62, 0.13, i * 30));
export const vivid = (hue, strength) => toHex(0.62, (0.13 * strength) / 100, hue);

/** Les neuf couleurs de l'app, en clair ou en sombre. choice : identifiant d'une palette, ou couleur libre. */
export function paletteColors(choice, dark) {
  const base = BASE[dark ? 'dark' : 'light'];
  const [hue, strength] = isOwnColor(choice) ? ownColor(choice) : [];
  const p = hue != null ? { hue, soft: Math.min(1, (strength / 100) * 1.3), strong: (strength / 100) * 1.7 } : PALETTES.find((x) => x.id === choice) || PALETTES[0];
  if (p.hue == null) return base;
  return Object.fromEntries(Object.entries(base).map(([name, hex]) => {
    const [L, C] = toLch(hex);
    return [name, toHex(L, C * (name === 'accent' ? p.strong : p.soft), p.hue)];
  }));
}

const WIDGET = ['surface', 'ink', 'muted', 'accent', 'accent-soft', 'on-accent'];
/** Couleurs des widgets : fond, texte, texte pâle, accent, accent doux, texte sur l'accent. null en beige, qu'ils ont déjà. */
export function widgetColors(choice) {
  if (paletteColors(choice, false) === BASE.light) return null;
  const [light, dark] = [false, true].map((night) => { const colors = paletteColors(choice, night); return WIDGET.map((name) => colors[name]); });
  return { light, dark };
}
