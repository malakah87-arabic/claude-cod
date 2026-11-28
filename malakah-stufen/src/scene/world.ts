import * as THREE from 'three';
import {A, STEPS} from '../data/timeline';
import {clamp01, easeWeich, prog, T} from '../tokens';
import {Cam, CamKey, STEP_COUNT, camAt, camBelow, camForStep, camOverview, stepTop, stepZ} from './layout';

export type FigureState = {pos: THREE.Vector3; lean: number; fade: number; glow: number};

export type World = {
  t: number;
  cam: Cam;
  zoom: number;
  lit: number[];
  /** Laternen unterhalb der aktiven Stufe ruhiger (bleiben an) */
  focus: number[];
  crumble: number[];
  frame: number;
  footprints: number;
  innerLantern: number;
  dayP: number;
  dayOn: number;
  figures: FigureState[];
  dissolve: number;
  cone: number;
  warmth: number;
  fogColor: string;
  fogNear: number;
  fogFar: number;
};

const MOVE = T.stufenFahrt;
/** Fahrt zur Stufe i endet kurz nach dem gesprochenen Wort. */
export const arriveAt = (i: number) => STEPS[i].t + 0.15;

// Haltepunkte der Kamera
const KEYS: (CamKey & {dur: number})[] = [
  {t: 0, cam: camOverview(), dur: 0.01},
  // Szene 3: die ganze Treppe im Dunst, dann senkt sich die Kamera zur untersten Stufe
  {t: A.ganzUnten + 0.4, cam: camBelow(), dur: 2.2},
  ...STEPS.map((_, i) => ({t: arriveAt(i), cam: camForStep(i), dur: i === 0 ? 0.8 : MOVE})),
  // Szene 11: Vers – Kamera bleibt oben, hebt sich leicht ins Licht
  {t: A.vers1.start + 0.4, cam: {...camForStep(6), pos: camForStep(6).pos.clone().add(new THREE.Vector3(0, 0.6, 1.2))}, dur: 2.2},
  // Szene 12: Pullback auf die ganze Treppe
  {t: A.rueckblick - 0.05, cam: camOverview(), dur: 1.9},
];

/**
 * Langsame Kamerafahrt 1,00 → 1,06 während jedes Halts; während einer Fahrt läuft sie weich
 * auf 1,00 zurück (kein Sprung beim Stufenwechsel).
 */
const MOVES = KEYS.slice(1).map((k) => [k.t - k.dur, k.t] as [number, number]);
const zoomAt = (t: number) => {
  for (const [a, b] of MOVES) if (t >= a && t < b) return 1 + 0.06 * (1 - easeWeich(prog(t, a, b)));
  let start = 0;
  let end = Infinity;
  for (const [a, b] of MOVES) {
    if (b <= t) start = Math.max(start, b);
    if (a > t) end = Math.min(end, a);
  }
  if (!isFinite(end)) end = start + 10;
  return 1 + 0.06 * easeWeich(prog(t, start, end));
};

