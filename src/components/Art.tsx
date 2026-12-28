import { CREAM, GOLD, INK, RED, type Motif, type Station } from "@/lib/stations";

// One drawing per stop, all with a 5px ink line. Programs use a 652 x 340 frame, perks a taller one.
const S = { stroke: INK, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const PALE = "#CDBE9C", GREEN = "#117A3D";
const Bar = ({ x, y, w, h = 14, c = PALE }: { x: number; y: number; w: number; h?: number; c?: string }) => <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={c} />;
const Star = ({ x, y, s = 1, c = GOLD }: { x: number; y: number; s?: number; c?: string }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M0-16 5-5 17-4 8 4 11 16 0 9-11 16-8 4-17-4-5-5Z" fill={c} stroke={INK} strokeWidth={4 / s} strokeLinejoin="round" />
);
/** One question: a line of text and four answer bubbles. */
const Question = ({ x, y, w = 120, fill = -1, c = INK }: { x: number; y: number; w?: number; fill?: number; c?: string }) => (
  <g><Bar x={x} y={y} w={w} h={11} />{[0, 1, 2, 3].map((k) => <circle key={k} cx={x + 11 + k * 32} cy={y + 32} r="10" fill={k === fill ? c : CREAM} stroke={INK} strokeWidth="4" />)}</g>
);
const Line = ({ x, y, w }: { x: number; y: number; w: number }) => <rect x={x} y={y} width={w} height="12" rx="6" fill={PALE} />;
const Dots = ({ x, y, fill = -1, c = GREEN, cross }: { x: number; y: number; fill?: number; c?: string; cross?: boolean }) => (
  <g>{[0, 1, 2, 3].map((k) => <circle key={k} cx={x + k * 44} cy={y} r="14" fill={k === fill ? c : CREAM} stroke={INK} strokeWidth="4" />)}{cross && <path d={`M${x + fill * 44 - 6} ${y - 6}l12 12m0-12-12 12`} stroke="#fff" strokeWidth="4" strokeLinecap="round" />}</g>
);


/** The practice website: one question, one chosen answer. */
const Phone = ({ mark, pick = 2 }: { mark?: string; pick?: number }) => <g>
    <rect x="128" y="18" width="208" height="366" rx="34" fill={INK} /><rect x="142" y="34" width="180" height="334" rx="22" fill={CREAM} />
    <rect x="160" y="58" width="144" height="14" rx="7" fill={PALE} /><rect x="160" y="58" width="92" height="14" rx="7" fill={GREEN} />{mark ? <text x="232" y="132" textAnchor="middle" className="art-text big">{mark}</text> : <><Line x={160} y={98} w={140} /><Line x={160} y={120} w={96} /></>}
    {[0, 1, 2, 3].map((k) => <g key={k} transform={`translate(160 ${154 + k * 50})`}><rect width="144" height="38" rx="19" fill={k === pick ? GREEN : "#fff"} stroke={INK} strokeWidth="4" /><circle cx="20" cy="19" r="7" fill={k === pick ? "#fff" : PALE} /><rect x="38" y="14" width={[74, 54, 82, 62][k]} height="10" rx="5" fill={k === pick ? "#fff" : PALE} /></g>)}
</g>;
/** What English and Math students get: past questions under the lens, and the practice website on a phone. */
const Analysis = ({ mark }: { mark: string }) => <>
  <g transform="translate(176 262) rotate(-5)"><rect x="-138" y="-206" width="276" height="412" rx="20" fill={CREAM} {...S} />
    <text x="-108" y="-140" className="art-text big">{mark}</text><Line x={-20} y={-164} w={126} />
    <Line x={-108} y={-98} w={196} /><Dots x={-92} y={-54} fill={2} c={INK} /><Line x={-108} y={-8} w={150} /><Dots x={-92} y={36} fill={1} c={INK} /><Line x={-108} y={82} w={204} /><Dots x={-92} y={126} fill={3} c={INK} /><Line x={-108} y={166} w={120} /></g>
  <path d="m284 366 74 84" {...S} strokeWidth="34" /><path d="m292 375 60 68" {...S} stroke={RED} strokeWidth="20" />
  <circle cx="222" cy="296" r="94" fill={CREAM} {...S} strokeWidth="11" /><rect x="150" y="256" width="144" height="82" rx="14" fill={GOLD} /><Line x={164} y={270} w={104} /><g transform="translate(176 313) scale(.72)"><Dots x={0} y={0} fill={1} c={RED} /></g>
  <g transform="translate(330 34) rotate(4 110 190) scale(1.13)"><g transform="translate(-98 0)">
    <Phone />
  </g></g>
</>;
const PERK_ART: Partial<Record<Motif, { box: string; art: React.ReactNode }>> = {
  "english-perks": { box: "10 20 620 480", art: <Analysis mark="Aa" /> },
  "maths-perks": { box: "10 20 620 480", art: <Analysis mark="x²" /> },
  report: { box: "20 0 620 556", art: <>
    <g transform="rotate(-3 320 280)">
      <rect x="92" y="40" width="470" height="486" rx="22" fill={PALE} {...S} /><rect x="70" y="26" width="470" height="486" rx="22" fill={CREAM} {...S} />
      <text x="104" y="86" className="art-text big">your report</text>
      {[["english", 300, 44], ["math", 214, 104], ["GK", 262, 26]].map(([t, w, lost], i) => (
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
  
  </> },
  fixit: { box: "4 6 452 318", art: <>
    <g transform="rotate(-7 130 170)"><rect x="34" y="44" width="212" height="250" rx="18" fill="#FBD3CC" {...S} /><Line x={62} y={78} w={148} /><Dots x={76} y={126} fill={1} c={RED} cross /><Line x={62} y={174} w={112} /><Dots x={76} y={222} fill={0} c={RED} cross /></g>
    <g transform="rotate(5 320 170)"><rect x="212" y="30" width="216" height="268" rx="18" fill={CREAM} {...S} /><Line x={240} y={64} w={150} /><Dots x={254} y={112} fill={2} /><Line x={240} y={160} w={118} /><Dots x={254} y={208} fill={0} /><Line x={240} y={254} w={140} /></g>
  
  </> },
  sections: { box: "0 0 520 424", art: <><g transform="translate(-86 10) rotate(-5 232 200)"><Phone mark="Aa" /></g><g transform="translate(142 10) rotate(5 232 200)"><Phone mark="x²" pick={1} /></g></> },
  plan: { box: "0 0 560 330", art: <>
    {[16, 17, 18, 19, 20, 21, 22, 23].map((n, i) => {
      const last = n === 23;
      return <g key={n} transform={`translate(${18 + (i % 4) * 134} ${20 + Math.floor(i / 4) * 152}) rotate(${[-2, 1, -1, 2, 1, -2, 2, -3][i]} 61 68)`}><rect width="122" height="136" rx="18" fill={last ? RED : CREAM} {...S} /><text x="61" y={last ? 74 : 72} textAnchor="middle" className="art-text day" style={{ fill: last ? CREAM : INK }}>{n}</text>{last ? <text x="61" y="112" textAnchor="middle" className="art-text" style={{ fill: CREAM }}>exam</text> : <><Line x={26} y={92} w={70} /><Line x={26} y={111} w={[44, 60, 36, 52, 62, 40, 50][i]} /></>}</g>;
    })}
  
  </> },
};

export function Art({ s }: { s: Station }) {
  const perk = PERK_ART[s.key];
  if (perk) return <svg className="art" viewBox={perk.box} preserveAspectRatio="xMidYMid meet" aria-hidden="true">{perk.art}</svg>;
  const c = s.color, m = s.mascot;
  const art = {
    analysis: <>
      {[[128, -9], [250, -2]].map(([x, r], i) => <g key={i} transform={`translate(${x} 176) rotate(${r})`}><rect x="-88" y="-132" width="176" height="264" rx="14" fill={i ? CREAM : s.tint} {...S} />
        {[0, 1, 2, 3].map((k) => <g key={k}>{k === 1 && <rect x="-76" y="-60" width="150" height="58" rx="9" fill={GOLD} />}<Question x={-66} y={-110 + k * 60} w={k % 2 ? 96 : 130} fill={[2, 1, 3, 1][k]} /></g>)}</g>)}
      <path d="M420 176c22-22 40-22 58 0" fill="none" {...S} stroke={CREAM} strokeDasharray="1 13" />
      <circle cx="418" cy="150" r="84" fill={CREAM} fillOpacity=".96" {...S} strokeWidth="9" /><path d="m476 214 74 78" {...S} strokeWidth="26" /><path d="m482 220 64 68" {...S} stroke={GOLD} strokeWidth="13" />
      <rect x="352" y="112" width="132" height="76" rx="12" fill={GOLD} /><Question x={362} y={124} w={104} fill={1} c={RED} />
      <Star x={584} y={78} s={2} />
    </>,
    maths: <>
      <rect x="52" y="34" width="330" height="272" rx="18" fill={CREAM} {...S} />
      {[1, 2, 3, 4, 5].map((k) => <path key={k} d={`M${52 + k * 55} 36v268`} stroke="#D9CBA6" strokeWidth="3" />)}{[1, 2, 3, 4].map((k) => <path key={k} d={`M54 ${34 + k * 54}h326`} stroke="#D9CBA6" strokeWidth="3" />)}
      <path d="M217 50v240M68 250h298" {...S} /><path d="M108 74c58 236 160 236 218 0" fill="none" {...S} stroke={RED} strokeWidth="9" /><circle cx="217" cy="250" r="11" fill={GOLD} {...S} />
      <path d="M430 300h176L430 96Z" fill={GOLD} {...S} /><path d="M462 268h72l-72-84Z" fill={c} {...S} /><path d="M430 130h16M430 164h16M430 198h16M430 232h16" {...S} />
      <text x="496" y="106" className="art-text big">x²</text>
    </>,
    english: <>
      <path d="M326 86C262 44 156 40 66 58v222c90-18 196-14 260 26 64-40 170-44 260-26V58c-90-18-196-14-260 28Z" fill={CREAM} {...S} /><path d="M326 86v220" {...S} />
      <text x="100" y="128" className="art-text big">Aa</text><Bar x={102} y={154} w={184} /><Bar x={102} y={184} w={150} /><Bar x={102} y={214} w={176} />
      <Bar x={366} y={92} w={84} /><rect x="462" y="80" width="86" height="34" rx="8" fill={GOLD} {...S} /><Bar x={366} y={132} w={182} /><Bar x={366} y={162} w={60} /><rect x="438" y="150" width="70" height="34" rx="8" fill={m} {...S} /><Bar x={366} y={202} w={140} />
      <g transform="translate(536 214) rotate(38)"><path d="M-15-78h30v104L0 58l-15-32Z" fill={RED} {...S} /><path d="M-15 26h30" {...S} /></g>
    </>,
    mocks: <>
      {[-28, -17, -6, 6, 17, 28].map((r, i) => <g key={r} transform={`translate(${326 + r * 6.6} ${196 + Math.abs(r) * 1.1}) rotate(${r})`}><rect x="-76" y="-150" width="152" height="232" rx="14" fill={i === 2 ? "#FFFFFF" : CREAM} {...S} />
        <text x="-54" y="-104" className="art-text big">{i + 1}</text><Bar x={0} y={-126} w={54} h={11} /><Question x={-54} y={-74} w={100} fill={[1, 3, 0, 2, 1, 3][i]} /><Question x={-54} y={-12} w={80} fill={[2, 0, 2, 3, 0, 1][i]} /></g>)}
      <Star x={64} y={64} s={1.7} /><Star x={592} y={70} s={1.4} />
    </>,
    exam: <>
      <path d="M36 300h580" {...S} strokeWidth="8" />
      <g transform="translate(240 182)"><path d="M-92 118C-92 6-58-56 0-56S92 6 92 118Z" fill={m} {...S} /><path d="M-50-62Q-46-122 0-122t50 60Q0-84-50-62Z" fill={RED} {...S} /><ellipse cy="-60" rx="68" ry="12" fill={RED} {...S} />
        <circle cx="-26" cy="0" r="7" fill={INK} /><circle cx="26" cy="0" r="7" fill={INK} /><path d="M-20 28q20 20 40 0" fill="none" {...S} /></g>
      <path d="M318 228c40 6 64-8 82-38" fill="none" {...S} strokeWidth="22" /><path d="M318 228c40 6 64-8 82-38" fill="none" {...S} stroke={m} strokeWidth="12" />
      <g transform="translate(470 146) rotate(7)"><rect x="-78" y="-112" width="156" height="224" rx="14" fill={CREAM} {...S} /><Question x={-56} y={-86} w={104} fill={1} /><Question x={-56} y={-24} w={80} fill={3} /><Question x={-56} y={38} w={104} fill={0} /></g>
      <Star x={92} y={92} s={2} /><Star x={592} y={62} s={1.4} />
    </>,
  }[s.key as "analysis" | "maths" | "english" | "mocks" | "exam"];
  return <svg className="art" viewBox="0 0 652 340" preserveAspectRatio="xMidYMid meet" aria-hidden="true">{art}</svg>;
}
