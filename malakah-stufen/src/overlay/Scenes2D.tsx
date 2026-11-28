import React from 'react';
import {A, STEPS, VERS1, VERS2, Vers} from '../data/timeline';
import {World} from '../scene/world';
import {riserRect} from '../scene/layout';
import {C, FONT, SAFE, T, TYPE, W, clamp01, easeAuslauf, easeWeich, prog} from '../tokens';
import {Calm, Label, Qalam} from './Text';
import {measure} from './measure';

// ---------- Goldstaub (nur Atmosphäre / Übergang) ----------
const rnd = (n: number) => {
  const x = Math.sin(n * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};
export const GoldDust: React.FC<{p: number; cx: number; cy: number; w: number; h: number; drift?: number; n?: number; rise?: boolean}> = ({p, cx, cy, w, h, drift = 260, n = 70, rise = false}) => {
  if (p <= 0 || p >= 1) return null;
  return (
    <>
      {Array.from({length: n}).map((_, k) => {
        const x0 = cx + (rnd(k) - 0.5) * w;
        const y0 = cy + (rnd(k + 99) - 0.5) * h;
        const dx = (rnd(k + 7) - 0.5) * drift;
        const dy = (rise ? -1 : 0.4) * drift * (0.4 + rnd(k + 3));
        const e = easeWeich(p);
        const o = Math.sin(Math.PI * p) * (0.4 + 0.6 * rnd(k + 5));
        const s = 2 + rnd(k + 11) * 4;
        return (
          <div
            key={k}
            style={{
              position: 'absolute',
              left: x0 + dx * e,
              top: y0 + dy * e,
              width: s,
              height: s,
              borderRadius: '50%',
              background: C.goldGlanz,
              boxShadow: `0 0 ${s * 3}px ${C.altgold}`,
              opacity: o,
            }}
          />
        );
      })}
    </>
  );
};

// ---------- Szene 1: drei Lichtmomente ----------
const LightMoments: React.FC<{t: number}> = ({t}) => {
  if (t < A.hookEnd || t > 5.9) return null;
  const end = 1 - prog(t, 5.3, 5.9);
  const pPath = prog(t, A.weg - 0.15, A.weg + 0.9);
  const pathOut = 1 - prog(t, A.geheimnisse - 0.3, A.geheimnisse + 0.2);
  const pLights = prog(t, A.geheimnisse - 0.05, A.geheimnisse + 0.6);
  const lightsOut = 1 - prog(t, A.herz - 0.3, A.herz + 0.1);
  const pHeart = prog(t, A.herz - 0.1, A.herz + 1.1);
  const cy = 820;
  // Feder zieht den Pfad
  const path = 'M 120 1080 C 300 980 260 820 470 760 C 680 700 640 560 820 500';
  const qp = easeWeich(pPath);
  // Näherung der Federspitze auf der Kurve (kubische Bézier-Stücke)
  const bez = (a: number[], b: number[], c: number[], d: number[], u: number) =>
    [0, 1].map((j) => (1 - u) ** 3 * a[j] + 3 * (1 - u) ** 2 * u * b[j] + 3 * (1 - u) * u * u * c[j] + u ** 3 * d[j]);
  const tip = qp < 0.5 ? bez([120, 1080], [300, 980], [260, 820], [470, 760], qp * 2) : bez([470, 760], [680, 700], [640, 560], [820, 500], qp * 2 - 1);
  return (
    <div style={{position: 'absolute', inset: 0, opacity: end}}>
      <Calm cx={470} cy={cy} w={900} h={900} opacity={0.6} />
      {pPath > 0 && pathOut > 0 && (
        <svg width={W} height={1920} style={{position: 'absolute', left: 0, top: 0}}>
          <path d={path} fill="none" stroke={C.altgold} strokeWidth={4} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - qp} opacity={pathOut} />
        </svg>
      )}
      <Qalam x={tip[0]} y={tip[1]} opacity={pPath > 0 && pPath < 1 ? 1 : Math.max(0, 1 - prog(t, A.weg + 0.9, A.weg + 1.3)) * (pPath > 0 ? 1 : 0)} scale={0.7} />
      {pLights > 0 && lightsOut > 0 && (
        <>
          {[-1, 1].map((s) => {
            const gap = 120 - 70 * easeWeich(pLights);
            return (
              <div
                key={s}
                style={{
                  position: 'absolute',
                  left: 470 + (s * gap) / 2 - 60,
                  top: cy - 60,
                  width: 120,
                  height: 120,
                  borderRadius: '50%',
                  background: `radial-gradient(circle, ${C.goldGlanz} 0%, rgba(233,213,166,0.35) 30%, rgba(233,213,166,0) 70%)`,
                  opacity: easeAuslauf(pLights) * lightsOut,
                }}
              />
            );
          })}
        </>
      )}
      {pHeart > 0 && <HeartLines p={pHeart} cx={470} cy={cy + 40} />}
    </div>
  );
};

