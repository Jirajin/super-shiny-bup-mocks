import { INK } from "@/lib/stations";

export function Mascot({ color, hat, face = 0 }: { color: string; hat: string; face?: number }) {
  const line = { fill: "none", stroke: INK, strokeWidth: 3.5, strokeLinecap: "round" as const };
  return (
    <svg className="mascot" viewBox="0 0 120 132" aria-hidden="true">
      <path d="M60 44C88 44 104 66 104 92c0 24-18 36-44 36S16 116 16 92C16 66 32 44 60 44Z" fill={color} stroke={INK} strokeWidth="3.5" />
      <g className="hat" fill={hat} stroke={INK} strokeWidth="3.5">
        <path d="M34 38Q36 12 60 12t26 26Q60 30 34 38Z" /><ellipse cx="60" cy="40" rx="35" ry="6" /><circle cx="60" cy="12" r="5.5" />
      </g>
      <g fill="#FFF6DE" opacity=".55"><ellipse cx="34" cy="98" rx="7" ry="4.5" /><ellipse cx="86" cy="98" rx="7" ry="4.5" /></g>
      {face % 4 === 1 ? <><path d="M39 85q7-7 14 0M67 85q7-7 14 0" {...line} /><path d="M49 98q11 12 22 0-11 6-22 0Z" fill={INK} /></>
        : face % 4 === 2 ? <><circle cx="46" cy="84" r="4.6" fill={INK} /><path d="M67 84h14M51 101q11 5 20-3" {...line} /></>
        : face % 4 === 3 ? <><path d="M39 82q7 6 14 0M67 82q7 6 14 0" {...line} /><ellipse cx="60" cy="102" rx="5" ry="6" fill={INK} /></>
        : <><circle cx="46" cy="84" r="4.6" fill={INK} /><circle cx="74" cy="84" r="4.6" fill={INK} /><path d="M50 99q10 9 20 0" {...line} /></>}
    </svg>
  );
}

const icon = { width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2.6, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true };
export const Arrow = () => <svg {...icon}><path d="M4 12h15M13 6l6 6-6 6" /></svg>;
export const LinkIcon = () => <svg {...icon}><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3A4.5 4.5 0 0 0 13 4.6l-1 1M14 10a4.5 4.5 0 0 0-6.4 0l-3 3A4.5 4.5 0 0 0 11 19.4l1-1" /></svg>;
export const Speaker = ({ on }: { on: boolean }) => <svg {...icon}><path d="M4 9.500v5h3.500L12 19V5L7.5 9.500Z" fill="currentColor" />{on ? <path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.500a7.8 7.8 0 0 1 0 11" /> : <path d="m16 9.5 5 5m0-5-5 5" />}</svg>;
