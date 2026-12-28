import type { Metadata } from "next";
import { Mascot } from "@/components/bits";
import { Enrol } from "@/components/Enrol";
import { Foot } from "@/components/Content";

const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const metadata: Metadata = { title: "Enrol · Super Shiny BUP Mocks", description: "Choose Super Shiny BUP English Session, Super Shiny BUP Math Session, the five mocks, offline or online, or all three together.", alternates: { canonical: `${base}/enrol/` } };

export default function Page() {
  return (
    <>
      <main className="enrol">
        <a className="enrol-home" href={`${base}/`}><Mascot color="#D9082C" hat="#1D0F0A" face={1} /><span>Super Shiny BUP Mocks</span></a>
        <Enrol />
      </main>
      <Foot />
    </>
  );
}
