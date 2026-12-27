// Two tiny synthesised sounds. Off until the visitor turns them on.
let ctx: AudioContext | null = null;
let on = false;

export async function setSound(next: boolean) {
  on = next;
  if (on) {
    ctx ??= new AudioContext();
    await ctx.resume();
    pop();
  }
  return on;
}

function blip(from: number, to: number, len: number, gain: number, type: OscillatorType) {
  if (!on || !ctx) return;
  const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(from, t);
  o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + len + 0.02);
}
export const pop = () => blip(190, 520, 0.16, 0.22, "sine");
export const thud = () => blip(130, 58, 0.2, 0.3, "triangle");
