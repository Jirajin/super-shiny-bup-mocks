"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Matrix4, PerspectiveCamera, Vector3 } from "three";
import glyphs from "@/lib/glyphs.json";
import { CARD_Z, cardStop, cardTilt, cardUp, Rise, wordUp, clamp, ease, FINALE_FROM, FINALE_TO, HERO_WORD_Z, LEAN, LENGTH, PAINT_Z, mix, placeCamera, project, stationAt, STEP, WORD_Z } from "@/lib/path";
import { pop, setSound, thud } from "@/lib/sound";
import { PROGRAMS } from "@/lib/program";
import { GOLD, CREAM, RED, STATIONS } from "@/lib/stations";
import { createWorld, type World } from "@/lib/world";
import { Art } from "./Art";
import { Arrow, Mascot, Speaker } from "./bits";

const MARK = glyphs.mark;
const CARD_H = 9.5;
const JUMP = "road:jump";
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const enrol = (pick: string) => `${BASE}/enrol/?pick=${pick}`;
/** Jump to a stop on the road. -1 is the top. */
export const jump = (to: number) => window.dispatchEvent(new CustomEvent(JUMP, { detail: to }));

export function Stage() {
  const track = useRef<HTMLDivElement>(null), stage = useRef<HTMLDivElement>(null), safe = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null), space = useRef<HTMLDivElement>(null), rig = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLDivElement>(null), heroTop = useRef<HTMLDivElement>(null), cta = useRef<HTMLDivElement>(null), mark = useRef<SVGSVGElement>(null);
  const finale = useRef<HTMLDivElement>(null), veil = useRef<HTMLDivElement>(null), index = useRef<HTMLElement>(null), plain = useRef<HTMLParagraphElement>(null);
  const [active, setActive] = useState(0);
  const [sound, setSoundState] = useState(false);
  const [lost, setLost] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const cam = new PerspectiveCamera(52, 1, 0.1, 400);
    const $ = <T extends Element>(sel: string) => Array.from(rig.current!.querySelectorAll<T & HTMLElement>(sel));
    const cards = $(".card"), paints = $(".paint"), mascots = Array.from(stage.current!.querySelectorAll<HTMLElement>(".buddy"));
    const cream = mark.current!.querySelector<SVGGElement>(".mark-cream")!, over = mark.current!.querySelector<SVGGElement>(".mark-shade")!;
    const hills = mark.current!.querySelectorAll<SVGEllipseElement>("ellipse");

    let world: World | null = null, raf = 0, w = 0, h = 0, vis = 1, cur = 0, last = performance.now(), force = 40, heroTopEnd = 0, ctaTop = 1e4;
    let first = true, wasActive = 0, wasCard = -1, veilTimer = 0;

    const start = () => {
      try { world = createWorld(canvas.current!); setLost(false); } catch { world = null; setLost(true); }
      measure();
    };
    const measure = () => {
      w = stage.current!.clientWidth; h = stage.current!.clientHeight; vis = safe.current!.clientHeight;
      const top = heroTop.current!; heroTopEnd = top.offsetTop + top.offsetHeight; ctaTop = cta.current!.offsetTop;
      world?.resize(w, h);
      force = 40;
    };
    const target = () => clamp(-track.current!.getBoundingClientRect().top / vis, 0, LENGTH);

    const m = new Matrix4(), t = new Matrix4(), unit = new Vector3();
    const css = (e: number[]) => e.map((n) => (Math.abs(n) < 1e-10 ? 0 : +n.toFixed(6))).join(",");
    /** Same maths as three's CSS3DRenderer, kept here so React still owns the elements. */
    const put = (el: HTMLElement, scale: number) => {
      const e = m.scale(unit.setScalar(scale)).elements;
      el.style.transform = `translate(-50%,-50%) matrix3d(${css([e[0], e[1], e[2], e[3], -e[4], -e[5], -e[6], -e[7], e[8], e[9], e[10], e[11], e[12], e[13], e[14], e[15]])})`;
    };

    const make = (speed: number, damping: number) => STATIONS.map(() => new Rise(speed, damping));
    const rise = { word: make(4.4, 0.84), card: make(4.4, 0.84), prop: make(3.6, 0.9), buddy: make(5, 0.72) };
    let moving = false;

    const draw = (s: number, dt = 0, snap = true) => {
      const still = reduce.matches, f = placeCamera(cam, s, w, h);
      moving = false;
      STATIONS.forEach((_, i) => {
        const dw = f.z - (i * STEP + WORD_Z), d = f.z - (i * STEP + CARD_Z), cut = snap || still;
        const set = (r: Rise, target: number, on: number) => { if (r.step(still ? on : target, dt, cut)) moving = true; };
        set(rise.word[i], wordUp(dw), 1);
        set(rise.card[i], cardUp(d), 1);
        set(rise.prop[i], ease(d, 2, 10), 1);
        set(rise.buddy[i], ease(d, 5.5, 9.5) * (1 - ease(d, 14.5, 20)), +(d > 6 && d < 19));
      });
      world?.render(cam, f, rise);
      const at = stationAt(s);
      if (!world) stage.current!.style.backgroundColor = f.pull < 0.6 ? RED : STATIONS[at].color;

      // camera for the HTML layer
      const fov = (cam.projectionMatrix.elements[5] * h) / 2, c = cam.matrixWorldInverse.elements;
      space.current!.style.perspective = `${fov}px`;
      rig.current!.style.transform = `translateZ(${fov}px) matrix3d(${css([c[0], -c[1], c[2], c[3], c[4], -c[5], c[6], c[7], c[8], -c[9], c[10], c[11], c[12], -c[13], c[14], c[15]])}) translate(${w / 2}px,${h / 2}px)`;

      let ready = -1;
      STATIONS.forEach((_, i) => {
        const z = i * STEP, d = f.z - (z + CARD_Z), card = cards[i], paint = paints[i], buddy = mascots[i];
        const show = d > -3 && d < 48;
        card.style.visibility = show ? "visible" : "hidden";
        const up = rise.card[i].x;
        const usable = up > 0.75 && d > 6 && d < 18;
        if (card.inert === usable) card.inert = !usable;
        if (usable) ready = i;
        if (show) {
          m.makeTranslation(0, 0.08, z + CARD_Z).multiply(t.makeRotationX(cardTilt(up))).multiply(t.makeTranslation(0, CARD_H / 2, 0));
          put(card, 0.01);
          card.style.opacity = `${1 - ease(d, 30, 46)}`;
          card.classList.toggle("noted", up > 0.97 && d < 15);
        }
        const dl = f.z - (z + PAINT_Z), ls = dl > 2 && dl < 52;
        paint.style.visibility = ls ? "visible" : "hidden";
        if (ls) {
          m.makeTranslation(0, 0.08, z + PAINT_Z).multiply(t.makeRotationX(-Math.PI / 2));
          put(paint, f.narrow ? Math.min(0.01, ((w / h) * 18.2 - 0.7) / 1400) : 0.01);
          paint.style.opacity = `${1 - ease(dl, 32, 50)}`;
        }
        // The mascot stands on the road beside the card, or sits on top of it on a phone.
        const bs = rise.buddy[i].x;
        buddy.style.visibility = bs > 0.01 ? "visible" : "hidden";
        if (bs > 0.01) {
          const p = f.narrow ? project(cam, f, 2.1, CARD_H * Math.cos(LEAN) - 0.2, z + CARD_Z - CARD_H * Math.sin(LEAN)) : project(cam, f, -7.3, 0, z + CARD_Z + 1.5);
          const size = p.unit * (f.narrow ? 2.5 : 4);
          buddy.style.transform = `translate(${p.x - size / 2}px,${p.y - size * 1.1 + size * 0.04}px) scale(${size / 100})`;
          (buddy.firstElementChild as HTMLElement).style.transform = `scale(${mix(0.7, 1, bs)},${bs})`;
        }
      });
      if (ready !== wasCard) { if (ready >= 0) pop(); wasCard = ready; }

      // hero
      const text = 1 - ease(s, 0.03, 0.2);
      hero.current!.style.opacity = `${text}`;
      hero.current!.style.visibility = text > 0.01 ? "visible" : "hidden";
      cta.current!.style.transform = `translateY(${(1 - text) * 50}px)`;
      const base = project(cam, f, 0, 0, HERO_WORD_Z);
      const showMark = base.depth < 46;
      mark.current!.style.visibility = showMark ? "visible" : "hidden";
      if (showMark) {
        const ratio = MARK.h / 1000;
        const crest = Math.min(vis * (f.narrow ? 0.8 : 0.84), ctaTop - (f.narrow ? 16 : Math.max(18, vis * 0.032))), room = crest - heroTopEnd - vis * (f.narrow ? 0 : 0.005);
        // A phone stretches the letters up to fill its height. Wider screens keep them close to their natural shape.
        const wide = w * 0.9, hh = Math.min(f.narrow ? room : Math.min(room, vis * 0.47), wide * ratio * 1.3), hw = Math.min(wide, (hh / ratio) * (f.narrow ? 1.25 : mix(1.1, 1.3, ease(w / vis, 1.5, 2.2))));
        // On wide screens the two title lines stay together and the spare height goes above them.
        heroTop.current!.style.transform = f.narrow ? "" : `translateY(${Math.max(0, room - hh - vis * 0.012)}px)`;
        const e = ease(f.pull, 0, 0.75), W = mix(hw, 8 * base.unit, e), H = mix(hh, 8 * base.unit * ratio, e), y = mix(crest + vis * 0.028, base.y, e); // the hill covers this much of the letters
        const at = `translate(${w / 2 - W / 2} ${y - H}) scale(${W / 1000} ${H / MARK.h})`;
        cream.setAttribute("transform", at); over.setAttribute("transform", at);
        const ry = vis * 0.42, cy = crest + ry + ease(f.pull, 0, 0.42) * vis * 0.5;
        hills.forEach((el, i) => { el.setAttribute("cx", `${w / 2}`); el.setAttribute("cy", `${i ? cy : cy - Math.max(6, vis * 0.009)}`); el.setAttribute("rx", `${Math.max(w, hw * 1.9)}`); el.setAttribute("ry", `${ry}`); });
        mark.current!.style.opacity = `${1 - ease(base.depth, 36, 46)}`;
      }

      // finale
      const end = ease(s, FINALE_FROM, FINALE_TO);
      finale.current!.style.visibility = end > 0.001 ? "visible" : "hidden";
      finale.current!.style.transform = `translateY(${(1 - end) * 101}%)`;
      if (finale.current!.inert === end > 0.8) finale.current!.inert = end <= 0.8;
      finale.current!.classList.toggle("in", end > 0.75);

      const road = ease(s, 0.7, 1) * (1 - ease(s, FINALE_FROM - 0.05, FINALE_FROM + 0.2));
      index.current!.style.opacity = `${road}`;
      index.current!.style.visibility = road > 0.05 ? "visible" : "hidden";
      if (plain.current) plain.current.style.opacity = `${road * (1 - ease(Math.abs(f.z - (at * STEP + WORD_Z) - 18), 5, 11))}`;
      if (at !== wasActive) { wasActive = at; setActive(at); thud(); }
    };

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.1, (now - last) / 1000), goal = target();
      last = now;
      const before = cur;
      cur = reduce.matches ? goal : cur + (goal - cur) * (1 - Math.exp(-dt * 6));
      if (Math.abs(goal - cur) < 2e-4) cur = goal;
      if (cur === before && force <= 0 && !moving) return; // nothing moved, nothing to draw
      force--;
      draw(cur, dt, first);
      first = false;
    };

    const go = (s: number) => {
      const top = track.current!.getBoundingClientRect().top + window.scrollY + s * vis;
      window.clearTimeout(veilTimer);
      veil.current!.classList.add("on");
      veilTimer = window.setTimeout(() => {
        window.scrollTo({ top, behavior: "instant" });
        cur = target(); draw(cur); force = 4;
        veil.current!.classList.remove("on");
      }, reduce.matches ? 0 : 190);
    };
    const onJump = (e: Event) => {
      const to = (e as CustomEvent<number>).detail;
      go(to < 0 ? 0 : cardStop(to));
    };
    const onLost = (e: Event) => { e.preventDefault(); world = null; setLost(true); force = 40; };
    const onBack = () => start();

    const cv = canvas.current!;
    cv.addEventListener("webglcontextlost", onLost);
    cv.addEventListener("webglcontextrestored", onBack);
    window.addEventListener(JUMP, onJump);
    const ro = new ResizeObserver(measure);
    ro.observe(stage.current!); ro.observe(safe.current!); ro.observe(heroTop.current!); ro.observe(cta.current!);
    start();
    cur = target();
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf); window.clearTimeout(veilTimer); ro.disconnect();
      window.removeEventListener(JUMP, onJump);
      cv.removeEventListener("webglcontextlost", onLost);
      cv.removeEventListener("webglcontextrestored", onBack);
      world?.dispose();
    };
  }, []);

  const toggleSound = useCallback(async () => setSoundState(await setSound(!sound)), [sound]);
  const scrollOn = () => window.scrollTo({ top: cardStop(0) * safe.current!.clientHeight, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  const s = STATIONS[active];

  return (
    <>
      <header className="nav">
        <button type="button" className="nav-home" aria-label="Super Shiny BUP Mocks, back to the top" onClick={() => jump(-1)}><Mascot color={RED} hat="#1D0F0A" face={1} /></button>
        <button type="button" className={`nav-sound${sound ? " on" : ""}`} aria-pressed={sound} aria-label="sound effects" title={sound ? "turn sound off" : "turn sound on"} onClick={toggleSound}><Speaker on={sound} /></button>
        <a className="nav-link" href="#who">who we are</a>
        <a className="btn dark" href={enrol("all")}>enrol now</a>
      </header>

      <div className="track" ref={track} style={{ height: `calc(${LENGTH} * 100svh + 100lvh)` }}>
        <div className="stage" ref={stage}>
          <div className="safe" ref={safe} />
          <canvas ref={canvas} className={lost ? "gone" : ""} aria-hidden="true" />
          {lost && <p className="plain-word" ref={plain} aria-hidden="true" style={{ color: s.face }}>{s.word}</p>}

          <svg className="mark" ref={mark} aria-hidden="true">
            <defs>
              <clipPath id="hill"><ellipse /></clipPath>
              <clipPath id="letters"><path d={MARK.d} /></clipPath>
            </defs>
            <g className="mark-cream">
              <path d={MARK.d} fill={GOLD} />
              <g clipPath="url(#letters)"><g className="gloss" fill="#fff"><path d="M196-40h38L74 1140H36Z" /><path d="M252-40h13L105 1140H92Z" /><path d="M772-40h46L658 1140h-46Z" /><path d="M838-40h14L692 1140h-14Z" /></g></g>
            </g>
            {/* a thin shade on the letters only, then the hill in front of them */}
            <g clipPath="url(#hill)"><g className="mark-shade" fill="#1D0F0A" fillOpacity=".3"><path d={MARK.d} /></g></g>
            <ellipse fill={CREAM} />
          </svg>

          <div className="space" ref={space}>
            <div className="rig" ref={rig}>
              {STATIONS.map((x, i) => (
                <div className="pair" key={x.key}>
                  <p className="paint" aria-hidden="true" style={{ color: x.on }}><span>{x.paint}</span></p>
                  <article className="card" inert style={{ background: x.tint, "--c": x.color, "--on": x.on } as React.CSSProperties}>
                    <h2>{x.headline}</h2>
                    <div className="art-box"><Art s={x} /></div>
                    <p className="card-note">{x.note}</p>
                    <ul className="chips">{x.chips.map((c) => <li key={c}>{c}</li>)}</ul>
                    <a className="card-cta" href={enrol(x.pick)}>{x.cta}</a>
                    <p className="side-note" aria-hidden="true"><svg viewBox="0 0 150 60"><path d="M4 52 146 8" /><circle cx="6" cy="51" r="6" /></svg><span>{x.note}</span></p>
                    <span className="sr">stop {i + 1} of {STATIONS.length}</span>
                  </article>
                </div>
              ))}
            </div>
          </div>
          {STATIONS.map((x, i) => <div className="buddy" key={x.key} aria-hidden="true"><div><Mascot color={x.mascot} hat={x.hat} face={i} /></div></div>)}

          <div className="hero" ref={hero}>
            <div className="hero-top" ref={heroTop}>
              <h1>super shiny <span className="sr">BUP Mocks</span></h1>
            </div>
            <div className="hero-cta" ref={cta}>
              <div>
                <p className="promise">from scratch to exam ready in two weeks.</p>
                <p>two marathon classes and five mocks for BUP FBS and BBA General. 2 to 15 January.</p>
              </div>
              <a className="btn big" href={enrol("all")}>enrol now <Arrow /></a>
              <button type="button" className="hint" onClick={scrollOn}>scroll <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 4v15M6 13l6 6 6-6" /></svg></button>
            </div>
          </div>

          <nav className="index" ref={index} aria-label="stops on the road">
            {STATIONS.map((x, i) => <button type="button" key={x.key} aria-current={i === active ? "step" : undefined} onClick={() => jump(i)}>{x.word}<i /></button>)}
          </nav>

          <div className="finale" ref={finale} inert>
            <h2><span>two marathons, </span><span>five mocks, </span><span>one plan.</span></h2>
            <p className="sum">english on {PROGRAMS[0].when}, math on {PROGRAMS[1].when}, mocks from {PROGRAMS[2].when}, then a plan for each day until the exam.</p>
            <div className="finale-cta"><a className="btn big" href={enrol("all")}>enrol in everything <Arrow /></a><a className="plain-link" href={`${BASE}/enrol/`}>or choose what you need</a></div>
            <div className="crowd" aria-hidden="true">{STATIONS.map((x, i) => <div key={x.key} style={{ "--i": i } as React.CSSProperties}><Mascot color={x.mascot} hat={x.hat} face={i} /></div>)}</div>
          </div>
        </div>
      </div>
      <div className="veil" ref={veil} aria-hidden="true" />
    </>
  );
}
