import React from 'react';
import {C, FONT, SAFE, T, TYPE, W, clamp01, easeAuslauf, easeWeich, prog} from '../tokens';
import {subtitleBlocks} from '../data/timeline';

/** Der Qalam: Schreibrohr mit schräg geschnittener Spitze, Schlitz, zwei Bändern, ca. 60° geneigt. Spitze = (x, y). */
export const Qalam: React.FC<{x: number; y: number; opacity: number; scale?: number}> = ({x, y, opacity, scale = 1}) => {
  if (opacity <= 0.001) return null;
  return (
    <svg
      width={60 * scale}
      height={300 * scale}
      viewBox="-30 -300 60 300"
      style={{position: 'absolute', left: x - 30 * scale, top: y - 300 * scale, overflow: 'visible', opacity, transformOrigin: `${30 * scale}px ${300 * scale}px`, transform: 'rotate(30deg)'}}
    >
      <defs>
        <linearGradient id="qschaft" x1="0" x2="1">
          <stop offset="0" stopColor="#2a1d18" />
          <stop offset="0.5" stopColor="#3d2b22" />
          <stop offset="1" stopColor="#24180f" />
        </linearGradient>
      </defs>
      {/* Schaft */}
      <path d="M -11 -290 L 11 -290 L 11 -58 L 0 0 L -11 -40 Z" fill="url(#qschaft)" stroke={C.goldHell} strokeWidth={2.2} strokeLinejoin="round" />
      {/* schräg geschnittene Spitze */}
      <path d="M -11 -40 L 11 -58" stroke={C.goldHell} strokeWidth={1.6} />
      {/* Schlitz */}
      <path d="M 0 -4 L 2 -34" stroke={C.goldHell} strokeWidth={1.2} strokeLinecap="round" />
      {/* zwei Bänder */}
      <rect x={-11} y={-200} width={22} height={7} fill="none" stroke={C.goldHell} strokeWidth={1.6} />
      <rect x={-11} y={-186} width={22} height={4} fill="none" stroke={C.goldHell} strokeWidth={1.2} />
    </svg>
  );
};

/** Weiche, dunkle Fläche hinter Schrift (Kontrast ≥ 4,5:1). */
export const Calm: React.FC<{cx: number; cy: number; w: number; h: number; opacity: number}> = ({cx, cy, w, h, opacity}) => (
  <div
    style={{
      position: 'absolute',
      left: cx - w / 2,
      top: cy - h / 2,
      width: w,
      height: h,
      background: 'radial-gradient(ellipse 50% 50% at 50% 50%, rgba(22,15,13,0.85) 0%, rgba(22,15,13,0.66) 45%, rgba(22,15,13,0) 100%)',
      opacity,
    }}
  />
);

/**
 * Arabisches Wort, per Maske von rechts nach links geschrieben; die Feder führt die Kante.
 * Gibt die Federposition zurück, damit der Qalam weich weitergleiten kann.
 */
export const ArabicWrite: React.FC<{
  text: string;
  cx: number;
  cy: number;
  size: number;
  p: number; // 0..1 Schreibfortschritt
  color: string;
  opacity?: number;
  glow?: number;
  measuredWidth: number; // geschätzte Breite in px
}> = ({text, cx, cy, size, p, color, opacity = 1, glow = 0}) => {
  const e = clamp01(p);
  return (
    <div
      style={{
        position: 'absolute',
        left: cx - 700,
        top: cy - size,
        width: 1400,
        height: size * 2,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        direction: 'rtl',
        fontFamily: FONT.mushaf,
        fontSize: size,
        lineHeight: 1,
        color,
        opacity,
        // Maske von rechts nach links mit weicher Kante
        WebkitMaskImage: `linear-gradient(to left, #000 ${e * 100}%, transparent ${e * 100 + 4}%)`,
        maskImage: `linear-gradient(to left, #000 ${e * 100}%, transparent ${e * 100 + 4}%)`,
        textShadow: glow > 0 ? `0 0 ${18 * glow}px rgba(233,213,166,${0.55 * glow})` : undefined,
        whiteSpace: 'nowrap',
      }}
    >
      {text}
    </div>
  );
};

