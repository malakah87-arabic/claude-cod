import {camForStep, riserRect, project, stepTop, stepZ, camOverview} from '../src/scene/layout';
import * as THREE from 'three';
for (let i = 0; i < 7; i++) {
  const c = camForStep(i);
  const r = riserRect(c, i);
  const head = project(c, new THREE.Vector3(0, stepTop(i) + 1.36, stepZ(i) - 0.15));
  const feet = project(c, new THREE.Vector3(0, stepTop(i), stepZ(i) - 0.15));
  console.log(i, Object.fromEntries(Object.entries(r).map(([k, v]) => [k, Math.round(v as number)])), 'head', Math.round(head.y), 'feet', Math.round(feet.y));
}
const o = camOverview();
for (let i = 0; i < 7; i++) console.log('ov', i, Math.round(riserRect(o, i).cy), Math.round(riserRect(o, i).w));
