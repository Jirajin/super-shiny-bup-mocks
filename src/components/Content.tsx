import { BUNDLE_PRICE, CONTACT, PROGRAMS, taka, TEAM } from "@/lib/program";
import { Mascot } from "./bits";
import { Perks } from "./Perks";

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const [marathon, , mocks] = PROGRAMS;
const ASKED: [string, string][] = [
  ["i haven't started yet. is this for me?", "yes. both marathons begin from the basics, so you can come in from scratch."],
  ["is it for FBS or for BBA General?", "both. the classes and the mocks are made for BUP FBS and BUP BBA General."],
  ["can i take just one part?", `yes. a marathon is ${taka(marathon.price)} and the five mocks are ${taka(mocks.price)}. all three together are ${taka(BUNDLE_PRICE)}.`],
  ["how do i pay?", "by bKash or Nagad. choose your program first, then we show you the number and exactly how much to send."],
  ["what is the question analysis?", "our breakdown of BUP's past questions: the patterns and the statistics behind them. it is free, and only our students get it."],
];

export function Content() {
  return (
    <>
      <Perks />
      <section className="who" id="who">
        <div className="wrap">
          <h2>brought to you by</h2>
          <ul className="trio">
            {TEAM.map((t, i) => (
              <li key={t.name}>
                {t.photo ? <img src={`${base}/team/${t.photo}`} alt={t.name} width={600} height={750} loading="lazy" /> : <div className="stand-in" aria-hidden="true"><Mascot color={t.mascot} hat={t.hat} face={i} /></div>}
                <strong>{t.name}</strong>
              </li>
            ))}
          </ul>
          <p className="lede">we went through every BUP question from the past years and kept count of what comes, how often and in what shape. <mark>that is what we teach from.</mark></p>
        </div>
      </section>
      <section className="asked">
        <div className="wrap">
          <h2>before you enrol</h2>
          <div>{ASKED.map(([q, a]) => <details key={q}><summary>{q}<i aria-hidden="true" /></summary><p>{a}</p></details>)}</div>
        </div>
      </section>
      <Foot cta />
    </>
  );
}

export function Foot({ cta = false }: { cta?: boolean }) {
  const { live, phone, facebook, instagram } = CONTACT;
  const row = (label: string, text: string, href: string) => <li><span>{label}</span>{live && href ? <a href={href}>{text}</a> : <b>{text}</b>}</li>;
  return (
    <footer className="foot">
      <div className="wrap">
        <div className="foot-top">
          <h2>{cta ? "english starts on Saturday 2 January." : "ask us anything first."}</h2>
          {cta && <a className="btn light" href={`${base}/enrol/?pick=all`}>enrol now</a>}
        </div>
        <ul className="contact">
          {row("call or WhatsApp", phone, `tel:${phone.replace(/[^\d+]/g, "")}`)}
          {row("facebook", facebook.label, facebook.url)}
          {row("instagram", instagram.label, instagram.url)}
        </ul>
        {!live && <p className="demo">demo contact details. the real ones are coming.</p>}
        <p className="foot-end">Super Shiny BUP Mocks, 2027. run by students, not by BUP. <a href={`${base}/privacy/`}>privacy</a></p>
      </div>
    </footer>
  );
}