/** Stichwort klein unter dem arabischen Wort, mit Unterstreichung in accent (von rechts nach links gezogen). */
export const Stichwort: React.FC<{text: string; cx: number; y: number; appear: number; underline: number; size?: number; color?: string}> = ({
  text,
  cx,
  y,
  appear,
  underline,
  size = 58,
  color = C.elfenbein,
}) => {
  if (appear <= 0) return null;
  const e = easeAuslauf(clamp01(appear));
  return (
    <div style={{position: 'absolute', left: cx - 500, width: 1000, top: y, textAlign: 'center', opacity: e, transform: `translateY(${(1 - e) * 18}px)`, filter: `blur(${(1 - e) * 10}px)`}}>
      <span style={{position: 'relative', fontFamily: FONT.serif, fontWeight: 600, fontSize: size, lineHeight: 1.15, color, fontVariantNumeric: 'lining-nums'}}>
        {text}
        <span
          style={{
            position: 'absolute',
            right: 0,
            bottom: -8,
            height: 3,
            width: `${easeWeich(clamp01(underline)) * 100}%`,
            background: C.accent,
            borderRadius: 2,
          }}
        />
      </span>
    </div>
  );
};

/** Wort-für-Wort-Untertitel (Stil untertitel), Unterkante 1505 px, max. 900 px breit. */
export const Subtitles: React.FC<{t: number}> = ({t}) => {
  const block = subtitleBlocks.find((b) => t >= b.start - T.wortVorlauf - 0.01 && t < b.end + 0.3);
  if (!block) return null;
  const out = 1 - prog(t, block.end, block.end + 0.3);
  return (
    <div
      style={{
        position: 'absolute',
        left: (W - SAFE.rechts - 900) / 2 + 10,
        width: 900,
        bottom: 1920 - SAFE.untertitelUnten,
        textAlign: 'center',
        fontFamily: FONT.serif,
        fontSize: TYPE.untertitel.fontSize,
        lineHeight: TYPE.untertitel.lineHeight,
        fontWeight: TYPE.untertitel.fontWeight,
        color: C.elfenbein,
        opacity: out,
        filter: out < 1 ? `blur(${(1 - out) * 6}px)` : undefined,
        textShadow: '0 2px 22px rgba(20,13,11,0.95), 0 0 8px rgba(20,13,11,0.8), 0 0 2px rgba(20,13,11,0.9)',
        fontVariantNumeric: 'lining-nums',
      }}
    >
      {block.words.map((w, k) => {
        const p = easeAuslauf(prog(t, w.t - T.wortVorlauf, w.t - T.wortVorlauf + T.wortEinblenden));
        return (
          <span
            key={k}
            style={{
              display: 'inline-block',
              marginRight: '0.24em',
              opacity: p,
              transform: `translateY(${(1 - p) * 12}px)`,
              filter: `blur(${(1 - p) * 7}px)`,
              color: w.key ? C.goldHell : C.elfenbein,
              fontWeight: w.key ? 700 : 600,
            }}
          >
            {w.w}
          </span>
        );
      })}
    </div>
  );
};

/** Pill-Label oben (Stil label, Rahmen 1,5 px accent, Text altgold auf dunklem Grund). */
export const Label: React.FC<{text: string; appear: number}> = ({text, appear}) => {
  if (appear <= 0) return null;
  const e = easeAuslauf(clamp01(appear));
  return (
    <div style={{position: 'absolute', top: SAFE.oben + 40, left: 0, width: W - SAFE.rechts, display: 'flex', justifyContent: 'center', opacity: e, filter: `blur(${(1 - e) * 10}px)`}}>
      <div
        style={{
          fontFamily: FONT.serif,
          fontSize: TYPE.label.fontSize,
          fontWeight: TYPE.label.fontWeight,
          letterSpacing: TYPE.label.letterSpacing,
          textTransform: 'uppercase',
          color: C.altgold,
          border: `1.5px solid ${C.accent}`,
          borderRadius: 99,
          padding: '10px 30px',
          lineHeight: 1.1,
        }}
      >
        {text}
      </div>
    </div>
  );
};
