"use client";
import { useEffect, useRef, useState } from "react";
import { bundlePrice, couponNeeds, discountOf, fullPrice, isKnown, keepOrder, namesOf, ONLINE_MOCKS, perksFor, priceOf, PROGRAMS, readOrder, readPhone, SAVING, taka, VENUE, type Coupon, type Pick } from "@/lib/program";
import { checkCoupon } from "@/lib/coupons";
import { keepPaid, readPaid } from "@/lib/enrolments";
import { all, clear, coin, fill, oops } from "@/lib/sound";
import { Arrow } from "./bits";

const ALL = PROGRAMS.map((p) => p.id);
const GROUPS = ["BUP FBS", "BUP BBA General", "both"];
type Errors = { picks?: string; name?: string; phone?: string; group?: string; coupon?: string };

function Bubble({ letter, name, detail, when, time, price, was, on, onChange, big }: { letter: string; name: string; detail: string; when?: string; time?: string; price: number; was?: number; on: boolean; onChange: () => void; big?: boolean }) {
  return (
    <label className={`option${on ? " on" : ""}${big ? " all" : ""}`}>
      <input className="sr" type="checkbox" checked={on} onChange={onChange} />
      <span className="bubble" aria-hidden="true"><i /><b>{letter}</b></span>
      <span className="option-text"><strong>{name}</strong><span>{detail}{when && <>, <em>{when}{time && ","}</em></>}{time && <> <em>{time}</em></>}</span></span>
      <span className="option-price">{was && <s>{was.toLocaleString("en-US")}</s>}{price.toLocaleString("en-US")} <small>taka</small></span>
    </label>
  );
}

