import {
  AmbientLight, BufferGeometry, Color, DirectionalLight, DoubleSide, ExtrudeGeometry, Float32BufferAttribute, Fog, Group,
  InstancedMesh, LineBasicMaterial, LineSegments, Matrix4, Mesh, MeshBasicMaterial, PCFShadowMap, PerspectiveCamera, PlaneGeometry,
  Points, PointsMaterial, Scene, ShadowMaterial, ShapePath, WebGLRenderer, type Shape,
} from "three";
import glyphs from "./glyphs.json";
import { cardTilt, clamp, ease, mix, ROAD_END, SPOTS, type Frame, type Rise } from "./path";
import { propGeometry } from "./props";
import { CREAM, RED, STATIONS, VOID } from "./stations";

type Glyph = { adv: number; cmds: (string | number)[][] };
const FONT = glyphs.glyphs as unknown as Record<string, Glyph>;

function wordShapes(word: string) {
  const shapes: Shape[] = [];
  let x = 0;
  for (const ch of word) {
    const p = new ShapePath();
    for (const c of FONT[ch].cmds) {
      const n = c.slice(1) as number[];
      if (c[0] === "M") p.moveTo(n[0] + x, n[1]);
      else if (c[0] === "L") p.lineTo(n[0] + x, n[1]);
      else if (c[0] === "Q") p.quadraticCurveTo(n[0] + x, n[1], n[2] + x, n[3]);
      else if (c[0] === "C") p.bezierCurveTo(n[0] + x, n[1], n[2] + x, n[3], n[4] + x, n[5]);
    }
    shapes.push(...p.toShapes());
    x += FONT[ch].adv + 0.012;
  }
  return { shapes, width: x };
}

const ROAD = 22;

