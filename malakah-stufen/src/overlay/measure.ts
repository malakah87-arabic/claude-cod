import {FONT} from '../tokens';

const cache = new Map<string, number>();
let ctx: CanvasRenderingContext2D | null = null;

/** Breite eines Textes in px (nach dem Laden der Schriften). */
export const measure = (text: string, size: number, family: 'mushaf' | 'serif', weight = 400) => {
  const key = `${family}|${weight}|${size}|${text}`;
  const hit = cache.get(key);
  if (hit !== undefined) return hit;
  if (!ctx) ctx = document.createElement('canvas').getContext('2d');
  if (!ctx) return text.length * size * 0.45;
  ctx.font = `${weight} ${size}px ${FONT[family]}`;
  ctx.direction = family === 'mushaf' ? 'rtl' : 'ltr';
  const w = ctx.measureText(text).width;
  cache.set(key, w);
  return w;
};
