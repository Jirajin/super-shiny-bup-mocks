import { PHONE, PROGRAMS, TEAM, VENUE } from "@/lib/program";
import { Mascot } from "./bits";

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const [ENGLISH, MATH] = PROGRAMS;
const ASKED: [string, React.ReactNode][] = [
  ["i haven't started yet. is this for me?", "yes. both sessions begin from the basics, so you can come in from scratch."],
  ["is it for FBS or for BBA General?", "both. the sessions and the mocks are made for BUP FBS and BUP BBA General."],
  ["when are the two sessions?", `${ENGLISH.name} is on ${ENGLISH.when}. ${MATH.name} is on ${MATH.when}. each one runs from ${ENGLISH.time}, ${ENGLISH.about}.`],
  ["can i take just one part?", `yes. take ${ENGLISH.name}, ${MATH.name} or the mocks alone, or put them together. the enrol page shows the price as you choose.`],
  ["do i get all six mocks?", "yes. everyone who takes the mocks gets all six, 3 for FBS and 3 for BBA General, whichever one you are applying to."],
  ["are the mocks offline or online?", "both. choose one on the enrol page, and the price changes with it. the online mocks are on our practice website."],
  ["where are the offline mocks?", <>at {VENUE.place}. the address is {VENUE.street}, Dhaka. <a href={VENUE.map} target="_blank" rel="noopener">open the map</a></>],
  ["how do i pay?", "by bKash or Nagad. choose your program first, then we show you the number and exactly how much to send."],
  ["what is the question analysis?", "our breakdown of BUP's past questions: the patterns and the statistics behind them. it is free, and only our students get it."],
];

export function Content() {
  return (
    <>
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
  return (
    <footer className="foot">
      <div className="wrap">
        <div className="foot-top">
          <h2>{cta ? `${ENGLISH.name.replace("English Session", "English\u00a0Session")} starts on ${ENGLISH.when} at 4 p.m.` : "ask us anything first."}</h2>
          {cta && <a className="btn light" href={`${base}/enrol/?pick=all`}>enrol now</a>}
        </div>
        <ul className="contact">
          {TEAM.map((t) => (
            <li key={t.name}><span>{t.name}</span>{([["facebook", t.facebook], ["instagram", t.instagram]] as const).map(([k, url]) => url && <a key={k} href={url} target="_blank" rel="noopener" aria-label={`${t.name} on ${k}`}>{k}</a>)}</li>
          ))}
          {PHONE && <li><span>call or WhatsApp</span><a href={`tel:${PHONE}`}>{PHONE}</a></li>}
        </ul>
        <p className="foot-end">Super Shiny BUP Mocks, 2027. run by students, not by BUP. <a href={`${base}/privacy/`}>privacy</a></p>
      </div>
    </footer>
  );
}
