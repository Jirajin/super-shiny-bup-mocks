import { CREAM, GOLD, INK, RED, type Station } from "@/lib/stations";

// One drawing per stop. All share a 652 x 340 frame and a 5px ink line.
const S = { stroke: INK, strokeWidth: 5, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const PALE = "#CDBE9C";
const Bar = ({ x, y, w, h = 14, c = PALE }: { x: number; y: number; w: number; h?: number; c?: string }) => <rect x={x} y={y} width={w} height={h} rx={h / 2} fill={c} />;
const Star = ({ x, y, s = 1, c = GOLD }: { x: number; y: number; s?: number; c?: string }) => (
  <path transform={`translate(${x} ${y}) scale(${s})`} d="M0-16 5-5 17-4 8 4 11 16 0 9-11 16-8 4-17-4-5-5Z" fill={c} stroke={INK} strokeWidth={4 / s} strokeLinejoin="round" />
);
/** One question: a line of text and four answer bubbles. */
const Question = ({ x, y, w = 120, fill = -1, c = INK }: { x: number; y: number; w?: number; fill?: number; c?: string }) => (
  <g><Bar x={x} y={y} w={w} h={11} />{[0, 1, 2, 3].map((k) => <circle key={k} cx={x + 11 + k * 32} cy={y + 32} r="10" fill={k === fill ? c : CREAM} stroke={INK} strokeWidth="4" />)}</g>
);

export function Art({ s }: { s: Station }) {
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
      {[-26, -13, 0, 13, 26].map((r, i) => <g key={r} transform={`translate(${326 + r * 6.6} ${196 + Math.abs(r) * 1.1}) rotate(${r})`}><rect x="-76" y="-150" width="152" height="232" rx="14" fill={i === 2 ? "#FFFFFF" : CREAM} {...S} />
        <text x="-54" y="-104" className="art-text big">{i + 1}</text><Bar x={0} y={-126} w={54} h={11} /><Question x={-54} y={-74} w={100} fill={[1, 3, 0, 2, 1][i]} /><Question x={-54} y={-12} w={80} fill={[2, 0, 2, 3, 0][i]} /></g>)}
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
  }[s.key];
  return <svg className="art" viewBox="0 0 652 340" preserveAspectRatio="xMidYMid meet" aria-hidden="true">{art}</svg>;
}
