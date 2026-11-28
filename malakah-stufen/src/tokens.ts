// Werte 1:1 aus dem Malakah Motion Blueprint (tokens.json).
export const C = {
  gruen: '#12372D',
  nacht: '#0C2820',
  daemmerung: '#3B2B27',
  elfenbein: '#F3EDE0',
  altgold: '#B69A67',
  goldHell: '#D2B985',
  goldGlanz: '#E9D5A6',
  inkMuted: '#F3EDE0C7',
  accent: '#B69A67',
} as const;

export const FONT = {
  serif: '"Cormorant Garamond", "Cormorant", Georgia, serif',
  mushaf: '"KFGQPC Uthmanic Script HAFS", "Amiri Quran", serif',
} as const;

// Typo-Stile (px bei 1080 Breite)
export const TYPE = {
  heroWort: {fontSize: 210, lineHeight: 1.1, fontWeight: 500, letterSpacing: 2},
  titel: {fontSize: 120, lineHeight: 1.1, fontWeight: 500},
  cta: {fontSize: 104, lineHeight: 1.1, fontWeight: 600},
  seitenFrage: {fontSize: 74, lineHeight: 1.15, fontWeight: 600},
  untertitel: {fontSize: 62, lineHeight: 1.18, fontWeight: 600},
  zeile: {fontSize: 46, lineHeight: 1.2, fontWeight: 500},
  handle: {fontSize: 38, lineHeight: 1.1, fontWeight: 500, letterSpacing: 1},
  label: {fontSize: 36, lineHeight: 1.1, fontWeight: 600, letterSpacing: 6},
  vers: {fontSize: 92, lineHeight: 1.9, fontWeight: 400},
} as const;

export const FPS = 30;
export const W = 1080;
export const H = 1920;

export const SAFE = {
  oben: 250,
  unten: 400,
  rechts: 140,
  seitenrand: 60,
  untertitelOben: 1340,
  untertitelUnten: 1505,
} as const;

// Timing (Sekunden)
export const T = {
  textEinblenden: 0.7,
  wortEinblenden: 0.3,
  wortVorlauf: 0.06,
  szenenUebergang: 0.9,
  endkarteRuhe: 4,
  stufenFahrt: 1.2,
} as const;

// cubic-bezier-Kurven aus dem Blueprint
const bezier = (x1: number, y1: number, x2: number, y2: number) => {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sy = (t: number) => ((ay * t + by) * t + cy) * t;
  const dsx = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 8; i++) {
      const d = dsx(t);
      if (Math.abs(d) < 1e-6) break;
      t -= (sx(t) - x) / d;
    }
    return sy(Math.min(1, Math.max(0, t)));
  };
};
export const easeWeich = bezier(0.45, 0, 0.55, 1);
export const easeAuslauf = bezier(0.16, 1, 0.3, 1);

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
/** Fortschritt 0..1 zwischen zwei Zeitpunkten (Sekunden). */
export const prog = (t: number, a: number, b: number) => clamp01((t - a) / (b - a));
