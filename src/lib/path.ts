import { PerspectiveCamera, Vector3 } from "three";
import { STATIONS } from "./stations";

// The road runs along +z. The camera backs up along it while looking the other way,
// so each stop enters at the bottom of the screen and drifts up into the distance.
// Distances are world units. Scroll is measured in screens.

const FULL = { length: 54, scroll: 1.7, card: 37 }, PERK = { length: 28, scroll: 1.02, card: 20 };
const FIRST = 1.35;
/** Where each stop sits: z is where its stretch of road starts, s is the scroll where it starts. */
export const SPOTS = (() => {
  let z = 0, s = FIRST;
  return STATIONS.map(({ perk }) => {
    const kind = perk ? PERK : FULL, at = { perk: !!perk, z, s, end: z + kind.length, word: z + 16, card: z + kind.card, paint: z + 50 };
    z += kind.length; s += kind.scroll;
    return at;
  });
})();
export const ROAD_END = SPOTS[SPOTS.length - 1].end;
/** how far a standing card leans back, so it faces the camera */
export const LEAN = 0.4;
/** 0 lying on the road, 1 standing. d is the distance from the camera. */
export const cardUp = (d: number) => ease(d, -1, 9.5) * (1 - ease(d, 17, 26));
export const wordUp = (d: number) => ease(d, 1, 12) * (1 - ease(d, 20, 30));

/** Gives a rising thing weight. It follows its target over time, so a fast scroll never
 *  snaps it upright, and it settles softly at the top. speed: lower is slower. */
export class Rise {
  x = 0; v = 0;
  constructor(private speed: number, private damping: number) {}
  /** Returns true while still moving. */
  step(target: number, dt: number, snap: boolean) {
    if (snap) { this.x = target; this.v = 0; return false; }
    for (let left = dt; left > 1e-5; left -= 1 / 120) {
      const h = Math.min(left, 1 / 120);
      this.v += (this.speed ** 2 * (target - this.x) - 2 * this.damping * this.speed * this.v) * h;
      this.x += this.v * h;
    }
    if (this.x < 0) { this.x = 0; this.v = Math.max(0, this.v); }
    if (Math.abs(target - this.x) < 5e-4 && Math.abs(this.v) < 5e-3) { this.x = target; this.v = 0; return false; }
    return true;
  }
}
export const cardTilt = (up: number) => -LEAN - (Math.PI / 2 - LEAN) * (1 - up);
export const HERO_WORD_Z = -8;

/** [screens scrolled, camera z]. Close z values are the reading pauses. */
const KEYS: [number, number][] = [[0, 0], [0.12, 0.35], [0.95, 17]];
for (const { perk, s, z } of SPOTS) {
  if (perk) KEYS.push([s + 0.2, z + 30], [s + 0.6, z + 32.2]);
  else KEYS.push([s, z + 29], [s + 0.2, z + 32], [s + 0.58, z + 47], [s + 0.94, z + 49.2], [s + 1.23, z + 61], [s + 1.36, z + 62.6]);
}
const LAST = SPOTS[SPOTS.length - 1].s + 1.0;
KEYS.push([LAST + 0.6, ROAD_END + 22]);

export const FINALE_FROM = LAST + 0.1;
export const FINALE_TO = LAST + 0.6;
/** total scroll length in screens */
export const LENGTH = LAST + 1.0;

export const cardStop = (i: number) => SPOTS[i].s + (SPOTS[i].perk ? 0.4 : 0.76);
export const stationAt = (s: number) => Math.max(0, SPOTS.findLastIndex((p) => s >= p.s - 0.22));

// Monotone cubic, so the camera never overshoots or backs up.
const slopes = (() => {
  const d = KEYS.slice(1).map((k, i) => (k[1] - KEYS[i][1]) / (k[0] - KEYS[i][0]));
  const m = KEYS.map((_, i) => (i === 0 ? 0 : i === KEYS.length - 1 ? d[i - 1] : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])));
  return m;
})();
export function cameraZ(s: number) {
  if (s <= 0) return 0;
  const last = KEYS.length - 1;
  if (s >= KEYS[last][0]) return KEYS[last][1];
  let i = 0;
  while (KEYS[i + 1][0] < s) i++;
  const [x0, y0] = KEYS[i], [x1, y1] = KEYS[i + 1], h = x1 - x0, t = (s - x0) / h;
  return y0 * (1 + 2 * t) * (1 - t) ** 2 + slopes[i] * h * t * (1 - t) ** 2 + y1 * t * t * (3 - 2 * t) + slopes[i + 1] * h * t * t * (t - 1);
}

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const ease = (v: number, a: number, b: number) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

export type Frame = { z: number; pull: number; narrow: boolean; w: number; h: number };

export function placeCamera(cam: PerspectiveCamera, s: number, w: number, h: number): Frame {
  const aspect = w / h, narrow = aspect < 0.85, pull = ease(s, 0.05, 0.95);
  const z = cameraZ(s);
  cam.aspect = aspect;
  cam.fov = mix(34, narrow ? 64 : aspect < 1.2 ? 58 : 52, pull);
  cam.position.set(0, mix(4, 13.5, pull), z);
  cam.lookAt(0, mix(2.6, 0.5, pull), z - mix(12, 19, pull));
  cam.updateProjectionMatrix();
  cam.updateMatrixWorld();
  return { z, pull, narrow, w, h };
}

const v = new Vector3();
/** World point to screen pixels, plus how many pixels one world unit covers there. */
export function project(cam: PerspectiveCamera, f: Frame, x: number, y: number, z: number) {
  v.set(x, y, z).applyMatrix4(cam.matrixWorldInverse);
  const depth = -v.z;
  v.applyMatrix4(cam.projectionMatrix);
  return { x: (v.x * 0.5 + 0.5) * f.w, y: (0.5 - v.y * 0.5) * f.h, depth, unit: (cam.projectionMatrix.elements[5] * f.h) / (2 * Math.max(depth, 0.01)) };
}
