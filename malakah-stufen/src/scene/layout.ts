import * as THREE from 'three';
import {easeWeich, H, W} from '../tokens';

// ---------- Treppen-Geometrie ----------
// 7 Stufen, jede höher und etwas schmaler. Oben nur noch Platz für zwei.
export const STEP_COUNT = 7;
export const DEPTH = 1.9;
export const rise = (i: number) => 0.92 + i * 0.07;
export const width = (i: number) => 7.2 - i * 0.78; // 7,2 → 2,5

export const stepBottom = (i: number) => {
  let y = 0;
  for (let k = 0; k < i; k++) y += rise(k);
  return y;
};
export const stepTop = (i: number) => stepBottom(i) + rise(i);
/** z der Mitte der Trittfläche von Stufe i */
export const stepZ = (i: number) => -i * DEPTH;
/** z der Setzstufe (Vorderkante) von Stufe i */
export const riserZ = (i: number) => stepZ(i) + DEPTH / 2;

// ---------- Kamera ----------
export type Cam = {pos: THREE.Vector3; target: THREE.Vector3; fov: number};

export const camForStep = (i: number): Cam => {
  const top = stepTop(i);
  // ar-Rafīq: etwas höher, damit der Pfad mit den Fußspuren auf der Trittfläche sichtbar ist
  if (i === 1)
    return {
      pos: new THREE.Vector3(0, top + 1.05, riserZ(i) + 6.2),
      target: new THREE.Vector3(0, top - 0.2, stepZ(i) - 0.4),
      fov: 34,
    };
  return {
    // leichte Untersicht: Kamera auf Hüfthöhe der Figuren, Blick leicht nach oben
    pos: new THREE.Vector3(0, top + 0.3, riserZ(i) + 6.4),
    target: new THREE.Vector3(0, top - 0.32, stepZ(i) - 0.4),
    fov: 34,
  };
};

export const camOverview = (): Cam => {
  const top = stepTop(STEP_COUNT - 1);
  return {
    pos: new THREE.Vector3(0, top * 0.62, 19.5),
    target: new THREE.Vector3(0, top * 0.25, stepZ(3)),
    fov: 40,
  };
};

export const camBelow = (): Cam => {
  // vor der untersten Stufe, etwas tiefer: die Kamera senkt sich dorthin
  const c = camForStep(0);
  return {
    pos: c.pos.clone().add(new THREE.Vector3(0, -0.25, 1.8)),
    target: c.target.clone().add(new THREE.Vector3(0, -0.1, 0)),
    fov: 36,
  };
};

export type CamKey = {t: number; cam: Cam};

const lerpCam = (a: Cam, b: Cam, k: number): Cam => ({
  pos: a.pos.clone().lerp(b.pos, k),
  target: a.target.clone().lerp(b.target, k),
  fov: a.fov + (b.fov - a.fov) * k,
});

/**
 * Kamerafahrt aus Haltepunkten. Jeder Key ist ein Ziel, das zur Zeit `t` erreicht ist;
 * die Fahrt dorthin dauert `dur` Sekunden (ease-weich). Der Weg ist ein weicher Bogen:
 * zuerst etwas nach oben, dann nach vorn (schräg nach oben).
 */
export const camAt = (keys: (CamKey & {dur: number})[], t: number): Cam => {
  let cur = keys[0].cam;
  for (let k = 1; k < keys.length; k++) {
    const key = keys[k];
    const start = key.t - key.dur;
    if (t <= start) break;
    const p = easeWeich(Math.min(1, (t - start) / key.dur));
    const next = lerpCam(cur, key.cam, p);
    // Bogen: in der Mitte der Fahrt leicht anheben
    next.pos.y += Math.sin(Math.PI * p) * 0.35;
    cur = t >= key.t ? key.cam : next;
    if (t < key.t) return next;
  }
  return cur;
};

// ---------- Projektion 3D → Bildschirm (für die 2D-Textebene) ----------
const projCam = new THREE.PerspectiveCamera(34, W / H, 0.1, 200);
export const project = (cam: Cam, p: THREE.Vector3) => {
  projCam.fov = cam.fov;
  projCam.aspect = W / H;
  projCam.position.copy(cam.pos);
  projCam.lookAt(cam.target);
  projCam.updateProjectionMatrix();
  projCam.updateMatrixWorld();
  const v = p.clone().project(projCam);
  return {x: (v.x * 0.5 + 0.5) * W, y: (-v.y * 0.5 + 0.5) * H};
};

/** Bildschirm-Rechteck der Setzstufe i (Mitte, Breite, Höhe in px). */
export const riserRect = (cam: Cam, i: number) => {
  const z = riserZ(i);
  const a = project(cam, new THREE.Vector3(-width(i) / 2, stepBottom(i), z));
  const b = project(cam, new THREE.Vector3(width(i) / 2, stepTop(i), z));
  return {
    cx: (a.x + b.x) / 2,
    cy: (a.y + b.y) / 2,
    w: Math.abs(b.x - a.x),
    h: Math.abs(b.y - a.y),
    top: Math.min(a.y, b.y),
    bottom: Math.max(a.y, b.y),
  };
};
