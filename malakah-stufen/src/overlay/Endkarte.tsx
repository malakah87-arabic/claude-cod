import React from 'react';
import {Img, staticFile} from 'remotion';
import {A} from '../data/timeline';
import {C, FONT, SAFE, TYPE, W, clamp01, easeAuslauf, easeWeich, prog} from '../tokens';
import {GoldDust} from './Scenes2D';

// ---------- Zeitplan Endkarte ----------
export const ENDKARTE_START = 91.0; // Tinten-Wischer 90,95–91,85
const LOGO_IN: [number, number] = [91.5, 93.0];
// Gesprochener CTA: separate Aufnahme fehlt noch → Platzhalter-Slot (3,0 s)
export const CTA_VOICE: [number, number] = [93.0, 96.0];
const CTA_LINES = [93.0, 94.2, 95.0];
const RUHE_END = CTA_VOICE[1] + 4.0; // endkarte-ruhe
// Nonverbaler CTA (Folgen → Liken → Teilen)
export const NV_START = RUHE_END;
const NV = {
  match: [NV_START, NV_START + 0.6],
  toFollow: [NV_START + 0.6, NV_START + 1.4],
  clickFollow: NV_START + 1.4,
  toLike: [NV_START + 2.2, NV_START + 3.0],
  clickLike: NV_START + 3.0,
  toShare: [NV_START + 3.6, NV_START + 4.3],
  clickShare: NV_START + 4.3,
  planeOut: [NV_START + 4.35, NV_START + 5.35],
  end: NV_START + 5.8,
};
export const LOOP_START = NV.end;
export const ENDE = LOOP_START + 2.5;

// ---------- Tinten-Wischer in das Grün ----------
const Wipe: React.FC<{t: number; children: React.ReactNode}> = ({t, children}) => {
  const p = easeWeich(prog(t, 90.95, 91.85));
  if (p <= 0) return null;
  const r = 40 + p * 1500;
  // organische Kante: mehrere versetzte Kreise
  const mask = `radial-gradient(circle ${r}px at 470px 820px, #000 ${r * 0.86}px, transparent ${r}px)`;
  return <div style={{position: 'absolute', inset: 0, WebkitMaskImage: p < 1 ? mask : undefined, maskImage: p < 1 ? mask : undefined}}>{children}</div>;
};

// ---------- Logo mit Lichtkante ----------
const Logo: React.FC<{t: number; out: number}> = ({t, out}) => {
  const reveal = easeWeich(prog(t, LOGO_IN[0], LOGO_IN[1]));
  const edge = prog(t, LOGO_IN[1] - 0.4, LOGO_IN[1] + 0.6);
  const h = 560;
  const w = (583 / 922) * h;
  const left = (W - SAFE.rechts) / 2 - w / 2 + 20;
  const src = staticFile('logos/malakah-logo-gold.png');
  return (
    <div style={{position: 'absolute', left, top: 300, width: w, height: h, opacity: out}}>
      <Img src={src} style={{width: w, height: h, clipPath: `inset(${(1 - reveal) * 100}% 0 0 0)`}} />
      {edge > 0 && edge < 1 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            WebkitMaskImage: `url(${src})`,
            maskImage: `url(${src})`,
            WebkitMaskSize: '100% 100%',
            maskSize: '100% 100%',
            background: `linear-gradient(115deg, transparent ${edge * 140 - 30}%, rgba(255,246,222,0.9) ${edge * 140 - 18}%, transparent ${edge * 140 - 6}%)`,
            mixBlendMode: 'screen',
          }}
        />
      )}
    </div>
  );
};

