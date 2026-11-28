import React, {useLayoutEffect, useMemo} from 'react';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {STEPS} from '../data/timeline';
import {clamp01, easeAuslauf, easeWeich, prog} from '../tokens';
import {Cam, DEPTH, STEP_COUNT, rise, riserZ, stepBottom, stepTop, stepZ, width} from './layout';
import {World} from './world';

// ---------- Hilfen ----------
const col = (a: string, b: string, k: number) => new THREE.Color(a).lerp(new THREE.Color(b), clamp01(k));

let glowTex: THREE.Texture | null = null;
const glowTexture = () => {
  if (glowTex) return glowTex;
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, 'rgba(255,226,180,1)');
  grd.addColorStop(0.25, 'rgba(255,200,140,0.55)');
  grd.addColorStop(1, 'rgba(255,190,120,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 128, 128);
  glowTex = new THREE.CanvasTexture(c);
  return glowTex;
};

let latticeTex: THREE.Texture | null = null;
/**
 * Mashrabiyya-Fenster als Licht-Maske: Spitzbogen, darin ein feines Holzgitter
 * (Khātam-Muster: kleine achtzackige Öffnungen, dazwischen Rauten). Weiche Kanten,
 * geringer Kontrast – Licht fällt wie durch gedrechseltes Holz.
 */
const latticeTexture = () => {
  if (latticeTex) return latticeTex;
  const S = 1024;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d')!;
  g.fillStyle = '#000';
  g.fillRect(0, 0, S, S);
  // Spitzbogen-Fenster
  const L = S * 0.2, R = S * 0.8, bottom = S * 0.94, spring = S * 0.42, apex = S * 0.06;
  const arch = new Path2D();
  arch.moveTo(L, bottom);
  arch.lineTo(L, spring);
  arch.quadraticCurveTo(L, apex + (spring - apex) * 0.25, S / 2, apex);
  arch.quadraticCurveTo(R, apex + (spring - apex) * 0.25, R, spring);
  arch.lineTo(R, bottom);
  arch.closePath();
  g.save();
  g.clip(arch);
  // Holz lässt etwas Licht durch (gedämpft), die Öffnungen deutlich mehr
  g.fillStyle = 'rgb(48,48,48)';
  g.fillRect(0, 0, S, S);
  g.fillStyle = 'rgb(235,235,235)';
  const cell = S / 18;
  const star = (cx: number, cy: number, r: number) => {
    g.beginPath();
    for (let k = 0; k < 16; k++) {
      const rr = k % 2 === 0 ? r : r * 0.62;
      const a = (k / 16) * Math.PI * 2;
      g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr);
    }
    g.closePath();
    g.fill();
  };
  const diamond = (cx: number, cy: number, r: number) => {
    g.beginPath();
    g.moveTo(cx, cy - r);
    g.lineTo(cx + r, cy);
    g.lineTo(cx, cy + r);
    g.lineTo(cx - r, cy);
    g.closePath();
    g.fill();
  };
  for (let y = 0; y <= 18; y++)
    for (let x = 0; x <= 18; x++) {
      star(x * cell + cell / 2, y * cell + cell / 2, cell * 0.3);
      diamond(x * cell, y * cell, cell * 0.12);
    }
  g.restore();
  // Rahmen des Fensters (dunkles Holz)
  g.strokeStyle = '#000';
  g.lineWidth = S * 0.025;
  g.stroke(arch);
  // weiche Kanten wie Licht, das durch Holz fällt
  const soft = document.createElement('canvas');
  soft.width = soft.height = S;
  const sg = soft.getContext('2d')!;
  sg.filter = 'blur(5px)';
  sg.drawImage(c, 0, 0);
  const t = new THREE.CanvasTexture(soft);
  latticeTex = t;
  return t;
};

// ---------- Kamera ----------
const CameraRig: React.FC<{cam: Cam; zoom: number}> = ({cam, zoom}) => {
  const {camera} = useThree();
  useLayoutEffect(() => {
    const c = camera as THREE.PerspectiveCamera;
    c.position.copy(cam.pos);
    c.fov = cam.fov / zoom;
    c.near = 0.1;
    c.far = 120;
    c.lookAt(cam.target);
    c.updateProjectionMatrix();
  }, [camera, cam, zoom]);
  return null;
};