const HeartLines: React.FC<{p: number; cx: number; cy: number}> = ({p, cx, cy}) => {
  const paths = [
    'M 0 70 C -60 20 -120 -20 -120 -80 C -120 -130 -70 -155 -30 -135 C -12 -126 -4 -112 0 -100 C 4 -112 12 -126 30 -135 C 70 -155 120 -130 120 -80 C 120 -20 60 20 0 70 Z',
    'M 0 40 C -40 5 -85 -25 -85 -72 C -85 -105 -52 -118 -26 -104 C -12 -96 -4 -86 0 -76 C 4 -86 12 -96 26 -104 C 52 -118 85 -105 85 -72 C 85 -25 40 5 0 40 Z',
  ];
  return (
    <svg width={360} height={300} viewBox="-180 -170 360 260" style={{position: 'absolute', left: cx - 180, top: cy - 170, overflow: 'visible'}}>
      {paths.map((d, k) => (
        <path key={k} d={d} fill="none" stroke={C.altgold} strokeWidth={k ? 1.8 : 3} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - easeWeich(clamp01(p * 1.3 - k * 0.25))} />
      ))}
    </svg>
  );
};

// ---------- Szene 2: „Freund“ ----------
const Freund: React.FC<{t: number}> = ({t}) => {
  if (t < A.freund - 0.1 || t > A.abstufungen + 1.6) return null;
  const inP = easeAuslauf(prog(t, A.freund - T.wortVorlauf, A.freund + T.textEinblenden));
  const dust = prog(t, A.abstufungen - 0.1, A.abstufungen + 1.5);
  const out = 1 - easeWeich(prog(t, A.abstufungen - 0.1, A.abstufungen + 0.5));
  return (
    <>
      <Calm cx={470} cy={820} w={900} h={600} opacity={0.7 * out} />
      <div
        style={{
          position: 'absolute',
          left: 0,
          width: W - SAFE.rechts,
          top: 700,
          textAlign: 'center',
          fontFamily: FONT.serif,
          fontSize: TYPE.heroWort.fontSize,
          fontWeight: TYPE.heroWort.fontWeight,
          lineHeight: TYPE.heroWort.lineHeight,
          letterSpacing: TYPE.heroWort.letterSpacing,
          color: C.goldHell,
          opacity: inP * out,
          transform: `translateY(${(1 - inP) * 18}px)`,
          filter: `blur(${(1 - inP) * 10 + (1 - out) * 8}px)`,
        }}
      >
        Freund
      </div>
      {/* zerfällt in Goldstaub, aus dem Staub bauen sich die Stufen auf */}
      <GoldDust p={dust} cx={470} cy={815} w={560} h={150} drift={520} n={110} />
    </>
  );
};

// ---------- Hook: oben leuchtet خَلِيل in Gold, dann Auflösung ----------
const Hook: React.FC<{t: number; world: World}> = ({t, world}) => {
  if (t > 1.4) return null;
  const r = riserRect(world.cam, 6);
  const size = Math.max(70, r.h * 0.55);
  const out = 1 - easeWeich(prog(t, A.hookEnd, A.hookEnd + 0.6));
  return (
    <>
      <div style={{position: 'absolute', left: r.cx - 400, width: 800, top: r.cy - size * 0.75, textAlign: 'center', direction: 'rtl', fontFamily: FONT.mushaf, fontSize: size, lineHeight: 1.4, color: C.goldHell, opacity: out, textShadow: `0 0 24px rgba(233,213,166,0.5)`}}>
        خَلِيل
      </div>
      <GoldDust p={prog(t, A.hookEnd, A.hookEnd + 0.9)} cx={540} cy={900} w={900} h={1000} drift={320} n={140} rise />
    </>
  );
};

