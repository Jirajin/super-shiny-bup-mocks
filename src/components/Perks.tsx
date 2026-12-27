import { PERKS } from "@/lib/program";
import { CREAM, GOLD, INK, RED } from "@/lib/stations";
import { Mascot } from "./bits";

// Four objects, told in the order a student gets them. No numbers on the report: it is a drawing, not a result.
const S = { stroke: INK, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const PALE = "#CDBE9C", GREEN = "#117A3D";
const Line = ({ x, y, w }: { x: number; y: number; w: number }) => <rect x={x} y={y} width={w} height="12" rx="6" fill={PALE} />;
const Dots = ({ x, y, fill = -1, c = GREEN, cross }: { x: number; y: number; fill?: number; c?: string; cross?: boolean }) => (
  <g>{[0, 1, 2, 3].map((k) => <circle key={k} cx={x + k * 44} cy={y} r="14" fill={k === fill ? c : CREAM} stroke={INK} strokeWidth="4" />)}{cross && <path d={`M${x + fill * 44 - 6} ${y - 6}l12 12m0-12-12 12`} stroke="#fff" strokeWidth="4" strokeLinecap="round" />}</g>
);

const Report = () => (
  <svg viewBox="0 0 640 560" aria-hidden="true">
    <g transform="rotate(-3 320 280)">
      <rect x="92" y="40" width="470" height="486" rx="22" fill={PALE} {...S} /><rect x="70" y="26" width="470" height="486" rx="22" fill={CREAM} {...S} />
      <text x="104" y="86" className="art-text big">your report</text>
      {[["english", 300, 44], ["maths", 214, 104], ["GK", 262, 26]].map(([t, w, lost], i) => (
        <g key={t} transform={`translate(104 ${128 + i * 58})`}>
          <text y="24" className="art-text">{t}</text>
          <rect x="112" width={w} height="32" rx="8" fill={GREEN} {...S} strokeWidth="4" /><rect x={112 + +w - +lost} width={lost} height="32" rx="8" fill={RED} {...S} strokeWidth="4" />
        </g>
      ))}
      <path d="M104 322h402" stroke={PALE} strokeWidth="4" strokeDasharray="1 11" strokeLinecap="round" />
      <path d="M124 466 212 440 300 448 388 398 476 356" fill="none" {...S} strokeWidth="7" />
      {[[124, 466], [212, 440], [300, 448], [388, 398], [476, 356]].map(([x, y], i) => <circle key={x} cx={x} cy={y} r="13" fill={i === 4 ? GOLD : CREAM} {...S} />)}
    </g>
    <g transform="translate(540 192) rotate(5)"><path d="M-66-32H72a14 14 0 0 1 14 14v36a14 14 0 0 1-14 14H-66a14 14 0 0 1-14-14V12l-26-12 26-12v-6a14 14 0 0 1 14-14Z" fill={RED} {...S} /><text x="3" y="9" textAnchor="middle" className="art-text" style={{ fill: CREAM }}>lost here</text></g>
  </svg>
);
const FixIt = () => (
  <svg viewBox="0 0 460 330" aria-hidden="true">
    <g transform="rotate(-7 130 170)"><rect x="34" y="44" width="212" height="250" rx="18" fill="#FBD3CC" {...S} /><Line x={62} y={78} w={148} /><Dots x={76} y={126} fill={1} c={RED} cross /><Line x={62} y={174} w={112} /><Dots x={76} y={222} fill={0} c={RED} cross /></g>
    <g transform="rotate(5 320 170)"><rect x="212" y="30" width="216" height="268" rx="18" fill={CREAM} {...S} /><Line x={240} y={64} w={150} /><Dots x={254} y={112} fill={2} /><Line x={240} y={160} w={118} /><Dots x={254} y={208} fill={0} /><Line x={240} y={254} w={140} /></g>
  </svg>
);
const Plan = () => (
  <svg viewBox="0 0 560 330" aria-hidden="true">
    {[16, 17, 18, 19, 20, 21, 22, 23].map((n, i) => {
      const last = n === 23;
      return <g key={n} transform={`translate(${18 + (i % 4) * 134} ${20 + Math.floor(i / 4) * 152}) rotate(${[-2, 1, -1, 2, 1, -2, 2, -3][i]} 61 68)`}><rect width="122" height="136" rx="18" fill={last ? RED : CREAM} {...S} /><text x="61" y={last ? 74 : 72} textAnchor="middle" className="art-text day" style={{ fill: last ? CREAM : INK }}>{n}</text>{last ? <text x="61" y="112" textAnchor="middle" className="art-text" style={{ fill: CREAM }}>exam</text> : <><Line x={26} y={92} w={70} /><Line x={26} y={111} w={[44, 60, 36, 52, 62, 40, 50][i]} /></>}</g>;
    })}
  </svg>
);
const Practice = () => (
  <svg viewBox="124 14 216 374" aria-hidden="true">
    <rect x="128" y="18" width="208" height="366" rx="34" fill={INK} /><rect x="142" y="34" width="180" height="334" rx="22" fill={CREAM} />
    <rect x="160" y="58" width="144" height="14" rx="7" fill={PALE} /><rect x="160" y="58" width="92" height="14" rx="7" fill={GREEN} /><Line x={160} y={98} w={140} /><Line x={160} y={120} w={96} />
    {[0, 1, 2, 3].map((k) => <g key={k} transform={`translate(160 ${154 + k * 50})`}><rect width="144" height="38" rx="19" fill={k === 2 ? GREEN : "#fff"} stroke={INK} strokeWidth="4" /><circle cx="20" cy="19" r="7" fill={k === 2 ? "#fff" : PALE} /><rect x="38" y="14" width={[74, 54, 82, 62][k]} height="10" rx="5" fill={k === 2 ? "#fff" : PALE} /></g>)}
  </svg>
);

const soon = PERKS.find((p) => p.id === "practice")!.soon;
const TOLD = [
  { id: "report", art: <Report />, title: "a report after every mock", text: "your score in each section, what your wrong answers cost you, whether you clear BUP\u2019s 40% in english, your weakest topics, and how far you moved since the last mock.", who: "with the mocks" },
  { id: "fixit", art: <FixIt />, title: "then a set to fix it", text: "practice questions on the topics you lost the most marks in.", who: "with the mocks" },
  { id: "plan", art: <Plan />, title: "a plan for the last 8 days", text: "what to study each day, from 16 January until the exam on 23 January.", who: "with the mocks" },
  { id: "practice", art: <><Practice /><Mascot color="#FFB84D" hat={RED} face={1} /></>, title: "a practice website, free", text: `everyone who enrols gets in, whichever program they take.${soon ? " we are still building it." : ""}`, who: soon ? "with any program, coming soon" : "with any program" },
];

export function Perks() {
  return (
    <section className="perks" id="perks">
      <div className="wrap">
        <h2>we show you where your marks went</h2>
        <ul>
          {TOLD.map((p) => <li key={p.id} className={`perk-${p.id}`}><div className="perk-art">{p.art}</div><div className="perk-text"><h3>{p.title}</h3><p>{p.text}</p><b>{p.who}</b></div></li>)}
        </ul>
      </div>
    </section>
  );
}