// ---------- Figur (gesichtslos) ----------
const Figure: React.FC<{pos: THREE.Vector3; lean?: number; fade?: number; glow?: number}> = ({pos, lean = 0, fade = 1, glow = 0}) => {
  if (fade <= 0.001) return null;
  const body = new THREE.Color('#F3EDE0');
  return (
    <group position={pos} rotation={[0, 0, lean]} scale={0.78}>
      {/* Körper: glatte, stilisierte Form */}
      <mesh position={[0, 0.4, 0]} castShadow>
        <capsuleGeometry args={[0.16, 0.48, 6, 18]} />
        <meshStandardMaterial color={body} roughness={0.92} emissive={'#F3EDE0'} emissiveIntensity={0.08 + glow * 1.6} transparent opacity={fade} />
      </mesh>
      {/* Kopf: glatt, ohne Gesichtszüge */}
      <mesh position={[0, 0.9, 0]} castShadow>
        <sphereGeometry args={[0.125, 24, 18]} />
        <meshStandardMaterial color={body} roughness={0.92} emissive={'#F3EDE0'} emissiveIntensity={0.08 + glow * 1.6} transparent opacity={fade} />
      </mesh>
      {/* feine Kante in altgold */}
      <mesh position={[0, 0.4, 0]} scale={1.07}>
        <capsuleGeometry args={[0.16, 0.48, 6, 18]} />
        <meshBasicMaterial color={'#B69A67'} side={THREE.BackSide} transparent opacity={fade * 0.9} />
      </mesh>
      <mesh position={[0, 0.9, 0]} scale={1.09}>
        <sphereGeometry args={[0.125, 24, 18]} />
        <meshBasicMaterial color={'#B69A67'} side={THREE.BackSide} transparent opacity={fade * 0.9} />
      </mesh>
    </group>
  );
};

// ---------- Laterne ----------
const Lantern: React.FC<{pos: [number, number, number]; on: number; strength: number; t: number; scale?: number}> = ({pos, on, strength, t, scale = 1}) => {
  // leichtes, deterministisches Flackern
  const flicker = 1 + 0.05 * Math.sin(t * 11.3 + pos[0] * 3) + 0.03 * Math.sin(t * 23.7 + pos[2]);
  const k = on * flicker;
  const light = 0.25 + 0.75 * strength;
  return (
    <group position={pos} scale={scale}>
      <mesh position={[0, 0.22, 0]} castShadow>
        <cylinderGeometry args={[0.025, 0.035, 0.44, 8]} />
        <meshStandardMaterial color={'#2a201b'} roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.56, 0]}>
        <boxGeometry args={[0.2, 0.26, 0.2]} />
        <meshStandardMaterial color={'#3a2c22'} roughness={0.6} emissive={col('#1a120d', '#ffb867', k)} emissiveIntensity={0.3 + 2.2 * k * light} />
      </mesh>
      <mesh position={[0, 0.72, 0]}>
        <coneGeometry args={[0.15, 0.1, 4]} />
        <meshStandardMaterial color={'#2a201b'} roughness={0.8} />
      </mesh>
      <sprite position={[0, 0.56, 0.02]} scale={[0.95 * light, 0.95 * light, 1]}>
        <spriteMaterial map={glowTexture()} transparent opacity={0.55 * k} depthWrite={false} blending={THREE.AdditiveBlending} />
      </sprite>
      <pointLight position={[0, 0.7, -0.2]} color={'#ffbf80'} intensity={k * (1.2 + 3.5 * strength)} distance={3.2} decay={1.8} />
    </group>
  );
};

// ---------- Eine Stufe ----------
const Step: React.FC<{i: number; lit: number; t: number; crumble: number; focus: number}> = ({i, lit, t, crumble, focus}) => {
  const w = width(i), h = rise(i), y0 = stepBottom(i), z = stepZ(i);
  const step = STEPS[i];
  // nicht erreichte Stufen liegen im Dunst: dunkler, kühler Stein
  const stone = col('#3a322e', '#b7a897', 0.3 + 0.7 * lit * (0.7 + 0.3 * step.licht));
  const fall = easeWeich(crumble);
  return (
    <group position={[0, -fall * 6, 0]} rotation={[fall * 0.25 * (i % 2 ? 1 : -1), 0, fall * 0.12]}>
      {/* Block der Stufe (bis zum Boden) */}
      <mesh position={[0, (y0 + h - 4) / 2 + (stepTop(i) - (y0 + h)) / 2, z]} receiveShadow castShadow>
        <boxGeometry args={[w, y0 + h + 4, DEPTH]} />
        <meshStandardMaterial color={stone} roughness={1} flatShading transparent opacity={1 - crumble} />
      </mesh>
      {/* Kantenplatte (Trittkante) */}
      <mesh position={[0, stepTop(i) - 0.04, z + 0.04]} receiveShadow>
        <boxGeometry args={[w + 0.08, 0.08, DEPTH + 0.08]} />
        <meshStandardMaterial color={stone.clone().multiplyScalar(1.08)} roughness={1} flatShading transparent opacity={1 - crumble} />
      </mesh>
      {/* Laterne der Stufe */}
      <Lantern pos={[-Math.min(1.05, w / 2 - 0.25), stepTop(i), z - 0.1]} on={lit * (1 - crumble) * focus} strength={step.licht} t={t} />
    </group>
  );
};