export function createWorld(canvas: HTMLCanvasElement) {
  const gl = new WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = PCFShadowMap;

  const scene = new Scene();
  const red = new Color(RED), dark = new Color(VOID), bg = new Color(RED);
  scene.background = bg;
  const fog = new Fog(bg, 55, 125);
  scene.fog = fog;

  // Unlit materials keep the road exactly the palette colour. Shadows sit on a separate clear layer.
  const flat = (color: string) => new MeshBasicMaterial({ color });
  const floor = (w: number, z0: number, z1: number, mat: MeshBasicMaterial, y = 0) => {
    const m = new Mesh(new PlaneGeometry(w, z1 - z0).rotateX(-Math.PI / 2), mat);
    m.position.set(0, y, (z0 + z1) / 2);
    scene.add(m);
    return m;
  };
  const end = ROAD_END;
  floor(ROAD, -140, 0, flat(RED));
  STATIONS.forEach((s, i) => floor(ROAD, SPOTS[i].z, SPOTS[i].end + (i === STATIONS.length - 1 ? 80 : 0), flat(s.color)));
  // In the hero the road is as wide as the screen, then it narrows.
  const wide = floor(1, -140, 14, flat(RED), 0.02);

  const sun = new DirectionalLight(0xffffff, 1);
  sun.castShadow = true;
  const mapSize = Math.min(window.innerWidth, 1200) < 700 ? 1024 : 2048;
  sun.shadow.mapSize.set(mapSize, mapSize);
  Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 30, bottom: -30, near: 1, far: 90 });
  sun.shadow.bias = -0.0008;
  scene.add(sun, sun.target, new AmbientLight(0xffffff, 1));
  const catcher = new Mesh(new PlaneGeometry(ROAD, 70).rotateX(-Math.PI / 2), new ShadowMaterial({ opacity: 0.26, depthWrite: false }));
  catcher.position.y = 0.05;
  catcher.receiveShadow = true;
  scene.add(catcher);

  // Centre dashes only where the road is empty, so they never run behind words, cards or lists.
  const dashes: number[] = [];
  const ticks: number[] = [];
  for (let z = -4; z < end; z += 2.2) {
    const spot = SPOTS.find((p) => z >= p.z && z < p.end), local = z - (spot?.z ?? 0);
    if (!spot || local < 9 || (!spot.perk && local > 21 && local < 25)) dashes.push(z);
  }
  for (let z = -60; z < end + 40; z += 1.5) ticks.push(z);
  const inst = (w: number, d: number, at: [number, number][], color: string, opacity: number) => {
    const mat = new MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false });
    const m = new InstancedMesh(new PlaneGeometry(w, d).rotateX(-Math.PI / 2), mat, at.length);
    const q = new Matrix4();
    at.forEach(([x, z], i) => m.setMatrixAt(i, q.makeTranslation(x, 0.04, z)));
    m.frustumCulled = false;
    scene.add(m);
    return mat;
  };
  const lastZ = SPOTS[SPOTS.length - 1].z;
  const dashMat = inst(0.16, 1, dashes.filter((z) => z < lastZ).map((z) => [0, z]), CREAM, 0.9);
  inst(0.16, 1, dashes.filter((z) => z >= lastZ).map((z) => [0, z]), "#D9C99A", 1);
  const tickMat = inst(0.5, 0.07, ticks.flatMap((z) => [[-ROAD / 2 - 0.7, z], [ROAD / 2 + 0.7, z]] as [number, number][]), CREAM, 0.45);

  const dots: number[] = [];
  for (let x = 15; x <= 66; x += 3) for (let z = -90; z < end + 40; z += 3) dots.push(x, -0.1, z, -x, -0.1, z);
  const dotMat = new PointsMaterial({ color: CREAM, size: 0.13, transparent: true, opacity: 0.4 });
  scene.add(new Points(new BufferGeometry().setAttribute("position", new Float32BufferAttribute(dots, 3)), dotMat));

  // The cards are HTML, so an invisible twin casts their shadow on the road.
  const twin = new Mesh(new PlaneGeometry(7.4, 9.5).translate(0, 4.75, 0), new MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: DoubleSide }));
  twin.castShadow = true;
  scene.add(twin);

  type Stop = { word?: Group; prop: LineSegments; width: number };
  const stops: Stop[] = [];
  const build = (i: number) => {
    const s = STATIONS[i];
    const prop = new LineSegments(propGeometry(s.key), new LineBasicMaterial({ color: CREAM, transparent: true, opacity: 0.8 }));
    scene.add(prop);
    stops[i] = { prop, width: 1 };
    if (!s.word) return;
    const { shapes, width } = wordShapes(s.word);
    const geo = new ExtrudeGeometry(shapes, { depth: 0.3, bevelEnabled: false, curveSegments: 7 });
    geo.translate(-width / 2, 0.02, -0.15);
    const mesh = new Mesh(geo, [new MeshBasicMaterial({ color: s.face }), new MeshBasicMaterial({ color: s.side })]);
    mesh.castShadow = true;
    const size = Math.min(6.2, 12.5 / width);
    mesh.scale.setScalar(size);
    const word = new Group();
    word.rotation.order = "YXZ";
    word.position.set(0, 0.06, SPOTS[i].word);
    word.add(mesh);
    scene.add(word);
    stops[i] = { word, prop, width: width * size };
  };
  // Two stops now, the rest one per idle slice, so the first frame is not held up.
  build(0);
  let next = 1, timer = 0, dead = false;
  const step = () => { if (dead || next >= STATIONS.length) return; build(next++); timer = window.setTimeout(step, 30); };
  timer = window.setTimeout(step, 60);

  return {
    resize(w: number, h: number) {
      gl.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      gl.setSize(w, h, false);
    },
    render(cam: PerspectiveCamera, f: Frame, rise: { word: Rise[]; prop: Rise[]; card: Rise[] }) {
      const out = ease(f.pull, 0.1, 0.62);
      bg.copy(red).lerp(dark, out);
      fog.color.copy(bg);
      wide.scale.x = mix(170, ROAD, ease(f.pull, 0.02, 0.6));
      wide.visible = f.pull < 0.999;
      dashMat.opacity = 0.9 * ease(f.pull, 0.45, 0.8);
      tickMat.opacity = 0.45 * ease(f.pull, 0.6, 1);
      dotMat.opacity = 0.4 * ease(f.pull, 0.5, 1);

      sun.position.set(13, 26, f.z + 2);
      sun.target.position.set(0, 0, f.z - 18);
      catcher.position.z = f.z - 26;

      const near = Math.max(0, SPOTS.findLastIndex((p) => f.z >= p.card - 3)), nd = f.z - SPOTS[near].card;
      twin.visible = nd > -3 && nd < 30;
      twin.position.set(0, 0.08, SPOTS[near].card);
      twin.rotation.x = cardTilt(rise.card[near].x);

      for (let i = 0; i < stops.length; i++) {
        const s = stops[i];
        if (!s) continue;
        if (s.word) {
          const d = f.z - SPOTS[i].word, up = rise.word[i].x;
          s.word.visible = d > 0 && d < 95;
          s.word.rotation.set((-Math.PI / 2) * (1 - up), -0.36 * up, 0);
          // On a phone the word shrinks to the visible road.
          const room = f.narrow ? clamp((f.w / f.h) * 21.5, 5, 12.5) : 12.5;
          s.word.scale.setScalar(Math.min(1, room / s.width));
        }

        const dc = f.z - SPOTS[i].card;
        s.prop.visible = dc > 1 && dc < 27;
        const grow = rise.prop[i].x;
        s.prop.position.set(f.narrow ? -2.5 : -Math.min(11.4, (f.w / f.h) * 9.27 - 2.6), f.narrow ? 9.6 : 4.6, SPOTS[i].card - 6);
        s.prop.scale.setScalar((f.narrow ? 0.72 : 1.15) * Math.max(0.001, grow));
        s.prop.rotation.set(0.12, 0.95 - dc * 0.045, 0);
        (s.prop.material as LineBasicMaterial).opacity = 0.85 * (1 - ease(dc, 16, 25));
      }
      gl.render(scene, cam);
    },
    dispose() {
      dead = true;
      window.clearTimeout(timer);
      scene.traverse((o) => {
        const m = o as Mesh;
        m.geometry?.dispose();
        for (const mat of [m.material ?? []].flat()) mat.dispose();
      });
      gl.dispose();
    },
  };
}
export type World = ReturnType<typeof createWorld>;
