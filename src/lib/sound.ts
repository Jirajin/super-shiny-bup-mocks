// The sound is a low vibration, part of the road rather than effects on top of it. No audio files: it is made in the browser.
// A bass hum follows the scroll and goes quiet when you stop. Arriving somewhere is a deep pulse. Everything stays under about 500 Hz.
// On by default. Browsers keep all audio silent until the first tap, click or key press.
const KEY = "ssbm-sound";
/** The bass note under each stop, in Hz. It sinks through the program and comes home for the exam. */
const ROOTS = [55, 49, 49, 43.65, 43.65, 41.2, 41.2, 41.2, 41.2, 41.2, 55];
const root = (i: number) => ROOTS[Math.max(0, Math.min(ROOTS.length - 1, i))];

type Hum = { level: GainNode; tone: BiquadFilterNode; shake: OscillatorNode; notes: [OscillatorNode, number][] };
let ctx: AudioContext | null = null, bus: GainNode, hiss: AudioBuffer, hum: Hum;
let on = true, here = 0, riding = 0;

export const soundOn = () => { try { return localStorage.getItem(KEY) !== "off"; } catch { return true; } };

function build() {
  const c = new AudioContext(), warm = c.createWaveShaper(), dark = c.createBiquadFilter(), hold = c.createDynamicsCompressor(), out = c.createGain();
  const still = c.createBiquadFilter(), small = c.createBiquadFilter(), roof = c.createWaveShaper();
  // Phone speakers cannot move air at 50 Hz. Gentle drive adds the overtones that let the ear fill in the missing bass.
  const curve = new Float32Array(1025);
  for (let i = 0; i < curve.length; i++) { const x = i / 512 - 1; curve[i] = Math.tanh(2.4 * x + 0.35) - Math.tanh(0.35); }
  warm.curve = curve; warm.oversample = "2x";
  dark.type = "lowpass"; dark.frequency.value = 430; dark.Q.value = 0.4;
  hold.threshold.value = -9; hold.ratio.value = 4; hold.attack.value = 0.006; hold.release.value = 0.18;
  still.type = "highpass"; still.frequency.value = 30; // nothing below what a speaker can move
  small.type = "peaking"; small.frequency.value = 205; small.Q.value = 0.7; small.gain.value = 9; // the band small speakers still carry
  out.gain.value = 0.42;
  const top = new Float32Array(1025);
  for (let i = 0; i < top.length; i++) { const x = i / 512 - 1; top[i] = 0.9 * (1.5 * x - 0.5 * x ** 3); }
  roof.curve = top; // rounds off the loudest moments, so stacked hits never crackle
  bus = c.createGain(); bus.gain.value = 0.6; bus.connect(warm).connect(still).connect(small).connect(dark).connect(hold).connect(out).connect(roof).connect(c.destination);
  hiss = c.createBuffer(1, c.sampleRate, c.sampleRate);
  const h = hiss.getChannelData(0);
  for (let i = 0; i < h.length; i++) h[i] = Math.random() * 2 - 1;
  // the road: slightly detuned low voices, shaken quickly so they read as vibration
  const level = c.createGain(), tone = c.createBiquadFilter(), body = c.createGain(), shake = c.createOscillator(), depth = c.createGain();
  level.gain.value = 0; tone.type = "lowpass"; tone.frequency.value = 110; body.gain.value = 0.7; depth.gain.value = 0.3; shake.frequency.value = 14;
  shake.connect(depth).connect(body.gain); tone.connect(body).connect(level).connect(bus); shake.start();
  const notes = ([["sawtooth", 1], ["sawtooth", 1.009], ["sine", 2]] as [OscillatorType, number][]).map(([type, ratio]): [OscillatorNode, number] => {
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.value = root(here) * ratio; g.gain.value = type === "sine" ? 0.35 : 0.5; o.connect(g).connect(tone); o.start();
    return [o, ratio];
  });
  hum = { level, tone, shake, notes };
  return c;
}
/** Runs inside a tap or key press, which is when browsers allow audio to start. */
function wake(e?: Event) {
  if (!on || document.hidden || (e?.target as Element | null)?.closest?.(".nav-sound")) return;
  try { if (!ctx) { ctx = build(); ctx.onstatechange = greet; } if (ctx.state !== "running") void ctx.resume(); } catch { on = false; }
}
let greeted = false;
/** The road wakes up once, when audio first starts. */
const greet = () => { if (!greeted && live() && document.querySelector(".stage")) { greeted = true; swell(root(here), 1.5, 0.42); } };
const live = () => (on && ctx?.state === "running" ? ctx : null);

/** Called on every frame that moves. speed is screens per second. */
export function ride(speed: number) {
  const c = live(); if (!c) { riding = 0; return; }
  const v = Math.min(1, speed / 2.6);
  if (v < 0.004 && riding === 0) return;
  riding = v < 0.004 ? 0 : v;
  const t = c.currentTime;
  hum.level.gain.setTargetAtTime(riding ? 0.1 + riding ** 0.7 * 0.34 : 0, t, riding ? 0.09 : 0.22);
  hum.tone.frequency.setTargetAtTime(95 + riding * 190, t, 0.12);
  hum.shake.frequency.setTargetAtTime(13 + riding * 13, t, 0.15);
}

