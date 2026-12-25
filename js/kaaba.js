// La Kaaba, dessinée de trois quarts : murs couverts de la kiswa noire, bande dorée et porte.

import { svg } from './ui.js';

/** Groupe SVG centré sur (0, 0), haut d'environ 2 × size. */
export function kaaba(size = 14) {
  return svg('g', { class: 'kaaba', transform: `scale(${size / 14})` },
    svg('path', { d: 'M0 14.5L-13.500 9.500V-8.500L0 -4Z', fill: '#17130f' }),
    svg('path', { d: 'M0 14.500L13.500 9.500V-8.500L0 -4Z', fill: '#2c251e' }),
    svg('path', { d: 'M0 -4L-13.500 -8.500L0 -13L13.500 -8.500Z', fill: '#5b5044' }),
    // Bande dorée, avec ses calligraphies suggérées par des traits.
    svg('path', { d: 'M0 1.200L-13.500 -3.500V-6L0 -1.400Z', fill: '#c9962f' }),
    svg('path', { d: 'M0 1.200L13.500 -3.500V-6L0 -1.400Z', fill: '#e6b84c' }),
    svg('path', { d: 'M-11.500 -4.100L-1.800 -.8M1.800 -.8L11.500 -4.100', fill: 'none', stroke: '#7d5a14', 'stroke-width': 0.8, 'stroke-dasharray': '1.600 .9' }),
    // Porte
    svg('path', { d: 'M4 11.700V4.300L8 2.900V10.200Z', fill: '#e6b84c' }),
    svg('path', { d: 'M6 11V3.600', fill: 'none', stroke: '#8f6a1c', 'stroke-width': 0.7 }),
    svg('path', { d: 'M0 14.500L-13.500 9.500V-8.500L0 -13L13.500 -8.500V9.500ZM0 14.500V-4M-13.500 -8.500L0 -4L13.500 -8.500', class: 'kaaba-edge' }));
}

/** La même, en petite icône pour les menus. */
export const kaabaIcon = () => svg('svg', { viewBox: '-15 -15 30 31', class: 'icon icon-kaaba', 'aria-hidden': 'true' }, kaaba(14));