export function Enrol() {
  const [picks, setPicks] = useState<Pick[]>([]);
  const [online, setOnline] = useState(false); // which mocks: it is remembered while they are not chosen
  const [group, setGroup] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [coupon, setCoupon] = useState<Coupon>();
  const [checking, setChecking] = useState(false), [going, setGoing] = useState(false);
  const form = useRef<HTMLFormElement>(null), code = useRef<HTMLInputElement>(null);
  const asking = useRef<ReturnType<typeof ask>>(null), leaving = useRef(false);
  // The choice can change while a coupon is being checked, so submit reads it from here.
  const chosenNow = useRef({ picks, online, group });
  useEffect(() => { chosenNow.current = { picks, online, group }; }, [picks, online, group]);

  // A button on the road can arrive with its program already chosen.
  useEffect(() => {
    const query = new URLSearchParams(window.location.search), want = query.get("pick"), old = query.has("edit") ? readOrder() : null;
    if (old) {
      setPicks(old.picks); setOnline(old.online); setGroup(old.group);
      for (const k of ["name", "phone"] as const) (form.current!.elements.namedItem(k) as HTMLInputElement).value = old[k];
      if (!old.coupon || (isKnown(old.coupon) && old.coupon.needs_mocks !== undefined)) setCoupon(old.coupon);
      else { code.current!.value = old.coupon.code; tryCode(true); }
      return;
    }
    if (want === "all") setPicks(ALL);
    else if (ALL.includes(want as Pick)) setPicks([want as Pick]);
  }, []);

  const everything = picks.length === ALL.length, before = priceOf(picks, online), off = discountOf(picks, online, coupon), total = before - off;
  const missing = PROGRAMS.filter((p) => !picks.includes(p.id));
  const more = bundlePrice(online) - discountOf(ALL, online, coupon) - total, needs = couponNeeds(picks, coupon);
  // The choice that would make the coupon count: everything, or what they have plus the mocks.
  const enough = needs === "the mocks" ? ALL.filter((p) => p === "mocks" || picks.includes(p)) : ALL, enoughPrice = taka(priceOf(enough, online) - discountOf(enough, online, coupon)), mocks = online ? "the online mocks" : "the mocks";
  const chosen = namesOf(picks, online);
  const full = everything ? fullPrice(online) : before;
  const choose = (next: Pick[]) => { if (next.length === ALL.length) all(); else if (next.length > picks.length) fill(next.length - 1); else clear(); setPicks(next); setErrors((e) => ({ ...e, picks: undefined })); };
  const flip = (id: Pick) => choose(picks.includes(id) ? picks.filter((p) => p !== id) : ALL.filter((p) => p === id || picks.includes(p)));

  const pickKind = (next: boolean) => { setOnline(next); if (picks.includes("mocks")) fill(picks.length - 1); else flip("mocks"); };

  async function ask(raw: string, quiet: boolean) {
    setChecking(true); setErrors((x) => ({ ...x, coupon: undefined }));
    const answer = await checkCoupon(raw);
    asking.current = null; setChecking(false);
    if (typeof answer === "object") { setCoupon(answer); if (!quiet) coin(); return answer; }
    if (!quiet) oops();
    setErrors((x) => ({ ...x, coupon: answer === "wrong" ? "that code doesn\u2019t work. check the spelling." : "we could not check that code. check your internet, then try again." }));
    return answer;
  }
  /** Checks what is typed. A second tap joins the check that is already running. */
  function tryCode(quiet = false) {
    const raw = code.current?.value.trim();
    if (!raw) { setErrors((x) => ({ ...x, coupon: undefined })); return undefined; }
    return (asking.current ??= ask(raw, quiet));
  }

  const read = () => {
    const data = new FormData(form.current!), name = String(data.get("name")).trim(), phone = readPhone(String(data.get("phone"))), now = chosenNow.current;
    const bad: Errors = {
      picks: now.picks.length ? undefined : "fill in at least one bubble first.",
      name: name ? undefined : "write your name so we know who is joining.",
      phone: phone ? undefined : "use an 11 digit WhatsApp number, like 01712345678.",
      group: now.group ? undefined : "choose the unit you are applying to.",
    };
    return { ...now, name, phone, bad };
  };
  /** Shows what is wrong and goes to the first of it. False when nothing is. */
  const stopped = (bad: Errors) => {
    setErrors(bad);
    const first = (["picks", "name", "phone", "group", "coupon"] as const).find((k) => bad[k]);
    if (first) { oops(); form.current!.querySelector<HTMLElement>(`[data-field="${first}"] input`)?.focus(); }
    return !!first;
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (leaving.current || stopped(read().bad)) return;
    leaving.current = true; setGoing(true);
    const used = coupon ?? await tryCode(true);
    leaving.current = false; setGoing(false);
    const { picks, group, name, phone, bad, ...now } = read(), online = now.online && picks.includes("mocks");
    if (used === "wrong") bad.coupon = "that code doesn\u2019t work. check the spelling, or clear it.";
    if (used === "unsure") bad.coupon = "we could not check that code. check your internet and try again, or clear it.";
    if (stopped(bad) || typeof used === "string") return;
    const last = readOrder(), paid = readPaid();
    keepOrder({ picks, online, coupon: used, name, phone: phone!, group });
    // The order has to be sent again. The price they already paid stands only while the programs and the coupon stay the same.
    const same = `${last?.picks}` === `${picks}` && last?.online === online && last?.coupon?.code === used?.code;
    if (paid) keepPaid({ ...paid, done: false, amount: same ? paid.amount : undefined });
    window.location.assign(`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/pay/`);
  };

  return (
    <form className="sheet" ref={form} noValidate onSubmit={submit}>
      <fieldset data-field="picks" aria-describedby="picks-note">
        <legend><h1>what do you need for BUP?</h1></legend>
        {PROGRAMS.map((p) => <Bubble key={p.id} letter={p.letter} name={p.name} detail={p.about} when={p.when} time={p.time} price={p.id === "mocks" && online ? ONLINE_MOCKS : p.price} on={picks.includes(p.id)} onChange={() => flip(p.id)} />)}
        <div className="kinds" role="radiogroup" aria-label="offline or online mocks">
          {[false, true].map((o) => { const on = o === online && picks.includes("mocks"); return <label key={`${o}`} className={on ? "on" : ""}><input className="sr" type="radio" name="kind" checked={on} onChange={() => pickKind(o)} /><b>{o ? "online" : "offline"}</b> {taka(o ? ONLINE_MOCKS : PROGRAMS[2].price)}</label>; })}
        </div>
        <p className="venue">{online ? "online mocks are on our practice website." : <>offline mocks are at {VENUE.place}. <a href={VENUE.map} target="_blank" rel="noopener">open the map</a></>}</p>
        <Bubble big letter="D" name="all of the above" detail={`with ${online ? "online" : "offline"} mocks. you save ${taka(SAVING[online ? "online" : "offline"])}`} price={bundlePrice(online)} was={fullPrice(online)} on={everything} onChange={() => choose(everything ? [] : ALL)} />
        <div id="picks-note" className="gift">
          <h2>free with your choice</h2>
          {[false, true].map((mocksOnly) => {
            const on = mocksOnly ? picks.includes("mocks") : picks.length > 0;
            return (
              <div key={`${mocksOnly}`} className={on ? "on" : ""}>
                {mocksOnly && <h3>{on ? "and with the mocks" : "add the mocks and you also get"}</h3>}
                <ul>{perksFor(picks, online, mocksOnly).map((p) => <li key={p.id}><i aria-hidden="true" /><span>{p.name}{p.soon && <small>coming soon</small>}<span className="sr">{on ? ", included" : ", not included yet"}</span></span></li>)}</ul>
              </div>
            );
          })}
        </div>
        {errors.picks && <p className="wrong" role="alert">{errors.picks}</p>}
      </fieldset>

      <div className="details">
        <h2>who is sitting the exam?</h2>
        <div className="field" data-field="name"><label htmlFor="name">your name</label><input id="name" name="name" autoComplete="name" aria-invalid={!!errors.name} aria-describedby={errors.name ? "name-wrong" : undefined} />{errors.name && <p id="name-wrong" className="wrong">{errors.name}</p>}</div>
        <div className="field" data-field="phone"><label htmlFor="phone">WhatsApp number</label><input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel-national" placeholder="01712345678" aria-invalid={!!errors.phone} aria-describedby={errors.phone ? "phone-wrong" : undefined} />{errors.phone && <p id="phone-wrong" className="wrong">{errors.phone}</p>}</div>
        <fieldset className="field" data-field="group" aria-describedby="group-note"><legend>applying to</legend><div className="groups">{GROUPS.map((g) => <label key={g} className={group === g ? "on" : ""}><input className="sr" type="radio" name="group" value={g} checked={group === g} onChange={() => { setGroup(g); setErrors((e) => ({ ...e, group: undefined })); }} />{g}</label>)}</div><p id="group-note" className="field-note">for BUP FBS, only the science version of the questions is available.</p>{errors.group && <p className="wrong">{errors.group}</p>}</fieldset>
        <div className="field" data-field="coupon">
          <label htmlFor="coupon">discount coupon</label>
          {coupon
            ? <><p className={`coupon-on${needs ? " waiting" : ""}`} role="status"><span><b>{coupon.code}</b> {needs ? `works when you choose ${needs}` : off ? `takes ${taka(off)} off` : "is ready"}</span><button type="button" onClick={() => setCoupon(undefined)}>remove</button></p>
              {needs && <button type="button" className="take-all" onClick={() => choose(enough)}>{needs !== "the mocks" ? `choose all three for ${enoughPrice}` : picks.length ? `add ${mocks}, ${enoughPrice} in total` : `choose ${mocks} for ${enoughPrice}`}</button>}</>
            : <div className="coupon"><input id="coupon" ref={code} readOnly={checking} autoComplete="off" autoCapitalize="characters" spellCheck={false} placeholder="if you have one" aria-invalid={!!errors.coupon} aria-describedby={errors.coupon ? "coupon-wrong" : undefined} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); tryCode(); } }} /><button type="button" className="btn dark" aria-disabled={checking} onClick={() => tryCode()}>{checking ? "checking" : "apply"}</button></div>}
          {errors.coupon && <p id="coupon-wrong" className="wrong" role="alert">{errors.coupon}</p>}
        </div>
      </div>

      <div className="total">
        <div role="status">
          <p className="total-price">{total < full && <s>{taka(full)}</s>}<strong key={total}>{taka(total)}</strong></p>
          <p className="total-note">{going ? "checking your coupon" : !picks.length ? "nothing chosen yet" : everything ? `you save ${taka(full - total)}` : missing.length === 1 ? <button type="button" onClick={() => choose(ALL)}>add {missing[0].id === "mocks" ? mocks : missing[0].short} {more > 0 ? `for ${taka(more)} more` : more ? `and pay ${taka(-more)} less` : "at no extra cost"}</button> : chosen}</p>
        </div>
        <button type="submit" className="btn big" aria-disabled={going}>{going ? "checking" : <>enrol <Arrow /></>}</button>
      </div>
    </form>
  );
}