/** One low hit: the pitch falls, then it rings out. The quieter octave above is what a phone speaker can play. */
function thump(f: number, { at = 0, len = 0.7, gain = 0.8, drop = 1.9 } = {}) {
  const c = live(); if (!c) return;
  const t = c.currentTime + at;
  for (const [ratio, part] of [[1, 0.8], [2, 0.6], [3, 0.3], [4, 0.14]]) {
    const o = c.createOscillator(), g = c.createGain(), end = len / Math.sqrt(ratio);
    o.frequency.setValueAtTime(f * ratio * drop, t); o.frequency.exponentialRampToValueAtTime(f * ratio, t + Math.min(0.11, len * 0.4));
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain * part, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + end);
    o.connect(g).connect(bus); o.start(t); o.stop(t + end + 0.02);
  }
}
/** A short buzz you feel more than hear, like a phone moving on a table. */
function pulse(f: number, { at = 0, len = 0.16, gain = 0.5, rate = 27 } = {}) {
  const c = live(); if (!c) return;
  const t = c.currentTime + at, o = c.createOscillator(), a = c.createGain(), g = c.createGain(), l = c.createOscillator(), d = c.createGain();
  o.type = "triangle"; o.frequency.value = f * 2; l.frequency.value = rate; a.gain.value = 0.6; d.gain.value = 0.4;
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gain, t + 0.025); g.gain.setValueAtTime(gain, t + len * 0.55); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  l.connect(d).connect(a.gain); o.connect(a).connect(g).connect(bus);
  o.start(t); l.start(t); o.stop(t + len + 0.02); l.stop(t + len + 0.02);
}
/** A slow low chord that rises under everything: root, fifth, octave. */
function swell(f: number, len: number, gain: number, at = 0) {
  const c = live(); if (!c) return;
  const t = c.currentTime + at;
  for (const [ratio, part] of [[1, 0.85], [1.5, 0.5], [2, 0.6], [3, 0.35], [4, 0.14]]) {
    const o = c.createOscillator(), g = c.createGain();
    o.type = "triangle"; o.frequency.value = f * ratio;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gain * part, t + len * 0.4); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(bus); o.start(t); o.stop(t + len + 0.02);
  }
}
/** air pushed ahead of something heavy */
function push(len: number, gain: number, at = 0) {
  const c = live(); if (!c) return;
  const t = c.currentTime + at, n = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  n.buffer = hiss; n.loop = true; f.type = "lowpass"; f.frequency.setValueAtTime(70, t); f.frequency.linearRampToValueAtTime(230, t + len * 0.5); f.frequency.linearRampToValueAtTime(60, t + len);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(gain, t + len * 0.45); g.gain.linearRampToValueAtTime(0.0001, t + len);
  n.connect(f).connect(g).connect(bus); n.start(t, Math.random() * 0.8); n.stop(t + len + 0.02);
}

/** a new stretch of road: the hum slides to its note and something heavy lands */
export function stop(i: number) {
  here = i;
  const c = live(); if (!c) return;
  for (const [o, ratio] of hum.notes) o.frequency.setTargetAtTime(root(i) * ratio, c.currentTime, 0.16);
  push(0.55, 0.32); thump(root(i), { at: 0.06, len: 1.05, gain: 0.5 });
}
/** a card has stood up: two short pulses for a program, one for its perks */
export function card(i: number, perk: boolean) { pulse(root(i), { len: 0.17, gain: 0.42 }); if (!perk) pulse(root(i), { at: 0.2, len: 0.24, gain: 0.5 }); }
/** the end of the road, and a saved payment form */
export function win() { push(0.8, 0.32); thump(55, { at: 0.1, len: 1.5, gain: 0.5, drop: 2.2 }); swell(55, 2.4, 0.26, 0.15); }
/** choosing a program: a press with weight, a little higher with each one */
export function fill(count: number) { thump([41.2, 49, 55][Math.min(2, count)], { len: 0.34, gain: 0.36 }); }
export function clear() { thump(41.2, { len: 0.22, gain: 0.22, drop: 1.3 }); }
export function all() { thump(55, { len: 0.8, gain: 0.5 }); swell(55, 1.3, 0.2, 0.06); }
/** a coupon worked, or something was copied */
export function coin() { pulse(41.2, { len: 0.13, gain: 0.24 }); pulse(55, { at: 0.15, len: 0.22, gain: 0.28 }); }
/** something still needs fixing */
export function oops() { pulse(36.7, { len: 0.15, gain: 0.3, rate: 19 }); pulse(36.7, { at: 0.2, len: 0.26, gain: 0.3, rate: 19 }); }
export function tap() { thump(58, { len: 0.12, gain: 0.16, drop: 1.6 }); }

export function setSound(next: boolean) {
  on = next;
  try { localStorage.setItem(KEY, next ? "on" : "off"); } catch { /* private mode: it lasts for this page */ }
  greeted = false; // turning it on again plays the swell, so you feel that it works
  if (next) wake(); else void ctx?.suspend();
}

/** Called once per page: starts audio at the first touch, and gives buttons and links a tap. */
export function listen() {
  on = soundOn();
  const wakes = ["pointerdown", "pointerup", "touchend", "keydown"] as const;
  const click = (e: MouseEvent) => { const el = e.target as Element; if (!el.closest(".nav-sound") && !el.matches("input") && el.closest("a, button, summary, .groups label")) tap(); };
  const hide = () => { if (document.hidden) void ctx?.suspend(); else if (ctx && on) void ctx.resume(); };
  for (const w of wakes) window.addEventListener(w, wake, { passive: true });
  document.addEventListener("click", click); document.addEventListener("visibilitychange", hide);
  return () => { for (const w of wakes) window.removeEventListener(w, wake); document.removeEventListener("click", click); document.removeEventListener("visibilitychange", hide); };
}