// ---------- Instagram-Profil (nonverbaler CTA) ----------
const BLUE = '#0095F6';
const Profile: React.FC<{t: number; scale: number; opacity: number}> = ({t, scale, opacity}) => {
  const followed = t >= NV.clickFollow;
  const liked = t >= NV.clickLike;
  const press = (c: number) => 1 - 0.08 * Math.sin(Math.PI * prog(t, c - 0.05, c + 0.15));
  const followers = followed ? '777' : '776';
  const card = 880;
  return (
    <div
      style={{
        position: 'absolute',
        left: (W - SAFE.rechts - card) / 2,
        top: 330,
        width: card,
        background: '#ffffff',
        borderRadius: 34,
        padding: '42px 40px 34px',
        boxShadow: '0 30px 80px rgba(0,0,0,0.35)',
        transform: `scale(${scale})`,
        transformOrigin: '50% 40%',
        opacity,
        fontFamily: '"Helvetica Neue", Arial, sans-serif',
        color: '#111',
      }}
    >
      <div style={{fontSize: 40, fontWeight: 700, textAlign: 'center', marginBottom: 30}}>malakah.institut</div>
      <div style={{display: 'flex', alignItems: 'center', gap: 36}}>
        <div style={{width: 176, height: 176, borderRadius: '50%', overflow: 'hidden', background: '#0b0b0b', flexShrink: 0}}>
          <Img src={staticFile('logos/malakah-kreislogo-gold.png')} style={{width: 176, height: 176}} />
        </div>
        <div style={{flex: 1}}>
          <div style={{fontSize: 33, fontWeight: 700, marginBottom: 18}}>
            Malakah Institut - <span style={{fontFamily: 'serif'}}>معهد الملكة</span>
          </div>
          <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 30}}>
            {[
              ['44', 'Beiträge'],
              [followers, 'Follower'],
              ['37', 'Gefolgt'],
            ].map(([n, l]) => (
              <div key={l}>
                <div style={{fontWeight: 700, fontSize: 36}}>{n}</div>
                <div>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div style={{fontSize: 28, lineHeight: 1.35, marginTop: 22, color: '#222'}}>
        <div style={{color: '#777'}}>Bildung</div>
        <div>Arabisch wirklich beherrschen lernen</div>
        <div>Aus dem Komfort deines Zuhauses</div>
      </div>
      {/* Folgen / Nachricht / Teilen */}
      <div style={{display: 'flex', gap: 14, marginTop: 26}}>
        <div
          id="folgen"
          style={{
            flex: 1,
            height: 72,
            borderRadius: 14,
            background: followed ? '#EFEFEF' : BLUE,
            color: followed ? '#111' : '#fff',
            fontSize: 31,
            fontWeight: 700,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transform: `scale(${press(NV.clickFollow)})`,
          }}
        >
          {followed ? 'Gefolgt' : 'Folgen'}
        </div>
        <div style={{flex: 1, height: 72, borderRadius: 14, background: '#EFEFEF', fontSize: 31, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>Nachricht</div>
      </div>
      {/* Beitrag dieses Videos mit Aktionen */}
      <div style={{marginTop: 26, borderRadius: 18, overflow: 'hidden', border: '1px solid #e6e6e6'}}>
        <div style={{height: 300, background: `linear-gradient(to bottom, #5a3d2e, ${C.daemmerung} 55%, #211a18)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center'}}>
          <div style={{fontFamily: FONT.mushaf, fontSize: 110, color: C.goldHell, lineHeight: 1.3, direction: 'rtl'}}>خَلِيل</div>
          <div style={{fontFamily: FONT.serif, fontSize: 40, fontWeight: 600, color: C.elfenbein}}>Sieben Stufen der Freundschaft</div>
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: 34, padding: '20px 26px'}}>
          <svg id="herz" width={52} height={52} viewBox="0 0 24 24" style={{transform: `scale(${press(NV.clickLike) * (liked ? 1 + 0.25 * Math.sin(Math.PI * prog(t, NV.clickLike, NV.clickLike + 0.35)) : 1)})`}}>
            <path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.5 1.1 4.3 2.4h2c.8-1.3 2.2-2.4 4.3-2.4 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z" fill={liked ? C.altgold : 'none'} stroke={liked ? C.altgold : '#111'} strokeWidth={1.8} strokeLinejoin="round" />
          </svg>
          <svg width={50} height={50} viewBox="0 0 24 24"><path d="M20.5 11.5a8.5 8.5 0 1 1-3.4-6.8L21 3.5l-1 4.2a8.4 8.4 0 0 1 .5 3.8z" fill="none" stroke="#111" strokeWidth={1.8} strokeLinejoin="round" /></svg>
          <svg id="teilen" width={50} height={50} viewBox="0 0 24 24" style={{transform: `scale(${press(NV.clickShare)})`, opacity: t > NV.clickShare + 0.05 ? 0.25 : 1}}>
            <path d="M22 3 9.2 10.6M22 3l-6.8 18-3-8.4L3 9.4z" fill="none" stroke="#111" strokeWidth={1.8} strokeLinejoin="round" />
          </svg>
          <div style={{flex: 1}} />
          <svg width={48} height={48} viewBox="0 0 24 24"><path d="M5 3h14v18l-7-5-7 5z" fill="none" stroke="#111" strokeWidth={1.8} strokeLinejoin="round" /></svg>
        </div>
      </div>
    </div>
  );
};

// Bildschirmpositionen der Ziele (Profilkarte bei scale 1)
const CARD_LEFT = (W - SAFE.rechts - 880) / 2;
const POS = {
  follow: [CARD_LEFT + 40 + 200, 330 + 42 + 48 + 30 + 176 + 22 + 3 * 38 + 26 + 36] as [number, number],
  like: [CARD_LEFT + 40 + 26 + 26, 1268] as [number, number],
  share: [CARD_LEFT + 40 + 26 + 52 + 34 + 50 + 34 + 25, 1268] as [number, number],
};

const Cursor: React.FC<{x: number; y: number; press: number; opacity: number}> = ({x, y, press, opacity}) => (
  <svg width={64} height={64} viewBox="0 0 24 24" style={{position: 'absolute', left: x - 6, top: y - 4, transform: `scale(${press})`, transformOrigin: '6px 4px', opacity, overflow: 'visible'}}>
    <path d="M3 2 L3 19 L7.6 14.8 L10.6 21.4 L13.4 20.2 L10.5 13.8 L16.6 13.6 Z" fill={C.elfenbein} stroke={C.altgold} strokeWidth={1.3} strokeLinejoin="round" />
  </svg>
);

const arc = (a: [number, number], b: [number, number], p: number): [number, number] => {
  const e = easeWeich(p);
  return [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e - Math.sin(Math.PI * e) * 80];
};

const SparkRing: React.FC<{t: number; at: number; x: number; y: number}> = ({t, at, x, y}) => {
  const p = prog(t, at, at + 0.7);
  if (p <= 0 || p >= 1) return null;
  const r = 30 + 70 * easeAuslauf(p);
  return <div style={{position: 'absolute', left: x - r, top: y - r, width: r * 2, height: r * 2, borderRadius: '50%', border: `3px solid ${C.altgold}`, opacity: 1 - p}} />;
};

const NonverbalCTA: React.FC<{t: number}> = ({t}) => {
  if (t < NV.match[0] || t > ENDE) return null;
  const m = easeWeich(prog(t, NV.match[0], NV.match[1]));
  const loopOut = 1 - easeWeich(prog(t, LOOP_START, LOOP_START + 1.0));
  // Cursor-Weg
  const start: [number, number] = [760, 1500];
  let cur: [number, number] = start;
  if (t < NV.toFollow[1]) cur = arc(start, POS.follow, prog(t, NV.toFollow[0], NV.toFollow[1]));
  else if (t < NV.toLike[0]) cur = POS.follow;
  else if (t < NV.toLike[1]) cur = arc(POS.follow, POS.like, prog(t, NV.toLike[0], NV.toLike[1]));
  else if (t < NV.toShare[0]) cur = POS.like;
  else cur = arc(POS.like, POS.share, prog(t, NV.toShare[0], NV.toShare[1]));
  const press = (c: number) => 1 - 0.08 * Math.sin(Math.PI * prog(t, c - 0.05, c + 0.15));
  const pr = press(NV.clickFollow) * press(NV.clickLike) * press(NV.clickShare);
  const cursorIn = prog(t, NV.toFollow[0] - 0.2, NV.toFollow[0] + 0.2);
  // Papierflieger fliegt mit feiner altgold-Spur aus dem Bild
  const pp = prog(t, NV.planeOut[0], NV.planeOut[1]);
  const plane: [number, number] = [POS.share[0] + easeAuslauf(pp) * 520, POS.share[1] - easeAuslauf(pp) * 760];
  return (
    <div style={{position: 'absolute', inset: 0, opacity: loopOut}}>
      <Profile t={t} scale={0.55 + 0.45 * m} opacity={m} />
      <SparkRing t={t} at={NV.clickFollow} x={POS.follow[0] + 150} y={POS.follow[1]} />
      <SparkRing t={t} at={NV.clickLike} x={POS.like[0]} y={POS.like[1]} />
      {pp > 0 && pp < 1 && (
        <>
          <svg width={W} height={1920} style={{position: 'absolute', inset: 0}}>
            <path d={`M ${POS.share[0]} ${POS.share[1]} Q ${POS.share[0] + 120} ${POS.share[1] - 260} ${plane[0]} ${plane[1]}`} stroke={C.altgold} strokeWidth={2} fill="none" opacity={0.8 * (1 - pp)} />
          </svg>
          <svg width={58} height={58} viewBox="0 0 24 24" style={{position: 'absolute', left: plane[0] - 29, top: plane[1] - 29, transform: 'rotate(-20deg)'}}>
            <path d="M22 3 9.2 10.6M22 3l-6.8 18-3-8.4L3 9.4z" fill={C.elfenbein} stroke={C.altgold} strokeWidth={1.4} strokeLinejoin="round" />
          </svg>
        </>
      )}
      <Cursor x={cur[0]} y={cur[1]} press={pr} opacity={cursorIn * (1 - prog(t, NV.end - 0.4, NV.end))} />
      <GoldDust p={prog(t, LOOP_START, LOOP_START + 2.0)} cx={470} cy={900} w={880} h={1100} drift={520} n={150} rise />
    </div>
  );
};

// ---------- Endkarte ----------
export const EndSequence: React.FC<{t: number}> = ({t}) => {
  if (t < 90.95) return null;
  // Logo wird kleiner und landet im Profilbild (Match-Cut)
  const toAvatar = easeWeich(prog(t, NV.match[0], NV.match[1]));
  const cardOut = 1 - toAvatar;
  const lines = [
    {text: 'Speichere das Video', style: TYPE.cta, color: C.elfenbein, top: 960},
    {text: 'und folge @Malakah.Institut für mehr', style: TYPE.zeile, color: C.inkMuted, top: 1090},
    {text: 'Folge 1 von 8 · folge, um nichts zu verpassen', style: {...TYPE.zeile, fontSize: 38}, color: C.altgold, top: 1160},
  ];
  return (
    <>
      <Wipe t={t}>
        <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse 75% 65% at 50% 45%, ${C.gruen} 55%, #0d2a22 100%)`, opacity: 1 - easeWeich(prog(t, LOOP_START + 0.6, ENDE - 0.3))}} />
        <div style={{position: 'absolute', inset: 0, opacity: cardOut}}>
          <Logo t={t} out={1} />
          {lines.map((l, k) => {
            const p = easeAuslauf(prog(t, CTA_LINES[k], CTA_LINES[k] + 0.9));
            return (
              <div
                key={k}
                style={{
                  position: 'absolute',
                  left: SAFE.seitenrand,
                  width: W - SAFE.rechts - SAFE.seitenrand * 2 + 60,
                  top: l.top,
                  textAlign: 'center',
                  fontFamily: FONT.serif,
                  fontSize: l.style.fontSize,
                  fontWeight: l.style.fontWeight,
                  lineHeight: l.style.lineHeight,
                  color: l.color,
                  opacity: p,
                  transform: `translateY(${(1 - p) * 10}px)`,
                  fontVariantNumeric: 'lining-nums',
                }}
              >
                {l.text}
              </div>
            );
          })}
        </div>
      </Wipe>
      <NonverbalCTA t={t} />
    </>
  );
};

export {A, clamp01};
