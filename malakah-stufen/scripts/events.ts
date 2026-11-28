// Exportiert alle Zeitpunkte für die Sound-Spur als JSON.
import {A, STEPS, VERS1, VERS2} from '../src/data/timeline';
import {arriveAt} from '../src/scene/world';
import * as E from '../src/data/endTiming';
import {T} from '../src/tokens';

const out = {
  steps: STEPS.map((s, i) => ({id: s.id, t: s.t, arrive: arriveAt(i), move: [arriveAt(i) - (i === 0 ? 1.0 : T.stufenFahrt), arriveAt(i)], stichwortT: s.stichwortT, licht: s.licht, extra: s.extra?.t ?? null, rueckblickT: s.rueckblickT})),
  A,
  vers1: VERS1.woerter.map((w) => w.t),
  vers2: VERS2.woerter.map((w) => w.t),
  end: E,
};
console.log(JSON.stringify(out, null, 1));
