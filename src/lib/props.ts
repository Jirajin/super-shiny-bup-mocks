import { BufferGeometry, Float32BufferAttribute, Matrix4, Vector3 } from "three";
import type { Motif } from "./stations";

// Blueprint-style props drawn as line work. Each one is about 4 units tall and centred.

class Ink {
  p: number[] = [];
  m = new Matrix4();
  private a = new Vector3();
  at(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    this.m.makeRotationX(rx).premultiply(new Matrix4().makeRotationY(ry)).premultiply(new Matrix4().makeRotationZ(rz)).setPosition(x, y, z);
    return this;
  }
  seg(a: number[], b: number[]) {
    for (const q of [a, b]) { this.a.set(q[0], q[1], q[2] ?? 0).applyMatrix4(this.m); this.p.push(this.a.x, this.a.y, this.a.z); }
  }
  poly(pts: number[][], close = false) {
    for (let i = 0; i < pts.length - 1; i++) this.seg(pts[i], pts[i + 1]);
    if (close) this.seg(pts[pts.length - 1], pts[0]);
  }
  /** surface of revolution around y: rings plus meridians */
  lathe(profile: [number, number][], seg = 20, lines = 10) {
    const pt = (r: number, y: number, k: number) => [Math.cos((k / seg) * Math.PI * 2) * r, y, Math.sin((k / seg) * Math.PI * 2) * r];
    for (const [r, y] of profile) for (let k = 0; k < seg; k++) this.seg(pt(r, y, k), pt(r, y, k + 1));
    for (let l = 0; l < lines; l++) this.poly(profile.map(([r, y]) => pt(r, y, (l / lines) * seg)));
    return this;
  }
  /** outline extruded along z */
  slab(pts: number[][], depth: number, ribs = true) {
    const f = pts.map(([x, y]) => [x, y, depth / 2]), b = pts.map(([x, y]) => [x, y, -depth / 2]);
    this.poly(f, true); this.poly(b, true);
    if (ribs) f.forEach((q, i) => this.seg(q, b[i]));
    return this;
  }
  rect(w: number, h: number, d: number, r = 0.18) { return this.slab(round(w, h, r), d); }
  arc(r: number, a0: number, a1: number, n = 18) {
    this.poly(Array.from({ length: n + 1 }, (_, i) => { const a = a0 + ((a1 - a0) * i) / n; return [Math.cos(a) * r, Math.sin(a) * r]; }));
    return this;
  }
}

function round(w: number, h: number, r: number, n = 4) {
  const out: number[][] = [];
  for (const [cx, cy, a] of [[w / 2 - r, h / 2 - r, 0], [-w / 2 + r, h / 2 - r, 1], [-w / 2 + r, -h / 2 + r, 2], [w / 2 - r, -h / 2 + r, 3]])
    for (let i = 0; i <= n; i++) { const t = (a + i / n) * (Math.PI / 2); out.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r]); }
  return out;
}

