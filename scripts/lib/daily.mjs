// Real-transit daily rashifal wrapper (no hash/random copy or pseudo-percentages).
// Delegates directly to assets/js/rashifal-transit.js using astronony-engine (VSOP87+ELP, MIT).
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const RT = require('../../assets/js/rashifal-transit.js');

export const computeSky = RT.computeSky;
export const dailyForTransit = RT.dailyForTransit;

export function dailyFor(rashiIndex, dateStr, lang = 'hi', skyOverride = null) {
  return RT.dailyForTransit(rashiIndex, dateStr, lang, skyOverride);
}