// ---------- Steinrahmen (az-Zamīl) ----------
const Frame: React.FC<{p: number; gap: number; y: number; z: number}> = ({p, gap, y, z}) => {
  if (p <= 0) return null;
  const w = gap + 0.7, h = 1.15, th = 0.09, e = easeAuslauf(p);
  const mat = <meshStandardMaterial color={'#a39788'} roughness={1} flatShading transparent opacity={e} />;
  return (
    <group position={[0, y - (1 - e) * 0.4, z]}>
      <mesh position={[-w / 2, h / 2, 0]} castShadow>{<boxGeometry args={[th, h, th]} />}{mat}</mesh>
      <mesh position={[w / 2, h / 2, 0]} castShadow>{<boxGeometry args={[th, h, th]} />}{mat}</mesh>
      <mesh position={[0, h, 0]} castShadow>{<boxGeometry args={[w + th, th, th]} />}{mat}</mesh>
      <mesh position={[0, 0.03, 0]}>{<boxGeometry args={[w + th, 0.05, th]} />}{mat}</mesh>
    </group>
  );
};

// ---------- Fußspuren (ar-Rafīq) ----------
const Footprints: React.FC<{p: number; y: number; z: number; x0: number}> = ({p, y, z, x0}) => {
  const n = 9;
  return (
    <group position={[0, y + 0.012, z]}>
      {Array.from({length: n}).map((_, k) => {
        const appear = clamp01(p * n - k);
        if (appear <= 0) return null;
        const side = k % 2 ? 0.09 : -0.09;
        return (
          <mesh key={k} position={[x0 - k * 0.32, 0, 0.35 + side + k * 0.02]} rotation={[-Math.PI / 2, 0, Math.PI / 2]} scale={[1, 1.7, 1]}>
            <circleGeometry args={[0.055, 14]} />
            <meshBasicMaterial color={'#F3EDE0'} transparent opacity={0.55 * appear} depthWrite={false} />
          </mesh>
        );
      })}
    </group>
  );
};

// ---------- Lichtkegel von oben (al-Ḫalīl) ----------
const LightCone: React.FC<{p: number; x: number; y: number; z: number}> = ({p, x, y, z}) => {
  const tex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 4;
    c.height = 256;
    const g = c.getContext('2d')!;
    const grd = g.createLinearGradient(0, 0, 0, 256);
    grd.addColorStop(0, 'rgba(255,236,200,0.0)');
    grd.addColorStop(0.35, 'rgba(255,230,190,0.35)');
    grd.addColorStop(1, 'rgba(255,214,160,0.75)');
    g.fillStyle = grd;
    g.fillRect(0, 0, 4, 256);
    return new THREE.CanvasTexture(c);
  }, []);
  if (p <= 0) return null;
  return (
    <group position={[x, y, z]}>
      <mesh position={[0, 3.2, 0]}>
        <cylinderGeometry args={[0.25, 1.0, 6.4, 40, 1, true]} />
        <meshBasicMaterial map={tex} transparent opacity={0.3 * p} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
      <spotLight position={[0, 7, 0.4]} angle={0.32} penumbra={0.8} intensity={16 * p} distance={12} decay={1.4} color={'#ffe2b8'}
        target-position={[0, 0, 0]} />
    </group>
  );
};

