"use client";
import { useEffect, useRef, useState } from "react";
import { checkCoupon } from "@/lib/coupons";
import { keepPaid, newId, readPaid, save, type Paid } from "@/lib/enrolments";
import { couponNeeds, discountOf, isKnown, keepOrder, namesOf, PAYMENT, priceOf, readOrder, readPhone, taka, VENUE, type Order } from "@/lib/program";
import { coin, oops, win } from "@/lib/sound";
import { Arrow, Mascot } from "./bits";

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const FIELDS = ["name", "reference", "sender", "trx"] as const;
type Field = (typeof FIELDS)[number];

function Copy({ text, what }: { text: string; what: string }) {
  const [state, setState] = useState("copy");
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setState("copied"); coin(); } catch { setState("hold to copy"); }
    window.setTimeout(() => setState("copy"), 1800);
  };
  return <button type="button" className={`copy${state === "copied" ? " ok" : ""}`} aria-label={`copy ${what}`} onClick={copy}><span aria-live="polite">{state}</span></button>;
}

export function Pay() {
  const [order, setOrder] = useState<Order | null | undefined>(undefined);
  const [way, setWay] = useState(PAYMENT.methods[0]);
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [paid, setPaid] = useState<Paid | null>(null);
  const [state, setState] = useState<"" | "sending" | "failed">("");
  const [look, setLook] = useState<"" | "checking" | "unsure">(""), [notice, setNotice] = useState("");
  const attempt = useRef({ id: "", body: "" });
  const sent = paid?.done ? paid : null;
  const form = useRef<HTMLFormElement>(null), result = useRef<HTMLHeadingElement>(null);

  const priceFor = (o: Order) => priceOf(o.picks, o.online) - discountOf(o.picks, o.online, o.coupon);
  /** A coupon can be turned off or changed after the enrol page, so ask again before showing a price. */
  const recheck = async (o: Order) => {
    setLook("checking");
    const answer = await checkCoupon(o.coupon!.code);
    if (answer === "unsure") return setLook("unsure");
    const next = { ...o, coupon: answer === "wrong" ? undefined : answer };
    const needs = couponNeeds(next.picks, next.coupon), known = isKnown(o.coupon), moved = priceFor(next) !== priceFor(o);
    if (moved ? known : answer === "wrong" && !known) setNotice(`${o.coupon!.code} ${answer === "wrong" ? "has stopped working" : needs ? `works only with ${needs}` : "has changed"}, so the price is now ${taka(priceFor(next))}.`);
    keepOrder(next); setOrder(next); setLook("");
  };

  useEffect(() => {
    const last = readPaid(), o = readOrder();
    setOrder(o); setPaid(last);
    // Someone who has already sent the form keeps the price they paid.
    if (o?.coupon && !last?.done && (last?.amount === undefined || !isKnown(o.coupon))) recheck(o);
    if (last) setWay(PAYMENT.methods.find((x) => x.id === last.way) ?? PAYMENT.methods[0]);
  }, []);
  useEffect(() => { if (sent) { result.current?.focus(); window.scrollTo({ top: 0, behavior: "instant" }); } }, [sent]);

  if (order === undefined) return <div className="sheet slip" aria-busy="true" />;
  if (!order) return (
    <section className="sheet slip"><h1>choose your program first.</h1><p>then this page will show how much to send and where.</p><div className="slip-go"><a className="btn big" href={`${base}/enrol/`}>choose now <Arrow /></a></div></section>
  );

  if (look) return (
    <section className="sheet slip" aria-live="polite" aria-busy={look === "checking"}>
      {look === "checking" ? <h1 className="late">checking your coupon.</h1> : <><h1>we could not check your coupon.</h1><p>check your internet, then try {order.coupon?.code} again. you can also change your order and remove it.</p><div className="slip-go"><button type="button" className="btn big" onClick={() => recheck(order)}>try again</button><a className="btn big light-ink" href={`${base}/enrol/?edit=1`}>change order</a></div></>}
    </section>
  );

  // A price they already paid stands. The enrol page drops it when the order changes.
  const coupon = order.coupon, needs = couponNeeds(order.picks, coupon), total = paid?.amount ?? priceFor(order), program = namesOf(order.picks, order.online), offline = order.picks.includes("mocks") && !order.online;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (state === "sending") return;
    const data = new FormData(form.current!), get = (k: Field) => String(data.get(k) ?? "").trim();
    const sender = readPhone(get("sender")), trx = get("trx").replace(/\s/g, "").toUpperCase();
    const bad: Partial<Record<Field, string>> = {};
    if (!get("name")) bad.name = "write your name.";
    if (!get("reference")) bad.reference = `write the name you typed as the ${way.name} reference.`;
    if (!sender) bad.sender = "use the 11 digit number the money came from.";
    if (!/^[A-Z0-9]{8,12}$/.test(trx)) bad.trx = `copy the transaction ID from your ${way.name} message. it is letters and numbers only.`;
    setErrors(bad);
    const first = FIELDS.find((k) => bad[k]);
    if (first) { oops(); form.current!.querySelector<HTMLElement>(`#${first}`)?.focus(); return; }
    const row = { name: get("name").slice(0, 120), whatsapp: order.phone, programs: order.picks, amount: total, coupon: coupon?.code ?? null, method: way.id, transaction_id: trx, sent_from: sender!, reference: get("reference").slice(0, 120), applying_to: order.group, ...(order.online && { online: true as const }) };
    // The same details keep the same id, so trying again can never save them twice.
    const body = JSON.stringify(row);
    if (attempt.current.body !== body) attempt.current = { id: newId(), body };
    setState("sending");
    if (!(await save({ submission_id: attempt.current.id, ...row }))) { setState("failed"); oops(); return; }
    setState("");
    const now: Paid = { amount: total, way: way.id, name: row.name, reference: row.reference, sender: sender!, trx, done: true };
    keepPaid(now); setPaid(now); win();
  };

  if (sent) return (
    <section className="sheet slip wait" aria-live="polite">
      <div className="wait-top">
        <div className="wait-face" aria-hidden="true"><Mascot color="#4CC26E" hat="#D9082C" face={1} /></div>
        <h1 tabIndex={-1} ref={result}>we are checking your payment.</h1>
      </div>
      <p className="wait-main">once it is verified, we will message you on WhatsApp at</p>
      <p className="wait-number">{order.phone}</p>
      <p>that message confirms you are registered, and it has all the information you need.</p>
      {offline && <p className="where">your offline mocks are at {VENUE.place}. <a href={VENUE.map} target="_blank" rel="noopener">open the map</a></p>}
      <p className="wait-fix">wrong number? <a href={`${base}/enrol/?edit=1`}>change it</a></p>
      <h2>what you told us</h2>
      <dl>
        {[["program", program], ["paid", sent.amount === undefined && !isKnown(coupon) ? way.name : `${taka(sent.amount ?? total)}, ${way.name}`], ["name", sent.name], ["reference", sent.reference], ["sent from", sent.sender], ["transaction ID", sent.trx]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
      </dl>
      <div className="slip-go"><a className="btn dark" href={`${base}/`}>back to the start</a><button type="button" className="btn light-ink" onClick={() => { const p = { ...sent, done: false }; keepPaid(p); setPaid(p); if (!isKnown(coupon)) recheck(order); }}>fix something</button></div>
    </section>
  );

  const field = (id: Field, label: string, props: React.InputHTMLAttributes<HTMLInputElement>) => (
    <div className="field"><label htmlFor={id}>{label}</label><input id={id} name={id} aria-invalid={!!errors[id]} aria-describedby={errors[id] ? `${id}-wrong` : undefined} {...props} />{errors[id] && <p id={`${id}-wrong`} className="wrong">{errors[id]}</p>}</div>
  );

  return (
    <form className="sheet pay" ref={form} noValidate onSubmit={submit}>
      <section>
        {notice && <p className="notice" role="alert">{notice}</p>}
        <h1>send {taka(total)}.</h1>
        <p className="pay-for">{program}{coupon && !needs && <>, with {coupon.code}</>}.{!notice && needs && <> {coupon!.code} works when you choose {needs}.</>}{offline && <> offline mocks are at {VENUE.place}.</>}<br /><a href={`${base}/enrol/?edit=1`}>change</a></p>
        <fieldset><legend className="sr">pay with</legend><div className="groups">{PAYMENT.methods.map((x) => <label key={x.id} className={way.id === x.id ? "on" : ""}><input className="sr" type="radio" name="way" checked={way.id === x.id} onChange={() => setWay(x)} />{x.name}</label>)}</div></fieldset>
        <dl className="send">
          <div><dt>use Send Money in {way.name} to</dt><dd>{way.number}</dd><Copy text={way.number} what={`${way.name} number`} /></div>
          <div><dt>type your name as the reference</dt><dd className="ref">{order.name}</dd><Copy text={order.name} what="reference" /></div>
        </dl>
        {!PAYMENT.live && <p className="hold">demo number. please don&rsquo;t send money yet.</p>}
      </section>
      <section className="details">
        <h2>sent it? tell us here.</h2>
        {field("name", "your name", { autoComplete: "name", defaultValue: paid?.name ?? order.name })}
        {field("reference", "reference name you typed", { autoComplete: "off", defaultValue: paid?.reference ?? order.name })}
        {field("sender", `${way.name} number you sent from`, { type: "tel", inputMode: "tel", autoComplete: "off", placeholder: "01712345678", defaultValue: paid?.sender })}
        {field("trx", `${way.name} transaction ID`, { autoComplete: "off", autoCapitalize: "characters", spellCheck: false, defaultValue: paid?.trx })}
      </section>
      <div className="total"><div role="status"><p className="total-price"><strong>{taka(total)}</strong></p><p className={`total-note${state === "failed" ? " failed" : ""}`}>{state === "failed" ? "not sent. check your internet, then tap submit again." : state === "sending" ? "sending your details" : `by ${way.name}`}</p></div><button type="submit" className="btn big" aria-disabled={state === "sending"}>{state === "sending" ? "sending" : <>submit <Arrow /></>}</button></div>
    </form>
  );
}
