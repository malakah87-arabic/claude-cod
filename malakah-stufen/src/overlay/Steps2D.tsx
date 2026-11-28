import React from 'react';
import {A, STEPS} from '../data/timeline';
import {Cam, riserRect} from '../scene/layout';
import {arriveAt} from '../scene/world';
import {C, FONT, clamp01, easeAuslauf, easeWeich, prog, T} from '../tokens';
import {measure} from './measure';
import {ArabicWrite, Calm, Qalam, Stichwort} from './Text';

const WORD_DUR = 0.95;
const LINE_DUR = 0.6;

type Geo = {cx: number; cy: number; size: number; wordW: number; stY: number; stW: number; stSize: number};

/** Lage von Wort und Stichwort auf der Setzstufe i für die aktuelle Kamera. */
export const stepGeo = (cam: Cam, i: number): Geo => {
  const r = riserRect(cam, i);
  const s = STEPS[i];
  const size = Math.min(r.h * 0.44, 210) * (i === 6 ? 1.08 : 1);
  const wordW = measure(s.ar, size, 'mushaf');
  // Bildmitte (Kamera steht mittig vor der Treppe). Bei صِدْق wird die Gruppe aus Wort + صِدْق zentriert.
  const exW = s.extra ? measure(s.extra.ar, size * 0.5, 'mushaf') + 40 : 0;
  const cx = r.cx + exW / 2;
  const cy = r.top + r.h * 0.33;
  const stSize = Math.max(44, size * 0.3);
  const stY = cy + size * 0.55;
  return {cx, cy, size, wordW, stY, stW: measure(s.stichwort, stSize, 'serif', 600), stSize};
};

type Stroke = {start: number; end: number; from: [number, number]; to: [number, number]};

/** Alle Striche der Feder zur Zeit t (Positionen hängen von der Kamera ab). */
const strokes = (cam: Cam): Stroke[] => {
  const out: Stroke[] = [];
  STEPS.forEach((s, i) => {
    const g = stepGeo(cam, i);
    out.push({start: s.t, end: s.t + WORD_DUR, from: [g.cx + g.wordW / 2, g.cy + g.size * 0.12], to: [g.cx - g.wordW / 2, g.cy + g.size * 0.12]});
    if (s.extra) {
      const ex = extraGeo(g);
      out.push({start: s.extra.t, end: s.extra.t + 0.6, from: [ex.cx + ex.w / 2, ex.cy + ex.size * 0.1], to: [ex.cx - ex.w / 2, ex.cy + ex.size * 0.1]});
    }
    const uy = g.stY + g.stSize * 1.15 + 8;
    out.push({start: s.stichwortT, end: s.stichwortT + LINE_DUR, from: [g.cx + g.stW / 2, uy], to: [g.cx - g.stW / 2, uy]});
  });
  return out;
};

const extraGeo = (g: Geo) => {
  const size = g.size * 0.5;
  const w = measure('صِدْق', size, 'mushaf');
  // links neben dem Wort, etwas tiefer
  return {cx: g.cx - g.wordW / 2 - 40 - w / 2, cy: g.cy + g.size * 0.2, size, w};
};

/** Federposition: auf dem Strich, im weichen Bogen dazwischen; bei Lücken > 2 s aus- und einblenden. */
const qalamAt = (cam: Cam, t: number) => {
  const st = strokes(cam);
  for (let k = 0; k < st.length; k++) {
    const s = st[k];
    // Speed-Ramp: langsam ansetzen, zügig ziehen, weich auslaufen
    if (t >= s.start && t <= s.end) {
      const p = easeWeich(prog(t, s.start, s.end));
      return {x: s.from[0] + (s.to[0] - s.from[0]) * p, y: s.from[1] + (s.to[1] - s.from[1]) * p, o: 1};
    }
    const n = st[k + 1];
    if (n && t > s.end && t < n.start) {
      const gap = n.start - s.end;
      if (gap > 2) {
        const outP = prog(t, s.end, s.end + 0.45);
        const inP = prog(t, n.start - 0.45, n.start);
        if (t < s.end + 0.45) return {x: s.to[0] - 20 * outP, y: s.to[1] - 30 * outP, o: 1 - outP};
        if (t > n.start - 0.45) return {x: n.from[0] + 20 * (1 - inP), y: n.from[1] - 30 * (1 - inP), o: inP};
        return {x: 0, y: 0, o: 0};
      }
      const p = easeWeich(prog(t, s.end, n.start));
      const x = s.to[0] + (n.from[0] - s.to[0]) * p;
      const y = s.to[1] + (n.from[1] - s.to[1]) * p - Math.sin(Math.PI * p) * 90; // weicher Bogen
      return {x, y, o: 1};
    }
  }
  return {x: 0, y: 0, o: 0};
};