// ---------- Vers mit Übersetzung (Mitlesen) ----------
const Verse: React.FC<{t: number; v: Vers; show: [number, number]; frameY: number; lines: number[][]}> = ({t, v, show, frameY, lines}) => {
  const [a, b] = show;
  if (t < a || t > b + 0.6) return null;
  // nur sanftes Erscheinen: Licht, Blur-in
  const inP = easeAuslauf(prog(t, a, a + 0.9));
  const out = 1 - easeWeich(prog(t, b, b + 0.6));
  const size = 84;
  const wordState = (k: number) => {
    const st = v.woerter[k].t;
    const nx = v.woerter[k + 1]?.t ?? st + 0.9;
    if (t < st) return 'kommend';
    if (t < nx) return 'aktiv';
    return 'gelesen';
  };
  const recStart = v.woerter[0].t;
  const before = t < recStart;
  const lineH = size * 1.9;
  const frameH = lines.length * lineH + 70;
  const keyUnder = easeWeich(prog(t, v.woerter[v.schluessel[0]].t, v.woerter[v.schluessel[0]].t + 0.7));
  return (
    <div style={{position: 'absolute', inset: 0, opacity: inP * out}}>
      <div style={{position: 'absolute', inset: 0, background: 'rgba(22,15,13,0.55)'}} />
      <Calm cx={470} cy={frameY + frameH / 2 + 120} w={1200} h={frameH + 760} opacity={1} />
      <Label text={v.label} appear={prog(t, a, a + T.textEinblenden)} />
      {/* feiner Doppelrahmen in accent */}
      <div style={{position: 'absolute', left: 60, width: 820, top: frameY, height: frameH, border: `2px solid ${C.accent}`, borderRadius: 6}} />
      <div style={{position: 'absolute', left: 70, width: 800, top: frameY + 10, height: frameH - 20, border: `1px solid ${C.accent}`, borderRadius: 3, opacity: 0.7}} />
      {lines.map((ws, li) => (
        <div
          key={li}
          style={{
            position: 'absolute',
            left: 70,
            width: 800,
            top: frameY + 35 + li * lineH,
            height: lineH,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            direction: 'rtl',
            gap: 26,
            fontFamily: FONT.mushaf,
            fontSize: size,
            lineHeight: 1.9,
            color: C.elfenbein,
          }}
        >
          {ws.map((k) => {
            const s = wordState(k);
            const isKey = v.schluessel.includes(k);
            const style: React.CSSProperties = before
              ? {opacity: 0.55, filter: 'blur(1.5px)'}
              : s === 'aktiv'
                ? {opacity: 1, filter: 'none'}
                : s === 'gelesen'
                  ? {opacity: 0.8, filter: 'blur(1.2px)'}
                  : {opacity: 0.28, filter: 'blur(2px)'};
            return (
              <span key={k} style={{position: 'relative', transition: 'none', ...style}}>
                {v.woerter[k].ar}
                {isKey && (
                  <span style={{position: 'absolute', right: 0, bottom: 18, height: 3, width: `${keyUnder * 100}%`, background: C.accent, borderRadius: 2}} />
                )}
              </span>
            );
          })}
          {v.nummer && li === lines.length - 1 && <span style={{opacity: t > v.woerter[v.woerter.length - 1].t + 0.5 ? 0.85 : 0.3}}>{v.nummer}</span>}
        </div>
      ))}
      {/* Übersetzung: Satz für Satz, kommende schwach vorgezeichnet; darunter klein der Name der Übersetzung */}
      <div style={{position: 'absolute', left: 70, width: 800, top: frameY + frameH + 36, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22}}>
      <div style={{textAlign: 'center', fontFamily: FONT.serif, fontWeight: 500, fontSize: 48, lineHeight: 1.25, color: C.elfenbein}}>
        {v.uebersetzung.map((s, k) => {
          const st = v.uebersetzungT[k];
          const p = easeAuslauf(prog(t, st, st + 0.9));
          const o = 0.25 + 0.75 * p;
          const i = s.indexOf(v.schluesselDe);
          return (
            <span key={k} style={{opacity: o}}>
              {i >= 0 ? (
                <>
                  {s.slice(0, i)}
                  <span style={{position: 'relative'}}>
                    {v.schluesselDe}
                    <span style={{position: 'absolute', left: 0, bottom: -4, height: 3, width: `${keyUnder * 100}%`, background: C.accent, borderRadius: 2}} />
                  </span>
                  {s.slice(i + v.schluesselDe.length)}{' '}
                </>
              ) : (
                <>{s} </>
              )}
            </span>
          );
        })}
      </div>
      <div style={{fontFamily: FONT.serif, fontSize: 32, color: C.inkMuted, fontWeight: 500}}>{v.quelle}</div>
      </div>
    </div>
  );
};

