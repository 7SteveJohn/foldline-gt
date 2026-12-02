import { HAIRPINS } from './config.js';

// Normalized route stations trace the lightning loop clockwise around the drafting sheet.
export const ROUTE = [
  [0.16,0.61],[0.20,0.53],[0.31,0.49],[0.37,0.44],[0.35,0.37],[0.28,0.34],
  [0.21,0.30],[0.23,0.22],[0.39,0.19],[0.52,0.22],[0.59,0.30],[0.70,0.32],
  [0.79,0.37],[0.82,0.47],[0.76,0.54],[0.67,0.56],[0.61,0.62],[0.61,0.71],
  [0.73,0.77],[0.82,0.82],[0.79,0.89],[0.63,0.91],[0.48,0.88],[0.39,0.81],
  [0.30,0.78],[0.20,0.75],[0.14,0.69],
];

export function pointAt(progress) {
  const p = ((progress % 1) + 1) % 1;
  const scaled = p * ROUTE.length;
  const i = Math.floor(scaled), t = scaled - i;
  const a = ROUTE[i], b = ROUTE[(i + 1) % ROUTE.length];
  const prev = ROUTE[(i + ROUTE.length - 1) % ROUTE.length];
  const next = ROUTE[(i + 2) % ROUTE.length];
  const blend = (x,y,z,w) => .5 * ((2*y) + (-x+z)*t + (2*x-5*y+4*z-w)*t*t + (-x+3*y-3*z+w)*t*t*t);
  const x = blend(prev[0],a[0],b[0],next[0]), y = blend(prev[1],a[1],b[1],next[1]);
  const dx = b[0]-a[0], dy = b[1]-a[1], len = Math.hypot(dx,dy) || 1;
  return { x, y, angle: Math.atan2(dy,dx), nx: -dy/len, ny: dx/len };
}

export function hairpinAt(progress) {
  return HAIRPINS.findIndex((p) => Math.abs(((progress - p + .5) % 1 + 1) % 1 - .5) < .022);
}
