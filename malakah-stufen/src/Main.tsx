import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {StairsScene} from './scene/Stairs';
import {worldAt} from './scene/world';
import {Steps2D} from './overlay/Steps2D';
import {Subtitles} from './overlay/Text';
import {loadFonts} from './fonts';
import {FPS, H, W, clamp01} from './tokens';
import {A} from './data/timeline';
import {Scenes2D} from './overlay/Scenes2D';
import {ENDKARTE_START, ENDE, LOOP_START} from './overlay/Endkarte';
import {EndSequence} from './overlay/Endkarte';

loadFonts();

export const TOTAL_SECONDS = ENDE;

export const Main: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  // Loop-Ende: der Goldstaub formt die Treppe aus dem Hook-Bild, das letzte Bild entspricht dem ersten
  const loop = t > LOOP_START;
  const tw = loop ? 0 : t;
  const world = worldAt(tw);
  // Welt ausblenden, sobald die Endkarte steht
  const worldVisible = t < ENDKARTE_START + 1.5 || loop;
  // Wärme oben: der Hintergrund wird mit der Nähe wärmer
  const warm = world.warmth;
  return (
    <AbsoluteFill style={{background: '#1f1816'}}>
      {worldVisible && (
        <>
          <AbsoluteFill
            style={{
              background: `linear-gradient(to bottom, ${mixHex('#3B2B27', '#5a3d2e', warm)} 0%, #3B2B27 45%, #211a18 100%)`,
            }}
          />
          <AbsoluteFill style={{opacity: sceneWorldOpacity(tw)}}>
            <ThreeCanvas width={W} height={H} shadows gl={{alpha: true, antialias: true, preserveDrawingBuffer: true}} camera={{fov: 34, position: [0, 2, 10]}}>
              <StairsScene world={world} />
            </ThreeCanvas>
          </AbsoluteFill>
          {/* weicher Rand, damit der Blick in der Mitte bleibt */}
          <AbsoluteFill style={{background: 'radial-gradient(ellipse 80% 70% at 50% 45%, transparent 55%, rgba(18,12,10,0.55) 100%)'}} />
          {/* unten weich abdunkeln: ruhige Fläche für die Untertitel (Kontrast ≥ 4,5:1) */}
          <AbsoluteFill style={{background: 'linear-gradient(to bottom, transparent 0%, transparent 62%, rgba(24,17,15,0.82) 70%, rgba(20,14,12,0.92) 100%)'}} />
          <Steps2D t={tw} cam={world.cam} />
          <Scenes2D t={tw} world={world} />
        </>
      )}
      <EndSequence t={t} />
      <Subtitles t={t} />
      <Audio src={staticFile('audio/mix.wav')} />
    </AbsoluteFill>
  );
};

/** Sichtbarkeit der 3D-Welt (Hook-Auflösung, Szene 1–2 nur Licht, Aufbau ab „Abstufungen“). */
const sceneWorldOpacity = (t: number) => {
  if (t < A.hookEnd) return 1;
  // Hook löst sich in Goldstaub auf
  if (t < A.abstufungen) return 1 - clamp01((t - A.hookEnd) / 0.7);
  // aus dem Staub bauen sich die Stufen auf
  return clamp01((t - A.abstufungen) / 1.2);
};

const mixHex = (a: string, b: string, k: number) => {
  const pa = [1, 3, 5].map((o) => parseInt(a.slice(o, o + 2), 16));
  const pb = [1, 3, 5].map((o) => parseInt(b.slice(o, o + 2), 16));
  return `rgb(${pa.map((v, j) => Math.round(v + (pb[j] - v) * clamp01(k))).join(',')})`;
};