// ---------- Szene 12: Rückblick, sieben Stichwörter leuchten von unten nach oben ----------
const Recap: React.FC<{t: number; world: World}> = ({t, world}) => {
  if (t < A.rueckblick - 0.3 || t > A.dochAllah + 0.6) return null;
  const out = 1 - easeWeich(prog(t, A.dochAllah - 0.2, A.dochAllah + 0.5));
  return (
    <>
      {STEPS.map((s, i) => {
        const r = riserRect(world.cam, i);
        const p = easeAuslauf(prog(t, s.rueckblickT - T.wortVorlauf, s.rueckblickT + T.textEinblenden));
        const active = prog(t, s.rueckblickT, s.rueckblickT + 0.2) * (1 - prog(t, (STEPS[i + 1]?.rueckblickT ?? 75.6) - 0.05, (STEPS[i + 1]?.rueckblickT ?? 75.6) + 0.4));
        const size = Math.max(40, Math.min(64, r.h * 0.55));
        const cx = Math.min(r.cx, 470);
        return (
          <div
            key={s.id}
            style={{
              position: 'absolute',
              left: cx - 300,
              width: 600,
              top: r.cy - size * 0.62,
              textAlign: 'center',
              fontFamily: FONT.serif,
              fontWeight: 600,
              fontSize: size,
              lineHeight: 1.2,
              color: active > 0.5 ? C.goldHell : C.elfenbein,
              opacity: p * out,
              transform: `translateY(${(1 - p) * 18}px)`,
              filter: `blur(${(1 - p) * 10}px)`,
              textShadow: `0 2px 14px rgba(20,13,11,0.9)`,
            }}
          >
            {s.stichwort}
          </div>
        );
      })}
    </>
  );
};

// ---------- Szene 14: Frage an den Zuschauer (seiten-frage, keine Untertitel) ----------
const Frage: React.FC<{t: number}> = ({t}) => {
  if (t < A.frage - 0.3 || t > 91.6) return null;
  const lines = ['Welche deiner', 'Freundschaften werden', 'über dieses Leben', 'hinaus bestehen?'];
  const starts = [87.8, 88.26, 89.06, 89.9];
  const out = 1 - easeWeich(prog(t, 90.95, 91.6));
  return (
    <div style={{position: 'absolute', inset: 0, opacity: out}}>
      <Calm cx={470} cy={830} w={1150} h={900} opacity={easeWeich(prog(t, A.frage - 0.4, A.frage))} />
      <div style={{position: 'absolute', left: SAFE.seitenrand, width: W - SAFE.rechts - SAFE.seitenrand * 2 + 60, top: 620, textAlign: 'center'}}>
        {lines.map((l, k) => {
          const p = easeAuslauf(prog(t, starts[k] - 0.1, starts[k] + 0.9));
          return (
            <div
              key={k}
              style={{
                fontFamily: FONT.serif,
                fontSize: TYPE.seitenFrage.fontSize,
                fontWeight: TYPE.seitenFrage.fontWeight,
                lineHeight: TYPE.seitenFrage.lineHeight,
                color: k === 1 ? C.goldHell : C.elfenbein,
                opacity: p,
                transform: `translateY(${(1 - p) * 10}px)`,
              }}
            >
              {l}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const Scenes2D: React.FC<{t: number; world: World}> = ({t, world}) => {
  // Vers 1 (an-Nisāʾ 4:125, Teil) auf einer Zeile
  const v1lines = [[0, 1, 2, 3]];
  // Vers 2 (az-Zuḫruf 43:67) auf zwei Zeilen
  const v2lines = [[0, 1, 2, 3], [4, 5, 6]];
  void measure;
  return (
    <>
      <Hook t={t} world={world} />
      <LightMoments t={t} />
      <Freund t={t} />
      <Verse t={t} v={VERS1} show={[A.vers1.start - 0.5, A.rueckblick - 0.6]} frameY={560} lines={v1lines} />
      <Recap t={t} world={world} />
      <Verse t={t} v={VERS2} show={[A.dochAllah + 0.4, A.frage - 0.6]} frameY={500} lines={v2lines} />
      <Frage t={t} />
    </>
  );
};