// ---------- Lichtteilchen (Figuren lösen sich in Licht auf) ----------
const Motes: React.FC<{p: number; center: THREE.Vector3; seed: number}> = ({p, center, seed}) => {
  if (p <= 0 || p >= 1) return null;
  const n = 26;
  return (
    <group>
      {Array.from({length: n}).map((_, k) => {
        const r1 = Math.sin(seed * 17 + k * 12.9898) * 43758.5453;
        const r = r1 - Math.floor(r1);
        const r2 = Math.sin(seed * 31 + k * 78.233) * 12543.123;
        const q = r2 - Math.floor(r2);
        const pos = center.clone().add(new THREE.Vector3((r - 0.5) * 0.5, q * 0.95 + p * (0.8 + q), (q - 0.5) * 0.3));
        const o = Math.sin(Math.PI * p) * (0.5 + 0.5 * q);
        return (
          <sprite key={k} position={pos} scale={[0.14, 0.14, 1]}>
            <spriteMaterial map={glowTexture()} transparent opacity={o} depthWrite={false} blending={THREE.AdditiveBlending} />
          </sprite>
        );
      })}
    </group>
  );
};

// ---------- Mashrabiyya-Licht als Tageslauf (aṣ-Ṣāḥib) ----------
const Mashrabiyya: React.FC<{p: number; on: number; i: number}> = ({p, on, i}) => {
  const tex = latticeTexture();
  const tgt = useMemo(() => new THREE.Object3D(), []);
  if (on <= 0) return null;
  // Sonnenbogen: Morgen (links, flach) → Mittag (hoch) → Abend (rechts, flach)
  const a = Math.PI * (0.08 + 0.84 * p);
  const z = stepZ(i);
  const top = stepTop(i);
  const pos: [number, number, number] = [-Math.cos(a) * 7, top + 1.2 + Math.sin(a) * 5, z + 3];
  tgt.position.set(0, top + 0.75, z - 0.95); // Rückwand hinter den Figuren
  const warm = col('#ffcf96', '#fff0d6', Math.sin(a));
  return (
    <>
      <primitive object={tgt} />
      <spotLight position={pos} target={tgt} angle={0.3} penumbra={0.2} intensity={on * (14 + 10 * Math.sin(a))} distance={22} decay={1.2}
        color={warm} map={tex} castShadow shadow-mapSize={[1024, 1024]} />
    </>
  );
};

// ---------- Gesamte Welt ----------
export const StairsScene: React.FC<{world: World}> = ({world}) => {
  const {t, cam, zoom} = world;
  return (
    <>
      <CameraRig cam={cam} zoom={zoom} />
      <fog attach="fog" args={[world.fogColor, world.fogNear, world.fogFar]} />
      <ambientLight intensity={0.75 + 0.15 * world.warmth} color={'#8f7c70'} />
      <hemisphereLight args={['#bfa58e', '#1a1412', 0.9 + 0.2 * world.warmth]} />
      {/* letztes Abendlicht von oben hinten */}
      <directionalLight position={[-4, 14, -10]} intensity={1.0 + 0.45 * world.warmth} color={'#f2c9a0'} />
      <directionalLight position={[3, 6, 12]} intensity={0.45 + 0.1 * world.warmth} color={'#d8b496'} />
      {/* Boden */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.001, 6]} receiveShadow>
        <planeGeometry args={[60, 30]} />
        <meshStandardMaterial color={'#1c1513'} roughness={1} />
      </mesh>
      {Array.from({length: STEP_COUNT}).map((_, i) => (
        <Step key={i} i={i} lit={world.lit[i]} t={t} crumble={world.crumble[i]} focus={world.focus[i]} />
      ))}
      {/* Rahmen */}
      <Frame p={world.frame} gap={STEPS[0].abstand!} y={stepTop(0)} z={stepZ(0) - 0.15} />
      {/* Fußspuren */}
      <Footprints p={world.footprints} y={stepTop(1)} z={stepZ(1) - 0.15} x0={0.55} />
      {/* Laterne zwischen den Figuren (al-Anīs) */}
      {world.innerLantern > 0 && (
        <Lantern pos={[0, stepTop(2), stepZ(2) - 0.55]} on={world.innerLantern} strength={0.9} t={t} scale={0.8} />
      )}
      <Mashrabiyya p={world.dayP} on={world.dayOn} i={3} />
      {/* Figuren */}
      {world.figures.map((f, k) => (
        <Figure key={k} pos={f.pos} lean={f.lean} fade={f.fade} glow={f.glow} />
      ))}
      {world.figures.length > 0 && <Motes p={world.dissolve} center={world.figures[0].pos.clone().lerp(world.figures[1].pos, 0.5)} seed={3} />}
      <LightCone p={world.cone} x={0} y={stepTop(6)} z={stepZ(6) - 0.2} />
    </>
  );
};

export {riserZ};