export const worldAt = (t: number): World => {
  const cam = camAt(KEYS, t);

  // Hook: fertige Treppe (alle Laternen an), danach Auflösung; ab „Abstufungen“ baut sie sich neu auf
  const hook = t < A.hookEnd ? 1 : 0;
  const lit = STEPS.map((s) => {
    if (hook) return 1;
    // Rückblick: alle bleiben an
    return easeWeich(prog(t, s.t, s.t + 0.6));
  });

  // Szene 13: Bröckeln während der Rezitation, nur warmes Licht bleibt
  const crumble = STEPS.map((s, i) => {
    if (s.bleibt) return 0;
    const start = A.vers2.start + 0.6 + i * 0.55;
    return easeWeich(prog(t, start, start + 1.6));
  });

  // Figuren: gehen Stufe für Stufe hoch, Abstand schrumpft
  let figures: FigureState[] = [];
  let dissolve = 0;
  const firstShow = STEPS[0].t - 0.4;
  if (t >= firstShow && t < STEPS[6].t + 0.5) {
    let i = 0;
    for (let k = 0; k < 6; k++) if (t >= arriveAt(k) - MOVE) i = k;
    const fromI = Math.max(0, i - 1);
    const p = i === 0 ? 1 : easeWeich(prog(t, arriveAt(i) - MOVE, arriveAt(i)));
    const gap = STEPS[fromI].abstand! + (STEPS[i].abstand! - STEPS[fromI].abstand!) * p;
    // erst hochsteigen, dann nach vorn gehen: so schneiden die Figuren nie die Setzstufe
    const pr = i === 0 ? 1 : prog(t, arriveAt(i) - MOVE, arriveAt(i));
    const pY = easeWeich(clamp01(pr / 0.5));
    const pZ = easeWeich(clamp01((pr - 0.3) / 0.7));
    const bob = Math.pow(Math.sin(Math.PI * pZ * 2), 2) * 0.04; // zwei ruhige Schritte
    const y = stepTop(fromI) + (stepTop(i) - stepTop(fromI)) * pY + Math.sin(Math.PI * pY) * 0.12 * (i > 0 ? 1 : 0) + bob;
    const z = stepZ(fromI) + (stepZ(i) - stepZ(fromI)) * pZ - 0.15;
    const mv = (k: number) => easeWeich(prog(t, arriveAt(k) - MOVE, arriveAt(k)));
    // ar-Rafīq: die Figuren gehen ein Stück; beim nächsten Stufenwechsel weich zurück in die Mitte
    const walk = -0.22 * easeWeich(prog(t, 23.9, 26.6)) * (1 - mv(2));
    // al-Anīs: etwas zurück, Platz für die Laterne zwischen ihnen; beim nächsten Wechsel weich zurück
    const back = -0.35 * mv(2) * (1 - mv(3));
    let lean = 0;
    // an-Naǧīy: eine Figur neigt sich zur anderen
    if (i === 5) lean = -0.2 * easeWeich(prog(t, 52.99, 53.9));
    // ab al-Ḫalīl: Figuren lösen sich in Licht auf
    dissolve = prog(t, STEPS[6].t - 1.1, STEPS[6].t + 0.4);
    const fade = 1 - easeWeich(dissolve);
    const fadeIn = easeWeich(prog(t, firstShow, firstShow + 0.7));
    figures = [
      {pos: new THREE.Vector3(-gap / 2 + walk, y, z + back), lean: 0, fade: fade * fadeIn, glow: dissolve},
      {pos: new THREE.Vector3(gap / 2 + walk, y, z + back), lean, fade: fade * fadeIn, glow: dissolve},
    ];
  }

  const s = (i: number) => STEPS[i];
  // Rückblick: Kamera fährt zurück, Szene wird wärmer
  const warmth = clamp01(0.15 + 0.85 * (lit.reduce((a, b, i) => a + b * s(i).licht, 0) / 4.2));

  // aktive Stufe (Kamera hält dort); im Überblick alle voll
  let cur = -1;
  for (let k = 0; k < STEPS.length; k++) if (t >= arriveAt(k) - 0.3) cur = k;
  const overview = t >= A.rueckblick - 1.9 || t < STEPS[0].t - 0.5;
  const focus = STEPS.map((_, i) => (overview || cur < 0 ? 1 : i < cur ? 0.25 : 1));

  return {
    t,
    cam,
    focus,
    zoom: zoomAt(t),
    lit,
    crumble,
    frame: prog(t, s(0).stichwortT - 0.1, s(0).stichwortT + 0.8) * (1 - prog(t, arriveAt(1) - MOVE - 0.5, arriveAt(1) - MOVE)),
    footprints: prog(t, 23.9, 26.6),
    innerLantern: easeWeich(prog(t, s(2).stichwortT - 0.05, s(2).stichwortT + 0.6)) * (1 - prog(t, arriveAt(3) - MOVE, arriveAt(3))),
    dayP: prog(t, 38.8, 41.4),
    dayOn: prog(t, 38.6, 39.0) * (1 - prog(t, 41.3, 41.7)),
    figures,
    dissolve,
    cone: easeWeich(prog(t, STEPS[6].t - 0.2, STEPS[6].t + 1.2)) * (1 - prog(t, A.rueckblick - 0.4, A.rueckblick + 0.8) * 0.7),
    warmth,
    fogColor: '#33251f',
    fogNear: 6,
    fogFar: t < STEPS[0].t ? 26 : 22,
  };
};

export {STEP_COUNT};