const phone = (k: Ink) => {
  k.at().rect(2.3, 4.2, 0.3, 0.35); k.at(0, 0, 0.16).rect(1.95, 3.7, 0.02, 0.22); k.at(0, 1.35, 0.2).rect(1.5, 0.18, 0.04, 0.08);
  for (let r = 0; r < 4; r++) k.at(0, 0.5 - r * 0.6, 0.2).rect(1.5, 0.4, 0.08, 0.18);
};
const draw: Record<Motif, (k: Ink) => void> = {
  analysis(k) { // magnifier
    k.at(-0.4, 0.55, 0, Math.PI / 2).lathe([[1.35, -0.16], [1.5, -0.1], [1.5, 0.1], [1.35, 0.16], [1.28, 0]], 36, 24);
    k.at(-0.4, 0.55, 0).arc(0.95, 1.9, 2.8); k.at(1.35, -1.2, 0, 0, 0, 0.785).lathe([[0.14, 1], [0.16, 0.65], [0.28, 0.6], [0.3, -0.9], [0.18, -1.02]], 14, 10);
  },
  maths(k) { // calculator
    k.at().rect(2.9, 4, 0.5, 0.25); k.at(0, 1.2, 0.27).rect(2.3, 0.8, 0.06, 0.1);
    k.at(0.75, 1.2, 0.31).poly([[-0.14, 0.22], [0.14, 0.22], [0.14, 0], [-0.14, 0], [-0.14, -0.22], [0.14, -0.22]]);
    for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) if (!(r === 3 && c === 3)) k.at(-0.87 + c * 0.58, 0.35 - r * 0.62, 0.32).rect(0.4, 0.42, 0.14, 0.08);
  },
  english(k) { // open book
    const page = (dir: number, lift: number) => Array.from({ length: 9 }, (_, i) => [dir * i * 0.235, lift + Math.sin((i / 8) * Math.PI * 0.85) * 0.42]);
    for (const dir of [-1, 1]) {
      for (const lift of [0, 0.1, 0.2]) for (const z of [-1.5, 1.5]) { k.at(0, 0, 0, 1.05); k.poly(page(dir, lift).map(([x, y]) => [x, y, z])); }
      const top = page(dir, 0.2); k.seg([...top[8], -1.5], [...top[8], 1.5]); k.seg([...page(dir, 0)[8], -1.5], [...page(dir, 0)[8], 1.5]);
      for (let l = 0; l < 6; l++) k.poly(top.slice(1, l === 5 ? 5 : 8).map(([x, y]) => [x, y + 0.01, -1.1 + l * 0.42]));
    }
    k.at(0, 0, 0, 1.05); k.seg([0, 0.2, -1.5], [0, 0.2, 1.5]); k.seg([0, 0, 1.5], [0, 0.2, 1.5]); k.seg([0, 0, -1.5], [0, 0.2, -1.5]);
  },
  mocks(k) { // pencil
    k.at(0, 0, 0, 0, 0, -0.75).lathe([[0, -2.5], [0.13, -2.18], [0.42, -1.5], [0.42, 1.5]], 6, 6);
    k.lathe([[0.42, 1.5], [0.45, 1.55], [0.45, 1.68], [0.42, 1.73], [0.45, 1.78], [0.45, 1.92]], 18, 9); k.lathe([[0.42, 1.92], [0.42, 2.3], [0.3, 2.45]], 18, 9);
  },
  "english-perks"(k) { phone(k); },
  "maths-perks"(k) { phone(k); },
  report(k) { // bars under a climbing line
    [[-1.5, 1.3], [-0.5, 2], [0.5, 1.7], [1.5, 3]].forEach(([x, h]) => k.at(x, h / 2 - 2, 0).rect(0.7, h, 0.6, 0.06));
    k.at().poly([[-2.1, -2.05, 0], [2.1, -2.05, 0]]); k.poly([[-1.5, 0, 0], [-0.5, 0.7, 0], [0.5, 0.4, 0], [1.5, 1.9, 0]]); k.poly([[0.95, 1.75, 0], [1.5, 1.9, 0], [1.4, 1.32, 0]]);
  },
  fixit(k) { // tick
    k.at().slab([[-2, 0.1], [-1.35, 0.75], [-0.55, -0.1], [1.5, 1.95], [2.1, 1.3], [-0.55, -1.4]], 0.7);
  },
  sections(k) { phone(k); },
  plan(k) { // calendar page
    k.at().rect(3.6, 3.6, 0.4, 0.25); k.at(0, 0, 0.21).poly([[-1.8, 0.95], [1.8, 0.95]]);
    for (const x of [-0.9, 0.9]) k.at(x, 1.85, 0).rect(0.22, 0.8, 0.22, 0.08);
    for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) k.at(-1.2 + c * 0.8, 0.3 - r * 0.95, 0.24).rect(0.5, 0.56, 0.1, 0.08);
  },
  exam(k) { // star
    const s = (r: number, q: number) => Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + (i * Math.PI) / 5, R = i % 2 ? q : r; return [Math.cos(a) * R, Math.sin(a) * R]; });
    k.at().slab(s(2.1, 0.92), 0.6); k.at(0, 0, 0.3).poly(s(1.6, 0.7), true);
    s(2.1, 0.92).forEach(([x, y]) => { k.at().seg([x, y, 0.3], [0, 0, 0.62]); k.seg([x, y, -0.3], [0, 0, -0.62]); });
  },
};

export function propGeometry(kind: Motif) {
  const k = new Ink();
  draw[kind](k);
  return new BufferGeometry().setAttribute("position", new Float32BufferAttribute(k.p, 3));
}