/** Herz-Ornament aus Goldfäden (al-Ḫalīl). */
const HeartOrnament: React.FC<{p: number; cx: number; cy: number}> = ({p, cx, cy}) => {
  if (p <= 0) return null;
  const paths = [
    'M 0 70 C -60 20 -120 -20 -120 -80 C -120 -130 -70 -155 -30 -135 C -12 -126 -4 -112 0 -100 C 4 -112 12 -126 30 -135 C 70 -155 120 -130 120 -80 C 120 -20 60 20 0 70 Z',
    'M 0 40 C -40 5 -85 -25 -85 -72 C -85 -105 -52 -118 -26 -104 C -12 -96 -4 -86 0 -76 C 4 -86 12 -96 26 -104 C 52 -118 85 -105 85 -72 C 85 -25 40 5 0 40 Z',
    // Arabeske Fäden, die das Herz durchziehen
    'M -150 -40 C -90 -90 -40 10 0 -30 C 40 -70 90 30 150 -20',
    'M -140 10 C -80 -30 -30 50 10 0 C 50 -45 100 40 145 15',
    'M 0 -100 C -10 -60 10 -30 0 10 C -10 40 0 55 0 70',
  ];
  return (
    <svg width={360} height={300} viewBox="-180 -170 360 260" style={{position: 'absolute', left: cx - 180, top: cy - 170, overflow: 'visible'}}>
      {paths.map((d, k) => {
        const e = easeWeich(clamp01(p * 1.6 - k * 0.15));
        return (
          <path
            key={k}
            d={d}
            fill="none"
            stroke={C.altgold}
            strokeWidth={k < 2 ? 2.6 : 1.6}
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - e}
            opacity={k < 2 ? 0.95 : 0.75}
          />
        );
      })}
    </svg>
  );
};

export const Steps2D: React.FC<{t: number; cam: Cam}> = ({t, cam}) => {
  const q = qalamAt(cam, t);
  const items: React.ReactNode[] = [];
  STEPS.forEach((s, i) => {
    const next = STEPS[i + 1];
    const showFrom = s.t - 0.05;
    // Text verschwindet, sobald die Kamera zur nächsten Stufe fährt (nichts in der Untertitelzone)
    const hideAt = next ? arriveAt(i + 1) - T.stufenFahrt : A.vers1.start - 1.0;
    if (t < showFrom || t > hideAt + 0.45) return;
    const out = 1 - easeWeich(prog(t, hideAt, hideAt + 0.45));
    const g = stepGeo(cam, i);
    const write = prog(t, s.t, s.t + WORD_DUR);
    const isKhalil = i === 6;
    items.push(
      <React.Fragment key={s.id}>
        <Calm cx={g.cx} cy={g.cy + g.size * 0.25} w={Math.max(g.wordW, g.stW) + (isKhalil ? 520 : 360)} h={g.size * (isKhalil ? 2.5 : 2.1)} opacity={(isKhalil ? 1 : 0.9) * out * easeAuslauf(prog(t, s.t - 0.3, s.t + 0.2))} />
        <ArabicWrite text={s.ar} cx={g.cx} cy={g.cy} size={g.size} p={write} color={isKhalil ? C.goldHell : C.elfenbein} opacity={out} glow={isKhalil ? 0.6 : 0} measuredWidth={g.wordW} />
        <Stichwort text={s.stichwort} cx={g.cx} y={g.stY} size={g.stSize} appear={prog(t, s.stichwortT - T.wortVorlauf, s.stichwortT + T.textEinblenden) * out} underline={prog(t, s.stichwortT, s.stichwortT + LINE_DUR)} />
      </React.Fragment>,
    );
    if (s.extra && t >= s.extra.t) {
      const ex = extraGeo(g);
      const glow = prog(t, s.extra.t + 0.5, s.extra.t + 0.9) * (1 - prog(t, s.extra.t + 1.6, s.extra.t + 2.2));
      items.push(
        <ArabicWrite key="extra" text={s.extra.ar} cx={ex.cx} cy={ex.cy} size={ex.size} p={prog(t, s.extra.t, s.extra.t + 0.6)} color={glow > 0.02 ? mix(C.elfenbein, C.altgold, glow) : C.elfenbein} opacity={out} glow={glow * 0.6} measuredWidth={ex.w} />,
      );
    }
    if (isKhalil) {
      // Goldfäden ziehen sich durch eine Herz-Ornamentik („… dessen Liebe dein ganzes Herz durchdringt“)
      const hp = prog(t, 58.84, 60.9) * out;
      items.push(<div key="herz" style={{position: 'absolute', inset: 0, transform: 'scale(1.45)', transformOrigin: `${g.cx}px 560px`}}><HeartOrnament p={hp} cx={g.cx} cy={560} /></div>);
    }
  });
  return (
    <>
      {items}
      <Qalam x={q.x} y={q.y} opacity={q.o} scale={0.75} />
    </>
  );
};

const mix = (a: string, b: string, k: number) => {
  const pa = [1, 3, 5].map((o) => parseInt(a.slice(o, o + 2), 16));
  const pb = [1, 3, 5].map((o) => parseInt(b.slice(o, o + 2), 16));
  return `rgb(${pa.map((v, j) => Math.round(v + (pb[j] - v) * k)).join(',')})`;
};

export {FONT};
