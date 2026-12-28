/**
 * The opening, in one place. Stage uses heroShape on every frame, and OPENING runs it once in the page itself,
 * before the first paint, so visitors never see the title before it is in position.
 * Both functions are also sent to the browser as text: keep them free of imports and outside names.
 */
export function heroShape(w: number, vis: number, narrow: boolean, topEnd: number, ctaTop: number, navGap: number, tall: number) {
  const ratio = tall / 1000;
  const low = Math.min(vis * (narrow ? 0.8 : 0.84), ctaTop - (narrow ? 16 : Math.max(18, vis * 0.032))), room = low - topEnd - vis * (narrow ? 0 : 0.005);
  // A phone stacks the letters to fill its height. Wider screens keep one line in one fixed shape, with red left on both sides.
  const wide = w * (narrow ? 0.9 : 0.74), hh = Math.min(room, wide * ratio * 1.3), hw = narrow ? Math.min(wide, (hh / ratio) * 1.25) : hh / ratio / 1.3;
  // On wide screens the title keeps together. Spare height is shared: the hill rises a little, the rest is red above the title.
  const spare = narrow ? 0 : Math.max(0, room - hh - vis * 0.012), lift = Math.min(spare * 0.34, vis * 0.09), crest = low - lift;
  return {
    hw, hh, crest, lift, drop: spare - lift,
    foot: crest + vis * 0.028, // the hill covers this much of the letters
    nav: Math.max(0, navGap + spare - lift - vis * 0.065), // the bar starts close to the title on wide screens
    rx: Math.max(w, hw * 1.9), ry: vis * 0.42, rim: Math.max(6, vis * 0.009),
  };
}

function openHero(shape: typeof heroShape, wideH: number, tallH: number) {
  const q = (s: string) => document.querySelector(s) as HTMLElement;
  let shown = false;
  const lay = () => {
    if ((window as { roadReady?: boolean }).roadReady) return; // the road has taken over
    const stage = q(".stage"), nav = q(".nav"), hero = q(".hero"), top = q(".hero-top"), cta = q(".hero-cta"), mark = q(".mark");
    const w = stage.clientWidth, narrow = w / stage.clientHeight < 0.85, tall = narrow ? tallH : wideH;
    const o = shape(w, q(".safe").clientHeight, narrow, top.offsetTop + top.offsetHeight, cta.offsetTop, top.offsetTop - nav.offsetTop - nav.offsetHeight, tall);
    top.style.transform = narrow ? "" : `translateY(${o.drop}px)`;
    cta.style.transform = `translateY(${-o.lift * 0.55}px)`;
    nav.style.translate = `0 ${o.nav}px`;
    const at = `translate(${w / 2 - o.hw / 2} ${o.foot - o.hh}) scale(${o.hw / 1000} ${o.hh / tall})`;
    mark.querySelectorAll(".mark-cream, .mark-shade").forEach((g) => g.setAttribute("transform", at));
    mark.querySelectorAll("ellipse").forEach((e, i) => {
      e.setAttribute("cx", `${w / 2}`); e.setAttribute("cy", `${o.crest + o.ry - (i ? 0 : o.rim)}`);
      e.setAttribute("rx", `${o.rx}`); e.setAttribute("ry", `${o.ry}`);
    });
    if (shown) [mark, hero, nav].forEach((el) => { el.style.visibility = "visible"; });
  };
  // Hold the plain red until the two fonts are in (one second at most), so the words appear once, in their final shape.
  const show = () => { shown = true; lay(); };
  setTimeout(show, 1000);
  Promise.all(['400 20px "Anton"', '700 16px "Nunito Variable"'].map((f) => document.fonts.load(f))).then(show, show);
  // Runs before the browser paints, so a late font or a turned phone never shows a wrong frame.
  const watch = new ResizeObserver(lay);
  [".stage", ".hero-top", ".hero-cta"].forEach((x) => watch.observe(q(x)));
}

export const opening = (wideH: number, tallH: number) => `(${openHero.toString()})(${heroShape.toString()},${wideH},${tallH})`;
