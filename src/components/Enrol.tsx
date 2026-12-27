"use client";
import { useEffect, useRef, useState } from "react";
import { BUNDLE_PRICE, discountOf, findCoupon, FULL_PRICE, namesOf, ORDER_KEY, perksFor, priceOf, PROGRAMS, readOrder, readPhone, SAVING, taka, type Coupon, type Order, type Pick } from "@/lib/program";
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
  const [group, setGroup] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [coupon, setCoupon] = useState<Coupon>();
  const form = useRef<HTMLFormElement>(null), code = useRef<HTMLInputElement>(null);

  // A button on the road can arrive with its program already chosen.
  useEffect(() => {
    const query = new URLSearchParams(window.location.search), want = query.get("pick"), old = query.has("edit") ? readOrder() : null;
    if (old) {
      setPicks(old.picks); setGroup(old.group); setCoupon(findCoupon(old.coupon));
      for (const k of ["name", "phone"] as const) (form.current!.elements.namedItem(k) as HTMLInputElement).value = old[k];
      return;
    }
    if (want === "all") setPicks(ALL);
    else if (ALL.includes(want as Pick)) setPicks([want as Pick]);
  }, []);

  const everything = picks.length === ALL.length, before = priceOf(picks), off = discountOf(before, coupon), total = before - off;
  const missing = PROGRAMS.filter((p) => !picks.includes(p.id));
  const more = missing.length === 1 ? BUNDLE_PRICE - discountOf(BUNDLE_PRICE, coupon) - total : 0;
  const chosen = namesOf(picks);
  const full = everything ? FULL_PRICE : before;
  const choose = (next: Pick[]) => { if (next.length === ALL.length) all(); else if (next.length > picks.length) fill(next.length - 1); else clear(); setPicks(next); setErrors((e) => ({ ...e, picks: undefined })); };
  const flip = (id: Pick) => choose(picks.includes(id) ? picks.filter((p) => p !== id) : ALL.filter((p) => p === id || picks.includes(p)));

  /** Returns false when something is typed that is not a real code. */
  const tryCode = (quiet = false) => {
    const raw = code.current?.value.trim() ?? "";
    const found = raw ? findCoupon(raw) : undefined, wrong = raw && !found ? "that code doesn\u2019t work. check the spelling." : undefined;
    if (found) { setCoupon(found); coin(); } else if (wrong && !quiet) oops();
    setErrors((x) => ({ ...x, coupon: wrong }));
    return { found, ok: !wrong };
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const data = new FormData(form.current!), name = String(data.get("name")).trim(), phone = readPhone(String(data.get("phone")));
    const bad: Errors = {
      picks: picks.length ? undefined : "fill in at least one bubble first.",
      name: name ? undefined : "write your name so we know who is joining.",
      phone: phone ? undefined : "use an 11 digit WhatsApp number, like 01712345678.",
      group: group ? undefined : "choose the unit you are applying to.",
    };
    const typed = coupon ? { found: coupon, ok: true } : tryCode(true);
    if (!typed.ok) bad.coupon = "that code doesn\u2019t work. check the spelling, or clear it.";
    setErrors(bad);
    const first = (["picks", "name", "phone", "group", "coupon"] as const).find((k) => bad[k]);
    if (first) { oops(); form.current!.querySelector<HTMLElement>(`[data-field="${first}"] input`)?.focus(); return; }
    const order: Order = { picks, coupon: typed.found?.code ?? "", name, phone: phone!, group };
    sessionStorage.setItem(ORDER_KEY, JSON.stringify(order));
    const paid = readPaid();
    if (paid) keepPaid({ ...paid, done: false }); // the order changed, so it has to be sent again
    window.location.assign(`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/pay/`);
  };

  return (
    <form className="sheet" ref={form} noValidate onSubmit={submit}>
      <fieldset data-field="picks" aria-describedby="picks-note">
        <legend><h1>what do you need for BUP?</h1></legend>
        {PROGRAMS.map((p) => <Bubble key={p.id} letter={p.letter} name={p.name} detail={p.about} when={p.when} time={p.time} price={p.price} on={picks.includes(p.id)} onChange={() => flip(p.id)} />)}
        <Bubble big letter="D" name="all of the above" detail={`you save ${taka(SAVING)}`} price={BUNDLE_PRICE} was={FULL_PRICE} on={everything} onChange={() => choose(everything ? [] : ALL)} />
        <div id="picks-note" className="gift">
          <h2>free with your choice</h2>
          {[false, true].map((mocksOnly) => {
            const on = mocksOnly ? picks.includes("mocks") : picks.length > 0;
            return (
              <div key={`${mocksOnly}`} className={on ? "on" : ""}>
                {mocksOnly && <h3>{on ? "and with the mocks" : "add the mocks and you also get"}</h3>}
                <ul>{perksFor(picks, mocksOnly).map((p) => <li key={p.id}><i aria-hidden="true" /><span>{p.name}{p.soon && <small>coming soon</small>}<span className="sr">{on ? ", included" : ", not included yet"}</span></span></li>)}</ul>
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
        <fieldset className="field" data-field="group"><legend>applying to</legend><div className="groups">{GROUPS.map((g) => <label key={g} className={group === g ? "on" : ""}><input className="sr" type="radio" name="group" value={g} checked={group === g} onChange={() => { setGroup(g); setErrors((e) => ({ ...e, group: undefined })); }} />{g}</label>)}</div>{errors.group && <p className="wrong">{errors.group}</p>}</fieldset>
        <div className="field" data-field="coupon">
          <label htmlFor="coupon">discount coupon</label>
          {coupon
            ? <p className="coupon-on"><span><b>{coupon.code}</b> {off ? `takes ${taka(off)} off` : "is ready"}</span><button type="button" onClick={() => setCoupon(undefined)}>remove</button></p>
            : <div className="coupon"><input id="coupon" ref={code} autoComplete="off" autoCapitalize="characters" spellCheck={false} placeholder="if you have one" aria-invalid={!!errors.coupon} aria-describedby={errors.coupon ? "coupon-wrong" : undefined} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); tryCode(); } }} /><button type="button" className="btn dark" onClick={() => tryCode()}>apply</button></div>}
          {errors.coupon && <p id="coupon-wrong" className="wrong" role="alert">{errors.coupon}</p>}
        </div>
      </div>

      <div className="total">
        <div role="status">
          <p className="total-price">{total < full && <s>{taka(full)}</s>}<strong key={total}>{taka(total)}</strong></p>
          <p className="total-note">{!picks.length ? "nothing chosen yet" : everything ? `you save ${taka(full - total)}` : more ? <button type="button" onClick={() => choose(ALL)}>add {missing[0].short} for {taka(more)} more</button> : chosen}</p>
        </div>
        <button type="submit" className="btn big">enrol <Arrow /></button>
      </div>
    </form>
  );
}
